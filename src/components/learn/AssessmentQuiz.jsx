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
import { useT } from '../../i18n/index.jsx'

const ERRORS = {
  no_access: 'learn.aq.errNoAccess',
  sign_in_required: 'learn.aq.errSignIn',
  quiz_has_no_questions: 'learn.aq.errNoQuestions',
}
/** The dictionary key of the message for a failed submit. */
function friendly(error) {
  const code = Object.keys(ERRORS).find((k) => String(error?.message || '').includes(k))
  if (code) return ERRORS[code]
  return /fetch|network/i.test(String(error?.message || '')) ? 'learn.aq.errNetwork' : 'learn.aq.errOther'
}

function AssessmentQuiz({ quiz, onSubmit, onPassed, after }) {
  const { t } = useT()
  const letters = t('learn.letters').split(',')
  const expected = questionCount(quiz)
  const loaded = useQuizQuestions(expected > 0 ? quiz.dbId : null, expected)
  const questions = loaded.data || []
  const [answers, setAnswers] = useState([])
  const [index, setIndex] = useState(0)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)

  if (expected === 0) return <div className="kc kc-note">{t('learn.aq.beingWritten')}</div>
  if (loaded.status === 'loading') return <div className="kc kc-note">{t('learn.loadingQuestions')}</div>
  if (loaded.status === 'error') {
    return (
      <div className="kc kc-note">
        {t('learn.questionsError')}{' '}
        <button type="button" className="link-btn" onClick={loaded.reload}>
          {t('common.tryAgain')}
        </button>
      </div>
    )
  }
  if (loaded.status === 'locked') return <div className="kc kc-note">{t('learn.aq.errNoAccess')}</div>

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
          <span className={`kc-verdict${result.passed ? ' is-pass' : ''}`}>{result.passed ? t('learn.result.passed') : t('learn.result.notYet')}</span>
          <h3>
            {t('learn.aq.score', { score: result.score, total: result.total })}
          </h3>
          <p>
            {result.passed
              ? t('learn.aq.passText')
              : t('learn.aq.failText', { n: result.passing_score })}
          </p>
          <div className="kc-actions">
            {after}
            {!result.passed ? (
              <button type="button" className="btn btn--solid" onClick={retry}>
                <RotateCcw size={15} aria-hidden="true" /> {t('common.tryAgain')}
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
      setError(t(friendly(outcome.error)))
      return
    }
    setResult(outcome.data)
    if (outcome.data?.passed) onPassed?.(outcome.data)
  }

  return (
    <div className="kc">
      <div className="kc-top">
        <span>{t('learn.questionOf', { n: index + 1, total: questions.length })}</span>
        <span>{t('learn.aq.answered', { n: answeredCount })}</span>
      </div>
      <nav className="kc-jump" aria-label={t('learn.aq.nav')}>
        {questions.map((q, i) => (
          <button
            key={q.id}
            type="button"
            className={`${answers[i] != null ? 'is-done' : ''}${i === index ? ' is-now' : ''}`}
            onClick={() => setIndex(i)}
            aria-label={t(answers[i] != null ? 'learn.aq.jumpAnswered' : 'learn.aq.jump', { n: i + 1 })}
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
                {letters[i]}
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
            <span className="chev" aria-hidden="true">&larr;</span> {t('learn.previous')}
          </button>
        ) : null}
        {!isLast ? (
          <button type="button" className="btn btn--solid" onClick={() => setIndex(index + 1)} disabled={selected === null}>
            {t('learn.next')}
            <span className="arw">&rarr;</span>
          </button>
        ) : (
          <button type="button" className="btn btn--solid" onClick={submit} disabled={!allAnswered || busy}>
            {busy ? t('learn.aq.marking') : t('learn.aq.submit')}
          </button>
        )}
        {isLast && !allAnswered ? (
          <span className="kc-hint">{t('learn.aq.left', { count: questions.length - answeredCount })}</span>
        ) : null}
      </div>
    </div>
  )
}

export default AssessmentQuiz
