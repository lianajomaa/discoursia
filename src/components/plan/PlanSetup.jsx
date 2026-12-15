/**
 * PLAN SET-UP (part 11) — ONE friendly screen: which days, how many steps
 * each session, and the finish date that gives (worked out as the student
 * chooses). Shown when a student without welcome-quiz answers starts a
 * course, and whenever a plan is made or changed (course map, Account).
 *   mode 'start'  : "Save and start" + "Not now" (both go on to the lesson)
 *   mode 'change' : "Save my plan" + "Cancel"
 * The database checks and stores the plan (set_study_plan); a changed plan
 * counts from today and progress is never touched.
 */

import { useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useProgress } from '../../context/ProgressContext'
import { DEFAULT_DAYS, STEP_CHOICES, finishOn, planSteps, stepsDone, useStudyPlans } from '../../lib/studyPlan'
import { useT } from '../../i18n/index.jsx'

const WEEK = [0, 1, 2, 3, 4, 5, 6]

function PlanSetup({ course, plan = null, mode = 'change', onDone, onClose }) {
  const { user, profile } = useAuth()
  const progress = useProgress()
  const plans = useStudyPlans(user?.id)
  const { t, date } = useT()
  const [days, setDays] = useState(() => plan?.study_days?.map(Number) || DEFAULT_DAYS[profile?.study_days] || DEFAULT_DAYS[3])
  const [steps, setSteps] = useState(plan?.steps_per_session || 1)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const headingRef = useRef(null)
  const leave = mode === 'start' ? () => onDone(null) : onClose
  const leaveRef = useRef(leave)
  useEffect(() => {
    leaveRef.current = leave
  })

  useEffect(() => {
    headingRef.current?.focus()
    const onKey = (event) => {
      if (event.key === 'Escape') leaveRef.current()
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [])

  const total = planSteps(course)
  const remaining = Math.max(0, total - stepsDone(course, progress))
  const sessions = Math.ceil(remaining / steps)
  const finish = days.length ? finishOn({ days, steps, remaining }) : null

  const toggle = (day) => {
    setError('')
    setDays((list) => (list.includes(day) ? list.filter((d) => d !== day) : [...list, day].sort()))
  }

  async function save(event) {
    event.preventDefault()
    if (!days.length) {
      setError(t('plan.setup.noDays'))
      return
    }
    setBusy(true)
    setError('')
    try {
      const saved = await plans.save(course.id, days, steps)
      onDone(saved)
    } catch {
      setError(t('plan.setup.error'))
      setBusy(false)
    }
  }

  return (
    <div className="sp-overlay" role="dialog" aria-modal="true" aria-labelledby="sp-title">
      <form className="sp-card" onSubmit={save} noValidate>
        <button type="button" className="sp-x" onClick={leave} aria-label={t('common.close')}>
          <X size={18} />
        </button>
        <p className="pt-k">{t('plan.setup.k')}</p>
        <h2 id="sp-title" ref={headingRef} tabIndex={-1}>
          {plan ? t('plan.setup.titleChange') : t('plan.setup.title')}
        </h2>
        <p className="sp-course">{course.title}</p>
        <p className="sp-lead">{t('plan.setup.lead')}</p>

        <fieldset className="sp-field">
          <legend>{t('plan.setup.days')}</legend>
          <div className="sp-days">
            {WEEK.map((day) => (
              <button
                key={day}
                type="button"
                className={days.includes(day) ? 'sp-day is-on' : 'sp-day'}
                aria-pressed={days.includes(day)}
                onClick={() => toggle(day)}
              >
                {t(`plan.dayShort.${day}`)}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset className="sp-field">
          <legend>{t('plan.setup.steps')}</legend>
          <div className="sp-steps" role="radiogroup">
            {STEP_CHOICES.map((n) => (
              <label key={n} className={steps === n ? 'sp-step is-on' : 'sp-step'}>
                <input type="radio" name="sp-steps" value={n} checked={steps === n} onChange={() => setSteps(n)} />
                <span>{t('plan.setup.step', { count: n })}</span>
              </label>
            ))}
          </div>
          <p className="sp-hint">{t('plan.setup.stepsHint')}</p>
        </fieldset>

        <div className="sp-finish" aria-live="polite">
          <span>{t('plan.setup.finish')}</span>
          <strong>{finish ? date(finish, 'long') : '—'}</strong>
          <span className="sp-left">{t('plan.setup.left', { count: remaining, sessions })}</span>
        </div>
        {plan ? <p className="sp-hint">{t('plan.setup.changeNote')}</p> : null}

        {error ? (
          <p className="sp-error" role="alert">
            {error}
          </p>
        ) : null}

        <div className="sp-actions">
          <button type="submit" className="btn btn--solid" disabled={busy}>
            {busy ? t('plan.setup.saving') : mode === 'start' ? t('plan.setup.saveStart') : t('plan.setup.save')}
            {busy ? null : <span className="arw" aria-hidden="true">&rarr;</span>}
          </button>
          <button type="button" className="link-btn" onClick={leave} disabled={busy}>
            {mode === 'start' ? t('plan.setup.later') : t('plan.setup.cancel')}
          </button>
        </div>
      </form>
    </div>
  )
}

export default PlanSetup
