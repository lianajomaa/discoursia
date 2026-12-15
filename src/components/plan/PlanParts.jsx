/**
 * STUDY PLAN PARTS (part 11)
 *   PlanStatus     the status chip ("On track", "Ahead", "3 steps behind")
 *   CalendarButton downloads the plan's study sessions as an .ics file
 *   PlanBar        a course's plan: status, days, finish date, and quiet
 *                  actions (change, add to calendar, restart). On the course
 *                  map and on Account. With no plan: one quiet way to make one.
 *   EnsurePlans    makes the plan from the welcome answers for started
 *                  courses that have none yet (start_study_plan; nothing
 *                  happens for a student without welcome answers)
 * Everything shown comes from the database (my_study_plans); nothing shows
 * before update 012 is run.
 */

import { useEffect, useRef, useState } from 'react'
import { CalendarPlus, CalendarDays, RotateCcw } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { buildIcs, downloadIcs } from '../../lib/calendar'
import { daysList, statusWords, useStudyPlans } from '../../lib/studyPlan'
import PlanSetup from './PlanSetup'
import { useT } from '../../i18n/index.jsx'

export function PlanStatus({ plan, small = false }) {
  const { t } = useT()
  const words = statusWords(plan, t)
  if (!words) return null
  return <span className={`sp-status is-${words.key}${small ? ' is-small' : ''}`}>{words.text}</span>
}

export function CalendarButton({ course, plan }) {
  const { t } = useT()
  if (!plan || plan.status === 'finished') return null
  const download = () => {
    const url = `${window.location.origin}/courses/${course.slug}`
    const text = buildIcs({
      plan,
      url,
      words: {
        title: t('plan.cal.title', { course: course.title }),
        description: t('plan.cal.description', { count: plan.steps_per_session }),
        calendarName: t('plan.cal.name'),
        reminder: t('plan.cal.reminder'),
      },
    })
    if (text) downloadIcs(text, `discoursia-${course.slug}-study-plan.ics`)
  }
  return (
    <button type="button" className="sp-action" onClick={download} title={t('plan.cal.note')}>
      <CalendarPlus size={15} aria-hidden="true" />
      {t('plan.cal.button')}
    </button>
  )
}

export function PlanBar({ course, showCourse = false }) {
  const { user } = useAuth()
  const plans = useStudyPlans(user?.id)
  const { t, date } = useT()
  const [editing, setEditing] = useState(false)
  const [asking, setAsking] = useState(false)
  const [message, setMessage] = useState(null) // { ok, text }

  if (!user || plans.status !== 'ready') return null
  const plan = plans.get(course.id)

  if (!plan) {
    return (
      <div className="sp-bar is-empty">
        <CalendarDays size={18} aria-hidden="true" className="sp-bar-ic" />
        <div className="sp-bar-main">
          <strong>{t('plan.bar.make')}</strong>
          <span>{t('plan.bar.makeText')}</span>
        </div>
        <div className="sp-bar-actions">
          <button type="button" className="sp-action" onClick={() => setEditing(true)}>
            {t('plan.bar.makeBtn')}
          </button>
        </div>
        {editing ? <PlanSetup course={course} onDone={() => setEditing(false)} onClose={() => setEditing(false)} /> : null}
      </div>
    )
  }

  const words = statusWords(plan, t)
  const restart = async () => {
    setMessage(null)
    try {
      await plans.restart(course.id)
      setAsking(false)
      setMessage({ ok: true, text: t('plan.bar.restarted') })
    } catch {
      setMessage({ ok: false, text: t('plan.bar.error') })
    }
  }

  return (
    <div className={`sp-bar is-${words.key}`}>
      <div className="sp-bar-main">
        {showCourse ? <strong className="sp-bar-course">{course.title}</strong> : <span className="pt-k">{t('plan.k')}</span>}
        <p className="sp-bar-status">
          <PlanStatus plan={plan} />
          <span>{words.note}</span>
        </p>
        <p className="sp-bar-meta">
          <span>{t('plan.summary', { days: daysList(plan.study_days, t), count: plan.steps_per_session })}</span>
          {plan.status !== 'finished' && plan.finish_on ? <span>{t('plan.finish', { date: date(plan.finish_on, 'long') })}</span> : null}
        </p>
      </div>
      <div className="sp-bar-actions">
        <button type="button" className="sp-action" onClick={() => setEditing(true)}>
          {t('plan.bar.change')}
        </button>
        <CalendarButton course={course} plan={plan} />
        {plan.status !== 'finished' ? (
          <button type="button" className="sp-action" onClick={() => setAsking((v) => !v)} aria-expanded={asking}>
            <RotateCcw size={14} aria-hidden="true" />
            {t('plan.bar.restart')}
          </button>
        ) : null}
      </div>
      {asking ? (
        <div className="sp-confirm" role="group" aria-label={t('plan.bar.restart')}>
          <span>{t('plan.bar.restartQ')}</span>
          <button type="button" className="btn btn--ghost sp-confirm-yes" onClick={restart}>
            {t('plan.bar.restartYes')}
          </button>
          <button type="button" className="link-btn" onClick={() => setAsking(false)}>
            {t('common.cancel')}
          </button>
        </div>
      ) : null}
      {message ? (
        <p className={message.ok ? 'sp-msg' : 'sp-msg is-error'} role="status">
          {message.text}
        </p>
      ) : null}
      {editing ? (
        <PlanSetup
          course={course}
          plan={plan}
          onDone={() => {
            setEditing(false)
            setMessage({ ok: true, text: t('plan.bar.saved') })
          }}
          onClose={() => setEditing(false)}
        />
      ) : null}
    </div>
  )
}

/** Plans from the welcome answers for the started courses that have none (once per course and visit). */
const tried = new Set()
export function EnsurePlans({ courseIds }) {
  const { user, profile } = useAuth()
  const plans = useStudyPlans(user?.id)
  const busy = useRef(false)
  const key = courseIds.join(',')
  useEffect(() => {
    if (!user || !profile?.study_days || plans.status !== 'ready' || busy.current) return
    const missing = key.split(',').filter((id) => id && !plans.get(id) && !tried.has(`${user.id}:${id}`))
    if (!missing.length) return
    busy.current = true
    Promise.all(
      missing.map((id) => {
        tried.add(`${user.id}:${id}`)
        return plans.start(id).catch(() => null)
      })
    ).finally(() => {
      busy.current = false
    })
  }, [user, profile?.study_days, plans, key])
  return null
}
