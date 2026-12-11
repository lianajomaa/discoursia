/**
 * QUIZ ENGINE — one component, three uses: the knowledge check inside a
 * lesson, the standalone quiz page, and the final assessment.
 *
 * The browser never sees the correct answers. The learner answers every
 * question, then "Submit answers" sends their choices to the database
 * (submit_quiz), which marks them and returns the score, plus a review of
 * each question. Knowledge checks always show the right answer and the
 * explanation afterwards; the final assessment shows them once it is passed.
 *
 * Questions load here, only if the database allows. A quiz Jana has not
 * written yet says so instead of rendering broken UI.
 */

import { useState } from 'react'
import { Check, X } from 'lucide-react'
import { useQuizQuestions } from '../../lib/learning'
import { questionCount } from '../../lib/courseHelpers'

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J']

function Panel({ children, dashed = false }) {
  return (
    <div
      className={
        dashed
          ? 'rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center'
          : 'rounded-xl border border-slate-200 bg-white p-6 md:p-8'
      }
    >
      {children}
    </div>
  )
}

const QUIZ_ERRORS = {
  no_access: 'This quiz is part of a paid plan.',
  sign_in_required: 'Please sign in again to submit your answers.',
  quiz_has_no_questions: 'This quiz has no questions yet.',
}

function friendlyQuizError(error) {
  const code = Object.keys(QUIZ_ERRORS).find((key) => String(error?.message || '').includes(key))
  if (code) return QUIZ_ERRORS[code]
  if (/failed to fetch|network/i.test(String(error?.message || ''))) {
    return 'We could not reach the server. Check your connection and submit again.'
  }
  return 'Your answers could not be submitted. Please try again.'
}

function QuizBlock({
  quiz,
  passingScore = quiz?.passingScore ?? 70,
  onSubmit, // (answers: number[]) => Promise<{ data, error }>
  continueLabel = 'Continue',
  onContinue, // optional; renders a button on the result screen
}) {
  const expected = questionCount(quiz)
  const loaded = useQuizQuestions(expected > 0 ? quiz?.dbId : null, expected)
  const questions = loaded.data || []

  const [answers, setAnswers] = useState([]) // chosen option per question
  const [index, setIndex] = useState(0)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)

  /* ---------- not written yet / loading / locked ---------- */
  if (expected === 0) {
    return (
      <Panel dashed>
        <p className="text-sm font-medium text-navy">{quiz?.title || 'Knowledge Check'}</p>
        <p className="mt-1.5 text-[13px] text-navy/60">The questions for this quiz are being written.</p>
      </Panel>
    )
  }
  if (loaded.status === 'loading') {
    return (
      <Panel dashed>
        <p className="text-[13px] text-navy/60">Loading questions…</p>
      </Panel>
    )
  }
  if (loaded.status === 'locked') {
    return (
      <Panel dashed>
        <p className="text-sm font-medium text-navy">{quiz.title}</p>
        <p className="mt-1.5 text-[13px] text-navy/60">This quiz is part of a paid plan.</p>
      </Panel>
    )
  }
  if (loaded.status === 'error') {
    return (
      <Panel dashed>
        <p className="text-[13px] text-navy/70">The questions could not be loaded.</p>
        <button onClick={loaded.reload} className="mt-3 border-b border-navy pb-0.5 text-sm font-medium text-navy">
          Try again
        </button>
      </Panel>
    )
  }

  const retry = () => {
    setAnswers([])
    setIndex(0)
    setResult(null)
    setError('')
  }

  const submit = async () => {
    setBusy(true)
    setError('')
    const outcome = await onSubmit(questions.map((_, i) => answers[i] ?? null))
    setBusy(false)
    if (outcome.error) setError(friendlyQuizError(outcome.error))
    else setResult(outcome.data)
  }

  /* ---------- result, marked by the database ---------- */
  if (result) {
    const byId = new Map((result.results || []).map((r) => [r.question_id, r]))
    return (
      <Panel>
        <p className="text-[11px] tracking-[0.18em] text-navy/50">RESULT</p>
        <p className="mt-2 font-serif text-3xl font-medium text-navy">
          Score: {result.score}/{result.total}
        </p>
        <p className="mt-1 text-sm text-navy/70">
          {result.percentage}% · {result.passed ? 'Passed' : `${result.passing_score ?? passingScore}% needed to pass`}
        </p>

        <ol className="mt-6 space-y-4 border-t border-slate-100 pt-5">
          {questions.map((question) => {
            const mark = byId.get(question.id)
            const correct = Boolean(mark?.is_correct)
            const chosen = mark?.chosen
            const revealed = mark && 'correct_index' in mark
            return (
              <li key={question.id} className="text-sm">
                <div className="flex items-start gap-2.5">
                  {correct ? (
                    <Check size={16} className="mt-0.5 flex-shrink-0 text-navy" aria-label="Correct" />
                  ) : (
                    <X size={16} className="mt-0.5 flex-shrink-0 text-navy/50" aria-label="Not correct" />
                  )}
                  <div className="min-w-0">
                    <p className="font-medium leading-snug text-navy">{question.prompt}</p>
                    <p className="mt-1 text-[13px] text-navy/70">
                      Your answer: {chosen == null ? 'not answered' : question.options[chosen] ?? '—'}
                    </p>
                    {revealed && !correct && mark.correct_index != null ? (
                      <p className="mt-0.5 text-[13px] text-navy">
                        Correct answer: {question.options[mark.correct_index]}
                      </p>
                    ) : null}
                    {revealed && mark.explanation ? (
                      <p className="mt-1.5 rounded-lg bg-baby/50 px-3 py-2 text-[13px] leading-relaxed text-navy/80">
                        {mark.explanation}
                      </p>
                    ) : null}
                  </div>
                </div>
              </li>
            )
          })}
        </ol>

        {!result.passed && quiz.kind === 'final_assessment' ? (
          <p className="mt-5 text-[13px] text-navy/65">
            The correct answers are shown once you pass. Review the lessons and try again.
          </p>
        ) : null}

        <div className="mt-6 flex flex-wrap items-center gap-4">
          {onContinue && (
            <button
              onClick={onContinue}
              className="rounded-md bg-navy px-5 py-2.5 text-sm font-medium text-white transition hover:bg-navy/90"
            >
              {continueLabel} →
            </button>
          )}
          <button onClick={retry} className="border-b border-navy pb-0.5 text-sm font-medium text-navy">
            Try again
          </button>
        </div>
      </Panel>
    )
  }

  /* ---------- one question at a time ---------- */
  const question = questions[index]
  const isLast = index === questions.length - 1
  const selected = answers[index] ?? null
  const answeredCount = answers.filter((a) => a != null).length

  const choose = (i) =>
    setAnswers((current) => {
      const next = [...current]
      next[index] = i
      return next
    })

  return (
    <Panel>
      <div className="flex items-baseline justify-between gap-4">
        <p className="text-[11px] tracking-[0.18em] text-navy/50">
          QUESTION {index + 1} OF {questions.length}
        </p>
        <p className="text-[12px] text-navy/50">
          {answeredCount} of {questions.length} answered
        </p>
      </div>

      <h3 className="mt-3 text-base font-medium leading-snug text-navy md:text-lg">{question.prompt}</h3>

      <ul className="mt-5 space-y-2.5">
        {question.options.map((option, i) => {
          const chosen = selected === i
          return (
            <li key={i}>
              <button
                onClick={() => choose(i)}
                aria-pressed={chosen}
                className={`flex w-full items-start gap-3 rounded-lg border px-4 py-3 text-left text-sm transition ${
                  chosen ? 'border-navy bg-baby/40' : 'border-slate-200 hover:border-navy/40'
                }`}
              >
                <span className="mt-px flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full border border-current text-[11px] text-navy/70">
                  {LETTERS[i]}
                </span>
                <span className="flex-1 text-navy">{option}</span>
              </button>
            </li>
          )
        })}
      </ul>

      {error ? (
        <p className="mt-5 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-[13px] text-navy/80" role="alert">
          {error}
        </p>
      ) : null}

      <div className="mt-6 flex flex-wrap items-center gap-4">
        {isLast ? (
          <button
            onClick={submit}
            disabled={selected === null || busy}
            className="rounded-md bg-navy px-5 py-2.5 text-sm font-medium text-white transition hover:bg-navy/90 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {busy ? 'Marking…' : 'Submit answers'}
          </button>
        ) : (
          <button
            onClick={() => setIndex((i) => i + 1)}
            disabled={selected === null}
            className="rounded-md bg-navy px-5 py-2.5 text-sm font-medium text-white transition hover:bg-navy/90 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Next question →
          </button>
        )}
        {index > 0 ? (
          <button onClick={() => setIndex((i) => i - 1)} className="text-[13px] text-navy/70 hover:underline">
            ← Previous question
          </button>
        ) : null}
      </div>
    </Panel>
  )
}

export default QuizBlock
