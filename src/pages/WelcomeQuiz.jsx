/**
 * WELCOME QUIZ  —  /start  (behind every "Start free" button, part 8)
 *
 * Three steps, one tap each, no account: who you are, your goal, how many
 * days a week you can study. Then one result: the recommended course, the
 * finish date this pace leads to, and "Start my first lesson" (the course's
 * free lesson). It can be skipped at any step.
 *
 * The answers stay in this browser ("discoursia.visitor.welcome") and move
 * to the profile (study_goal, study_days) after sign-up. A signed-in
 * student's answers are saved on their profile straight away.
 * The finish date assumes one step per study day (a step is a lesson, a
 * knowledge check, an exercise or the final assessment).
 */

import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft, Briefcase, CalendarDays, Compass, GraduationCap, MessagesSquare, Search, Sparkles,
} from 'lucide-react'
import PageHead from '../components/academy/PageHead'
import { useAuth } from '../context/AuthContext'
import { useCatalog } from '../context/CatalogContext'
import { supabase } from '../lib/supabase'
import { getPreviewLesson } from '../lib/courseHelpers'
import { courseSteps, finishDate, readWelcome, recommendCourse, saveWelcome } from '../lib/visitor'
import { useT } from '../i18n/index.jsx'

const STEPS = [
  {
    id: 'role',
    options: [
      { value: 'student', icon: GraduationCap },
      { value: 'professional', icon: Briefcase },
    ],
  },
  {
    id: 'goal',
    options: [
      { value: 'research', icon: Search },
      { value: 'ai', icon: Sparkles },
      { value: 'career', icon: MessagesSquare },
    ],
  },
  {
    id: 'days',
    options: [
      { value: 2, icon: CalendarDays },
      { value: 3, icon: CalendarDays },
      { value: 5, icon: CalendarDays },
    ],
  },
]

function Result({ answers, onChange }) {
  const { t, date } = useT()
  const { courses } = useCatalog()
  const course = recommendCourse(courses, answers)
  if (!course) {
    return (
      <div className="wq-card">
        <h2>{t('visitor.wq.noCourse')}</h2>
        <div className="wq-actions">
          <Link className="btn btn--solid" to="/courses">
            {t('site.cta.browseCourses')}
            <span className="arw">&rarr;</span>
          </Link>
        </div>
      </div>
    )
  }
  const preview = getPreviewLesson(course)
  const steps = courseSteps(course)
  const end = finishDate(steps, answers.days)
  return (
    <div className="wq-card wq-result" aria-live="polite">
      <p className="wq-k">{t('visitor.wq.resultKicker')}</p>
      <h2 tabIndex={-1}>
        <Link to={`/courses/${course.slug}`} className="wq-course">
          {course.title}
        </Link>
      </h2>
      {course.subtitle ? <p className="wq-sub">{course.subtitle}</p> : null}
      <ul className="wq-facts">
        <li>
          <strong>{steps}</strong>
          <span>{t('visitor.wq.steps')}</span>
        </li>
        <li>
          <strong>{t('visitor.wq.daysShort', { n: answers.days })}</strong>
          <span>{t('visitor.wq.pace')}</span>
        </li>
        <li>
          <strong>{end ? date(end, 'long') : '—'}</strong>
          <span>{t('visitor.wq.finish')}</span>
        </li>
      </ul>
      <p className="wq-note">{t('visitor.wq.finishNote', { n: answers.days })}</p>
      <div className="wq-actions">
        {preview ? (
          <Link className="btn btn--solid" to={`/courses/${course.slug}/lessons/${preview.id}`}>
            {t('visitor.wq.startLesson')}
            <span className="arw">&rarr;</span>
          </Link>
        ) : (
          <Link className="btn btn--solid" to={`/courses/${course.slug}`}>
            {t('visitor.wq.seeCourse')}
            <span className="arw">&rarr;</span>
          </Link>
        )}
      </div>
      <p className="wq-quiet">
        {preview ? (
          <>
            {t('visitor.wq.freeNote', { title: preview.title })}{' '}
          </>
        ) : null}
        <Link to={`/courses/${course.slug}`} className="link-btn">
          {t('visitor.wq.seeCourse')}
        </Link>
        <span aria-hidden="true"> · </span>
        <button type="button" className="link-btn" onClick={onChange}>
          {t('visitor.wq.change')}
        </button>
      </p>
    </div>
  )
}

function WelcomeQuiz() {
  const { t } = useT()
  const { user } = useAuth()
  const { courses } = useCatalog()
  // a returning visitor sees their result straight away
  const [saved] = useState(readWelcome)
  const complete = (a) => Boolean(a?.role && a?.goal && a?.days)
  const [answers, setAnswers] = useState(() => (complete(saved) ? saved : { role: null, goal: null, days: null }))
  const [step, setStep] = useState(() => (complete(saved) ? STEPS.length : 0))

  const choose = (value) => {
    const id = STEPS[step].id
    const next = { ...answers, [id]: value }
    setAnswers(next)
    if (step === STEPS.length - 1) {
      const course = recommendCourse(courses, next)
      saveWelcome({ role: next.role, goal: next.goal, days: next.days, course: course?.slug || null })
      // signed in: the plan goes on the profile now (the database checks the values)
      if (user && supabase) {
        supabase.from('profiles').update({ study_goal: next.goal, study_days: next.days }).eq('id', user.id).then(() => {})
      }
    }
    setStep(step + 1)
  }

  // Skip: the free lesson of the best guess so far, or the course list
  const guess = answers.role || answers.goal ? recommendCourse(courses, answers) : null
  const guessLesson = guess ? getPreviewLesson(guess) : null
  const skipTo = guessLesson ? `/courses/${guess.slug}/lessons/${guessLesson.id}` : '/courses'

  const current = STEPS[step]

  return (
    <>
      <PageHead eyebrow={t('visitor.wq.eyebrow')} title={t('visitor.wq.title')} lead={t('visitor.wq.lead')} tight />
      <section className="band band--paper wq-band">
        <div className="wrap">
          {current ? (
            <div className="wq-card">
              <div className="wq-top">
                <span>{t('visitor.wq.stepOf', { n: step + 1, total: STEPS.length })}</span>
                <span className="wq-dots" aria-hidden="true">
                  {STEPS.map((s, i) => (
                    <span key={s.id} className={i < step ? 'is-past' : i === step ? 'is-now' : ''} />
                  ))}
                </span>
              </div>
              <h2 id={`wq-q-${current.id}`}>{t(`visitor.wq.${current.id}.q`)}</h2>
              <ul className={`wq-options wq-options--${current.options.length}`} aria-labelledby={`wq-q-${current.id}`}>
                {current.options.map((option) => (
                  <li key={option.value}>
                    <button
                      type="button"
                      className={`wq-opt${answers[current.id] === option.value ? ' is-on' : ''}`}
                      onClick={() => choose(option.value)}
                    >
                      <span className="wq-ic" aria-hidden="true">
                        <option.icon size={20} />
                      </span>
                      <span className="wq-opt-text">
                        <strong>{t(`visitor.wq.${current.id}.${option.value}`)}</strong>
                        <span>{t(`visitor.wq.${current.id}.${option.value}Sub`)}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
              <div className="wq-foot">
                {step > 0 ? (
                  <button type="button" className="link-btn wq-back" onClick={() => setStep(step - 1)}>
                    <ArrowLeft size={14} aria-hidden="true" /> {t('common.back')}
                  </button>
                ) : (
                  <span className="wq-private">
                    <Compass size={14} aria-hidden="true" /> {t('visitor.wq.private')}
                  </span>
                )}
                <Link to={skipTo} className="link-btn wq-skip">
                  {t('visitor.wq.skip')}
                </Link>
              </div>
            </div>
          ) : (
            <Result
              answers={answers}
              onChange={() => {
                setStep(0)
              }}
            />
          )}
        </div>
      </section>
    </>
  )
}

export default WelcomeQuiz
