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

function Celebration({ course, onClose }) {
  const { getQuizScore, getExercise, getAssessment, getCertificate } = useProgress()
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
    { value: lessons.length, label: lessons.length === 1 ? 'lesson completed' : 'lessons completed' },
    minutes ? { value: minutes >= 60 ? `${Math.floor(minutes / 60)}h ${minutes % 60}m` : `${minutes} min`, label: 'of learning' } : null,
    checksPassed ? { value: `${checksPassed}/${checks.length}`, label: 'knowledge checks passed' } : null,
    exercisesDone ? { value: `${exercisesDone}/${exercises.length}`, label: 'exercises submitted' } : null,
    final ? { value: `${final.percentage}%`, label: 'on the final assessment' } : null,
  ].filter(Boolean)

  return (
    <div className="celebrate" role="dialog" aria-modal="true" aria-labelledby="celebrate-title">
      <div className="celebrate-card">
        <button type="button" className="celebrate-x" onClick={onClose} aria-label="Close">
          <X size={18} />
        </button>
        <span className="celebrate-badge" aria-hidden="true">
          <svg viewBox="0 0 120 120" className="celebrate-ring">
            <circle cx="60" cy="60" r="54" />
          </svg>
          <Award size={38} />
        </span>
        <p className="pt-k">Course complete</p>
        <h2 id="celebrate-title" ref={headingRef} tabIndex={-1}>
          You did it.
        </h2>
        <p className="celebrate-course">{course.title}</p>
        <ul className="celebrate-facts">
          {facts.map((fact) => (
            <li key={fact.label}>
              <strong>{fact.value}</strong>
              <span>{fact.label}</span>
            </li>
          ))}
        </ul>
        <div className="celebrate-actions">
          {course.hasCertificate ? (
            <Link className="btn btn--solid" to={`/certificate/${course.slug}`}>
              {certificate ? 'View your certificate' : 'Get your certificate'}
              <span className="arw">&rarr;</span>
            </Link>
          ) : null}
          <Link className="btn btn--ghost" to="/dashboard">
            Back to My learning
          </Link>
        </div>
      </div>
    </div>
  )
}

export default Celebration
