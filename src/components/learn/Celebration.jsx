/**
 * CELEBRATION — the screens at the end of something, each with one way on.
 *   kind 'course' (default): the last step of a course is done: the course,
 *     what the student achieved (from their real records), the way to the
 *     certificate, and a suggested next course.
 *   kind 'lesson' (part 9): a lesson is finished: what they finished, their
 *     streak, and the next lesson (or the final assessment).
 *   kind 'module' (part 9): the lesson that completed a module: the module,
 *     what it held, the streak, and what comes next.
 * Part 10: a student whose plan cannot open the rest of the course (the
 * free lesson after sign-up) also gets a quiet "See plans" link.
 * Part 11: when the step just finished meets today's goal of the study
 * plan, the lesson and module screens say so (and that counts as the
 * day's celebration); kind 'goal' is the short goal-met screen My
 * learning shows once a day. Both read the plan from the database.
 */

import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { Award, Check, Layers, Target, X } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useCatalog } from '../../context/CatalogContext'
import { useProgress } from '../../context/ProgressContext'
import { getLessons, questionCount } from '../../lib/courseHelpers'
import { stepLabel, suggestCourse } from '../../lib/lessonTools'
import { useLearningStats } from '../../lib/portal'
import { markGoalCelebrated, useStudyPlans } from '../../lib/studyPlan'
import { useT } from '../../i18n/index.jsx'

/** The streak, once the database has counted today's work (signed in only). */
function useStreak() {
  const { user } = useAuth()
  const stats = useLearningStats(user?.id)
  return user && stats.data ? stats.data.streak_days ?? 0 : null
}

function Celebration({ course, onClose, kind = 'course', lesson = null, module = null, next = null, plan: givenPlan = null }) {
  const progress = useProgress()
  const { getQuizScore, getExercise, getAssessment, getCertificate, canUnlock } = progress
  const { user, profile } = useAuth()
  const { courses } = useCatalog()
  const plans = useStudyPlans(user?.id)
  const reloadPlans = plans.reload
  const { t } = useT()
  const headingRef = useRef(null)
  const closeRef = useRef(onClose)
  useEffect(() => {
    closeRef.current = onClose
  })
  const streak = useStreak()
  // the plan after the step just finished (part 11)
  const ended = kind === 'lesson' || kind === 'module'
  useEffect(() => {
    if (ended) reloadPlans()
  }, [ended, reloadPlans])
  const plan = givenPlan || plans.get(course.id)
  const goalMet = Boolean(plan?.today_met)
  useEffect(() => {
    // the goal screen itself is marked when it is closed (My learning)
    if (user && goalMet && kind !== 'goal') markGoalCelebrated(user.id)
  }, [user, goalMet, kind])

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

  const streakFact = streak ? { id: 'streak', value: streak, label: t('flow.end.streak', { count: streak }) } : null
  const goalFact = goalMet ? { id: 'goal', value: `${plan.today_done}/${plan.today_goal}`, label: t('plan.goal.fact') } : null

  /* ---------- today's goal is met (part 11): short, one button ---------- */
  if (kind === 'goal') {
    const done = plan?.today_done || 0
    return (
      <div className="celebrate" role="dialog" aria-modal="true" aria-labelledby="celebrate-title">
        <div className="celebrate-card fl-end is-goal">
          <button type="button" className="celebrate-x" onClick={onClose} aria-label={t('common.close')}>
            <X size={18} />
          </button>
          <span className="celebrate-badge" aria-hidden="true">
            <svg viewBox="0 0 120 120" className="celebrate-ring">
              <circle cx="60" cy="60" r="54" />
            </svg>
            <Target size={34} />
          </span>
          <p className="pt-k">{t('plan.goal.k')}</p>
          <h2 id="celebrate-title" ref={headingRef} tabIndex={-1}>
            {t('plan.goal.title')}
          </h2>
          <p className="celebrate-course">{course.title}</p>
          <p className="sp-goal-text">{t('plan.goal.text', { count: done })}</p>
          {streakFact ? (
            <ul className="celebrate-facts sp-goal-facts">
              <li>
                <strong>{streakFact.value}</strong>
                <span>{streakFact.label}</span>
              </li>
            </ul>
          ) : null}
          <div className="celebrate-actions">
            <button type="button" className="btn btn--solid" onClick={onClose}>
              {t('plan.goal.keep')}
              <span className="arw">&rarr;</span>
            </button>
          </div>
        </div>
      </div>
    )
  }

  /* ---------- a lesson or a module is finished ---------- */
  if (kind === 'lesson' || kind === 'module') {
    const lessons = kind === 'module' && module ? getLessons(course).filter((l) => l.moduleId === module.id) : lesson ? [lesson] : []
    const checks = lessons.filter((l) => l.quiz && questionCount(l.quiz) > 0)
    const checksPassed = checks.filter((l) => getQuizScore(course.slug, l.quiz.id)?.passed).length
    const score = kind === 'lesson' && lesson?.quiz ? getQuizScore(course.slug, lesson.quiz.id) : null
    const exercises = lessons.filter((l) => l.exercise)
    const exercisesDone = exercises.filter((l) => getExercise(course.slug, l.exercise.id)).length
    const minutes = lessons.reduce((n, l) => n + (l.durationMinutes || 0), 0)
    const facts = [
      kind === 'module' ? { id: 'lessons', value: lessons.length, label: t('learn.celebrate.lessons', { count: lessons.length }) } : null,
      minutes ? { id: 'minutes', value: t('common.minutes', { count: minutes }), label: t('learn.celebrate.learning') } : null,
      score ? { id: 'score', value: `${score.percentage}%`, label: t('flow.end.check') } : null,
      kind === 'module' && checksPassed ? { id: 'checks', value: `${checksPassed}/${checks.length}`, label: t('learn.celebrate.checks') } : null,
      exercisesDone ? { id: 'exercises', value: `${exercisesDone}/${exercises.length}`, label: t('learn.celebrate.exercises') } : null,
      goalFact,
      streakFact,
    ].filter(Boolean)
    const Icon = kind === 'module' ? Layers : Check

    return (
      <div className="celebrate" role="dialog" aria-modal="true" aria-labelledby="celebrate-title">
        <div className={`celebrate-card fl-end is-${kind}`}>
          <button type="button" className="celebrate-x" onClick={onClose} aria-label={t('common.close')}>
            <X size={18} />
          </button>
          <span className="celebrate-badge" aria-hidden="true">
            <svg viewBox="0 0 120 120" className="celebrate-ring">
              <circle cx="60" cy="60" r="54" />
            </svg>
            <Icon size={34} />
          </span>
          <p className="pt-k">{kind === 'module' ? t('flow.end.moduleK') : t('flow.end.lessonK')}</p>
          <h2 id="celebrate-title" ref={headingRef} tabIndex={-1}>
            {kind === 'module' ? module?.title : lesson?.title}
          </h2>
          <p className="celebrate-course">{course.title}</p>
          {facts.length ? (
            <ul className="celebrate-facts">
              {facts.map((fact) => (
                <li key={fact.id}>
                  <strong>{fact.value}</strong>
                  <span>{fact.label}</span>
                </li>
              ))}
            </ul>
          ) : null}
          {/* one way forward: the next lesson, or the final assessment */}
          <div className="celebrate-actions">
            {next ? (
              <Link className="btn btn--solid" to={next.to}>
                {stepLabel(next, t)}
                <span className="arw">&rarr;</span>
              </Link>
            ) : (
              <Link className="btn btn--solid" to="/dashboard">
                {t('learn.celebrate.back')}
                <span className="arw">&rarr;</span>
              </Link>
            )}
          </div>
          {canUnlock && !canUnlock(course.slug).ok ? (
            <p className="hp-plans">
              {t('help.plans.text')}{' '}
              <Link to="/packages">{t('journey.link.plans')}</Link>
            </p>
          ) : null}
          <p className="lf-quiet">
            <Link to={`/courses/${course.slug}`} className="link-btn">
              {t('flow.end.map')}
            </Link>
          </p>
        </div>
      </div>
    )
  }

  /* ---------- the whole course is finished ---------- */
  const lessons = getLessons(course)
  const checks = lessons.filter((l) => l.quiz && questionCount(l.quiz) > 0)
  const checksPassed = checks.filter((l) => getQuizScore(course.slug, l.quiz.id)?.passed).length
  const exercises = lessons.filter((l) => l.exercise)
  const exercisesDone = exercises.filter((l) => getExercise(course.slug, l.exercise.id)).length
  const minutes = lessons.reduce((n, l) => n + (l.durationMinutes || 0), 0)
  const final = getAssessment(course.slug)
  const certificate = getCertificate(course.slug)
  const suggested = suggestCourse(courses, progress, profile, course.slug)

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
        {/* and after that: the next course (part 9) */}
        {suggested ? (
          <p className="fl-end-next">
            {t('flow.end.nextCourse')}{' '}
            <Link to={`/courses/${suggested.slug}`} className="link-btn">
              {suggested.title}
            </Link>
          </p>
        ) : null}
      </div>
    </div>
  )
}

export default Celebration
