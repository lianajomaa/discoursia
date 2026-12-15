/**
 * KNOWLEDGE CHECK — one question at a time, marked by the database
 * (check_knowledge_answer). A click shows Correct (green) or Try again
 * (amber) with the explanation. Only the FIRST choice for each question
 * counts towards the score; trying again is for learning. After the last
 * question the score and pass/fail are shown.
 *
 * Never used for the final assessment, which is submitted all at once.
 */

import { useEffect, useState } from 'react'
import { Check, RotateCcw, X } from 'lucide-react'
import { useProgress } from '../../context/ProgressContext'
import { isNetworkError, useQuizQuestions } from '../../lib/learning'
import { loadRoundAnswers } from '../../lib/lessonTools'
import { visitorRoundAnswers } from '../../lib/visitor'
import { useAuth } from '../../context/AuthContext'
import { questionCount } from '../../lib/courseHelpers'
import { ProgressRing } from '../academy/Progress'
import LoadError from './LoadError'
import { useT } from '../../i18n/index.jsx'

const ERRORS = {
  no_access: 'learn.kc.errNoAccess',
  sign_in_required: 'learn.kc.errSignIn',
}
/** The dictionary key of the message for a failed check. */
function friendly(error) {
  const code = Object.keys(ERRORS).find((k) => String(error?.message || '').includes(k))
  if (code) return ERRORS[code]
  return isNetworkError(error) ? 'learn.err.network' : 'learn.kc.errOther'
}

/**
 * Where to start: the first question without a first choice in the round
 * under way. A visitor's round is kept in the browser (src/lib/visitor.js).
 */
function useRound(quizDbId, enabled, visitor) {
  const [round, setRound] = useState({ key: null, answers: new Map() })
  useEffect(() => {
    if (!enabled || !quizDbId) return undefined
    let active = true
    ;(visitor ? Promise.resolve(visitorRoundAnswers(quizDbId)) : loadRoundAnswers(quizDbId))
      .then((answers) => active && setRound({ key: quizDbId, answers }))
      .catch(() => active && setRound({ key: quizDbId, answers: new Map() }))
    return () => {
      active = false
    }
  }, [quizDbId, enabled, visitor])
  return round.key === quizDbId ? round.answers : null
}

function Result({ result, best, onRetry, onContinue, continueLabel }) {
  const { t } = useT()
  return (
    <div className="kc kc-result" role="status">
      <ProgressRing value={result.percentage} size={112} stroke={8} label={t('learn.kc.ring', { n: result.percentage })}>
        <span className="pt-ring-big">{result.percentage}%</span>
      </ProgressRing>
      <div className="kc-result-text">
        <span className={`kc-verdict${result.passed ? ' is-pass' : ''}`}>
          {result.passed ? t('learn.result.passed') : t('learn.result.notYet')}
        </span>
        <h3>
          {t('learn.kc.score', { score: result.score, total: result.total })}
        </h3>
        <p>
          {result.passed
            ? t('learn.kc.passText')
            : t('learn.kc.failText', { n: result.passing_score })}
          {best && best.percentage > result.percentage ? ` ${t('learn.kc.best', { n: best.percentage })}` : ''}
        </p>
        <div className="kc-actions">
          {onContinue ? (
            <button type="button" className="btn btn--solid" onClick={onContinue}>
              {continueLabel}
              <span className="arw">&rarr;</span>
            </button>
          ) : null}
          <button type="button" className="btn btn--ghost" onClick={onRetry}>
            <RotateCcw size={15} aria-hidden="true" /> {t('common.tryAgain')}
          </button>
        </div>
      </div>
    </div>
  )
}

function KnowledgeCheck({ course, quiz, onContinue, continueLabel }) {
  const { checkKnowledgeAnswer, getQuizScore } = useProgress()
  const { user } = useAuth()
  const { t } = useT()
  const letters = t('learn.letters').split(',')
  const expected = questionCount(quiz)
  const loaded = useQuizQuestions(expected > 0 ? quiz.dbId : null, expected)
  const round = useRound(quiz.dbId, loaded.status === 'ready', !user)
  const questions = loaded.data || []
  const best = getQuizScore(course.slug, quiz.id)

  // index: the question shown (null = not decided yet, start where the round left off)
  const [index, setIndex] = useState(null)
  const [tries, setTries] = useState({}) // option index -> { correct, explanation, result }
  const [last, setLast] = useState(null) // the option clicked most recently
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)

  if (loaded.status === 'loading' || (loaded.status === 'ready' && !round)) {
    return <div className="kc kc-note">{t('learn.loadingQuestions')}</div>
  }
  if (loaded.status === 'error') {
    return <LoadError error={loaded.error} onRetry={loaded.reload} fallback="learn.questionsError" />
  }
  if (loaded.status === 'locked' || questions.length === 0) {
    return <div className="kc kc-note">{t('learn.kc.unavailable')}</div>
  }

  const resumeAt = Math.max(0, questions.findIndex((q) => !round.has(q.id)))
  const at = index ?? resumeAt
  const question = questions[at]
  const isLast = at === questions.length - 1
  const answered = Object.keys(tries).length > 0
  const solved = Object.values(tries).some((x) => x.correct)
  const lastTry = last == null ? null : tries[last]

  const restart = () => {
    setResult(null)
    setTries({})
    setLast(null)
    setError('')
    setIndex(0)
  }

  if (result) {
    return <Result result={result} best={best} onRetry={restart} onContinue={onContinue} continueLabel={continueLabel || t('learn.kc.continue')} />
  }

  const choose = async (option) => {
    if (busy || solved || tries[option] || result) return
    setBusy(true)
    setError('')
    const { data, error: failure } = await checkKnowledgeAnswer(course.slug, quiz.id, question.id, option)
    setBusy(false)
    if (failure) {
      setError(t(friendly(failure)))
      return
    }
    setTries((prev) => ({ ...prev, [option]: { correct: data.is_correct, explanation: data.explanation, result: data.result } }))
    setLast(option)
  }

  const finished = Object.values(tries).find((x) => x.result)?.result
  const next = () => {
    if (finished) {
      setResult(finished)
      return
    }
    setTries({})
    setLast(null)
    setError('')
    // the last question normally finishes the round; if a question was
    // added since the round began, go round again to the unanswered one
    setIndex(isLast ? 0 : at + 1)
  }

  return (
    <div className="kc">
      <div className="kc-top">
        <span>{t('learn.questionOf', { n: at + 1, total: questions.length })}</span>
        <span className="kc-dots" aria-hidden="true">
          {questions.map((q, i) => (
            <span key={q.id} className={i < at ? 'is-past' : i === at ? 'is-now' : ''} />
          ))}
        </span>
      </div>
      {index === null && resumeAt > 0 ? <p className="kc-resume">{t('learn.kc.resume')}</p> : null}

      <h3 className="kc-q" id={`kc-q-${question.id}`}>
        {question.prompt}
      </h3>

      <ul className="kc-options" role="list" aria-labelledby={`kc-q-${question.id}`}>
        {question.options.map((option, i) => {
          const tried = tries[i]
          const state = tried ? (tried.correct ? 'is-right' : 'is-wrong') : ''
          return (
            <li key={i}>
              <button
                type="button"
                className={`kc-opt ${state}`}
                onClick={() => choose(i)}
                disabled={busy || (solved && !tried) || Boolean(finished && !tried)}
                aria-pressed={Boolean(tried)}
              >
                <span className="kc-letter" aria-hidden="true">
                  {tried ? tried.correct ? <Check size={14} strokeWidth={3} /> : <X size={14} strokeWidth={3} /> : letters[i]}
                </span>
                <span className="kc-opt-text">{option}</span>
                {tried ? <span className="kc-flag">{tried.correct ? t('learn.kc.correct') : t('learn.kc.tryAgain')}</span> : null}
              </button>
            </li>
          )
        })}
      </ul>

      <div aria-live="polite">
        {lastTry ? (
          <div className={`kc-feedback ${lastTry.correct ? 'is-right' : 'is-wrong'}`} key={last}>
            <strong>{lastTry.correct ? t('learn.kc.correctLead') : t('learn.kc.wrongLead')}</strong>{' '}
            {lastTry.explanation || (lastTry.correct ? t('learn.kc.wellDone') : t('learn.kc.lookAgain'))}
          </div>
        ) : null}
        {error ? (
          <p className="kc-error" role="alert">
            {error}
          </p>
        ) : null}
      </div>

      <div className="kc-actions">
        <button type="button" className="btn btn--solid" onClick={next} disabled={!answered || busy}>
          {finished ? t('learn.kc.seeScore') : t('learn.next')}
          <span className="arw">&rarr;</span>
        </button>
        <span className="kc-hint">{t('learn.kc.hint')}</span>
      </div>
    </div>
  )
}

export default KnowledgeCheck
