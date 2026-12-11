/**
 * FINAL ASSESSMENT QUIZ — every question answered first, then submitted
 * all at once to submit_quiz. The database returns only the score: no
 * question-by-question feedback, so answers cannot be found by guessing.
 */

import { useState } from 'react'
import { RotateCcw } from 'lucide-react'
import { useQuizQuestions } from '../../lib/learning'
import { questionCount } from '../../lib/courseHelpers'
import { ProgressRing } from '../academy/Progress'

const LETTERS = 'ABCDEFGHIJ'
const ERRORS = {
  no_access: 'The final assessment is part of a paid plan.',
  sign_in_required: 'Please sign in again to submit your answers.',
  quiz_has_no_questions: 'This assessment has no questions yet.',
}
function friendly(error) {
  const code = Object.keys(ERRORS).find((k) => String(error?.message || '').includes(k))
  if (code) return ERRORS[code]
  return /fetch|network/i.test(String(error?.message || ''))
    ? 'We could not reach the server. Your answers are still here: check your connection and submit again.'
    : 'Your answers could not be submitted. Please try again.'
}

function AssessmentQuiz({ quiz, onSubmit, onPassed, after }) {
  const expected = questionCount(quiz)
  const loaded = useQuizQuestions(expected > 0 ? quiz.dbId : null, expected)
  const questions = loaded.data || []
  const [answers, setAnswers] = useState([])
  const [index, setIndex] = useState(0)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)

  if (expected === 0) return <div className="kc kc-note">The questions for this assessment are being written.</div>
  if (loaded.status === 'loading') return <div className="kc kc-note">Loading the questions…</div>
  if (loaded.status === 'error') {
    return (
      <div className="kc kc-note">
        The questions could not be loaded.{' '}
        <button type="button" className="link-btn" onClick={loaded.reload}>
          Try again
        </button>
      </div>
    )
  }
  if (loaded.status === 'locked') return <div className="kc kc-note">The final assessment is part of a paid plan.</div>

  const retry = () => {
    setAnswers([])
    setIndex(0)
    setResult(null)
    setError('')
  }

  if (result) {
    return (
      <div className="kc kc-result" role="status">
        <ProgressRing value={result.percentage} size={124} stroke={9} label={`${result.percentage}%`}>
          <span className="pt-ring-big">{result.percentage}%</span>
        </ProgressRing>
        <div className="kc-result-text">
          <span className={`kc-verdict${result.passed ? ' is-pass' : ''}`}>{result.passed ? 'Passed' : 'Not passed yet'}</span>
          <h3>
            {result.score} of {result.total} correct
          </h3>
          <p>
            {result.passed
              ? 'Congratulations. You have passed the final assessment.'
              : `The pass mark is ${result.passing_score}%. Review the lessons and try again whenever you are ready. For fairness, the assessment does not show which answers were wrong.`}
          </p>
          <div className="kc-actions">
            {after}
            {!result.passed ? (
              <button type="button" className="btn btn--solid" onClick={retry}>
                <RotateCcw size={15} aria-hidden="true" /> Try again
              </button>
            ) : null}
          </div>
        </div>
      </div>
    )
  }

  const question = questions[index]
  const selected = answers[index] ?? null
  const answeredCount = questions.filter((_, i) => answers[i] != null).length
  const isLast = index === questions.length - 1
  const allAnswered = answeredCount === questions.length

  const choose = (option) =>
    setAnswers((current) => {
      const next = [...current]
      next[index] = option
      return next
    })

  const submit = async () => {
    setBusy(true)
    setError('')
    const outcome = await onSubmit(questions.map((_, i) => answers[i] ?? null))
    setBusy(false)
    if (outcome.error) {
      setError(friendly(outcome.error))
      return
    }
    setResult(outcome.data)
    if (outcome.data?.passed) onPassed?.(outcome.data)
  }

  return (
    <div className="kc">
      <div className="kc-top">
        <span>
          Question {index + 1} of {questions.length}
        </span>
        <span>{answeredCount} answered</span>
      </div>
      <nav className="kc-jump" aria-label="Questions">
        {questions.map((q, i) => (
          <button
            key={q.id}
            type="button"
            className={`${answers[i] != null ? 'is-done' : ''}${i === index ? ' is-now' : ''}`}
            onClick={() => setIndex(i)}
            aria-label={`Question ${i + 1}${answers[i] != null ? ', answered' : ''}`}
            aria-current={i === index ? 'step' : undefined}
          >
            {i + 1}
          </button>
        ))}
      </nav>

      <h3 className="kc-q" id={`aq-${question.id}`}>
        {question.prompt}
      </h3>
      <ul className="kc-options" role="list" aria-labelledby={`aq-${question.id}`}>
        {question.options.map((option, i) => (
          <li key={i}>
            <button
              type="button"
              className={`kc-opt${selected === i ? ' is-chosen' : ''}`}
              onClick={() => choose(i)}
              aria-pressed={selected === i}
            >
              <span className="kc-letter" aria-hidden="true">
                {LETTERS[i]}
              </span>
              <span className="kc-opt-text">{option}</span>
            </button>
          </li>
        ))}
      </ul>

      {error ? (
        <p className="kc-error" role="alert">
          {error}
        </p>
      ) : null}

      <div className="kc-actions">
        {index > 0 ? (
          <button type="button" className="btn btn--ghost" onClick={() => setIndex(index - 1)}>
            &larr; Previous
          </button>
        ) : null}
        {!isLast ? (
          <button type="button" className="btn btn--solid" onClick={() => setIndex(index + 1)} disabled={selected === null}>
            Next question<span className="arw">&rarr;</span>
          </button>
        ) : (
          <button type="button" className="btn btn--solid" onClick={submit} disabled={!allAnswered || busy}>
            {busy ? 'Marking…' : 'Submit my answers'}
          </button>
        )}
        {isLast && !allAnswered ? (
          <span className="kc-hint">Answer every question to submit ({questions.length - answeredCount} left).</span>
        ) : null}
      </div>
    </div>
  )
}

export default AssessmentQuiz
