/**
 * CELEBRATION — shown when the last step of a course is done: the course,
 * what the student achieved (from their real records), and the way to the
 * certificate.
 */

import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { Award, X } from 'lucide-react'
import { useProgress } from '../../context/ProgressContext'
import { getLessons, questionCount } from '../../lib/courseHelpers'
import { useT } from '../../i18n/index.jsx'

function Celebration({ course, onClose }) {
  const { getQuizScore, getExercise, getAssessment, getCertificate } = useProgress()
  const { t } = useT()
  const headingRef = useRef(null)
  const closeRef = useRef(onClose)
  useEffect(() => {
    closeRef.current = onClose
  })
  const lessons = getLessons(course)
  const checks = lessons.filter((l) => l.quiz && questionCount(l.quiz) > 0)
  const checksPassed = checks.filter((l) => getQuizScore(course.slug, l.quiz.id)?.passed).length
  const exercises = lessons.filter((l) => l.exercise)
  const exercisesDone = exercises.filter((l) => getExercise(course.slug, l.exercise.id)).length
  const minutes = lessons.reduce((n, l) => n + (l.durationMinutes || 0), 0)
  const final = getAssessment(course.slug)
  const certificate = getCertificate(course.slug)

  useEffect(() => {
    headingRef.current?.focus()
    const onKey = (event) => {
      if (event.key === 'Escape') closeRef.current()
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [])

  const facts = [
    { id: 'lessons', value: lessons.length, label: t('learn.celebrate.lessons', { count: lessons.length }) },
    minutes
      ? {
          id: 'minutes',
          value:
            minutes >= 60
              ? t('learn.celebrate.hoursMinutes', { h: Math.floor(minutes / 60), m: minutes % 60 })
              : t('common.minutes', { count: minutes }),
          label: t('learn.celebrate.learning'),
        }
      : null,
    checksPassed ? { id: 'checks', value: `${checksPassed}/${checks.length}`, label: t('learn.celebrate.checks') } : null,
    exercisesDone ? { id: 'exercises', value: `${exercisesDone}/${exercises.length}`, label: t('learn.celebrate.exercises') } : null,
    final ? { id: 'final', value: `${final.percentage}%`, label: t('learn.celebrate.final') } : null,
  ].filter(Boolean)

  return (
    <div className="celebrate" role="dialog" aria-modal="true" aria-labelledby="celebrate-title">
      <div className="celebrate-card">
        <button type="button" className="celebrate-x" onClick={onClose} aria-label={t('common.close')}>
          <X size={18} />
        </button>
        <span className="celebrate-badge" aria-hidden="true">
          <svg viewBox="0 0 120 120" className="celebrate-ring">
            <circle cx="60" cy="60" r="54" />
          </svg>
          <Award size={38} />
        </span>
        <p className="pt-k">{t('learn.celebrate.kicker')}</p>
        <h2 id="celebrate-title" ref={headingRef} tabIndex={-1}>
          {t('learn.celebrate.title')}
        </h2>
        <p className="celebrate-course">{course.title}</p>
        <ul className="celebrate-facts">
          {facts.map((fact) => (
            <li key={fact.id}>
              <strong>{fact.value}</strong>
              <span>{fact.label}</span>
            </li>
          ))}
        </ul>
        {/* one way forward: the certificate, or back to My learning */}
        <div className="celebrate-actions">
          {course.hasCertificate ? (
            <Link className="btn btn--solid" to={`/certificate/${course.slug}`}>
              {certificate ? t('learn.celebrate.viewCert') : t('learn.getCertificate')}
              <span className="arw">&rarr;</span>
            </Link>
          ) : (
            <Link className="btn btn--solid" to="/dashboard">
              {t('learn.celebrate.back')}
              <span className="arw">&rarr;</span>
            </Link>
          )}
        </div>
        {course.hasCertificate ? (
          <p className="lf-quiet">
            <Link to="/dashboard" className="link-btn">
              {t('learn.celebrate.back')}
            </Link>
          </p>
        ) : null}
      </div>
    </div>
  )
}

export default Celebration
