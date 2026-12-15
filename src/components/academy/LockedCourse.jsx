/**
 * LOCKED — one calm screen in place of a lesson, exercise or final
 * assessment the student cannot open yet. It says which plan is needed and
 * has ONE button:
 *   · signed out            → Sign in (and back here afterwards)
 *   · their plan has room   → Unlock this course (unlock_course in the database)
 *   · no plan / plan full   → See plans, naming the cheapest plan that opens it
 *
 * The database is what actually keeps the content closed; this screen only
 * explains it and offers the way in.
 */

import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Lock } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useCatalog } from '../../context/CatalogContext'
import { useProgress } from '../../context/ProgressContext'
import { getPreviewLesson } from '../../lib/courseHelpers'
import { isNetworkError } from '../../lib/learning'
import { cheapestPlanFor } from '../../lib/lessonTools'
import { useT } from '../../i18n/index.jsx'

const UNLOCK_ERRORS = {
  no_active_plan: 'learn.locked.err.noPlan',
  course_limit_reached: 'learn.locked.err.full',
  course_not_found: 'learn.locked.err.missing',
}

// what: 'lesson' | 'exercise' | 'final' (anything else reads as "lesson")
const WHAT = ['lesson', 'exercise', 'final']

function LockedCourse({ course, what = 'lesson', onUnlocked }) {
  const { user } = useAuth()
  const { plans } = useCatalog()
  const { subscription, unlockedSlugs, canUnlock, unlockCourse } = useProgress()
  const { t, tr } = useT()
  const { pathname, search } = useLocation()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const kind = WHAT.includes(what) ? what : 'lesson'
  const { ok, reason } = canUnlock(course.slug)
  const preview = getPreviewLesson(course)
  const limit = subscription?.courseLimit
  const here = `${pathname}${search}`

  const unlock = async () => {
    setBusy(true)
    setError('')
    const { error: unlockError } = await unlockCourse(course.slug)
    setBusy(false)
    if (unlockError) {
      const code = Object.keys(UNLOCK_ERRORS).find((k) => String(unlockError.message).includes(k))
      setError(t(code ? UNLOCK_ERRORS[code] : isNetworkError(unlockError) ? 'learn.err.network' : 'learn.locked.err.generic'))
      return
    }
    onUnlocked?.()
  }

  /* ---------- signed out ---------- */
  if (!user) {
    return (
      <section className="locked">
        <span className="locked-ic" aria-hidden="true">
          <Lock size={20} />
        </span>
        <h2>{t('learn.locked.signInTitle')}</h2>
        <p>{t('learn.locked.signInText')}</p>
        <div className="locked-actions">
          <Link to={`/signin?next=${encodeURIComponent(here)}`} className="btn btn--solid">
            {t('learn.locked.signIn')}
            <span className="arw" aria-hidden="true">&rarr;</span>
          </Link>
        </div>
      </section>
    )
  }

  /* ---------- the plan has room: unlock ---------- */
  if (ok && subscription) {
    return (
      <section className="locked">
        <span className="locked-ic" aria-hidden="true">
          <Lock size={20} />
        </span>
        <h2>{t('learn.locked.unlockTitle')}</h2>
        <p>
          {tr('learn.locked.canOpen', { plan: <strong>{subscription.planName}</strong> })}{' '}
          {limit != null ? t('learn.locked.used', { count: limit, used: unlockedSlugs.length }) : null}
        </p>
        {limit != null ? <p className="locked-small">{t('learn.locked.noSwap')}</p> : null}
        {error ? (
          <p className="locked-error" role="alert">
            {error}
          </p>
        ) : null}
        <div className="locked-actions">
          <button type="button" onClick={unlock} disabled={busy} className="btn btn--solid">
            {busy ? t('learn.locked.busy') : t('learn.locked.unlock')}
          </button>
        </div>
      </section>
    )
  }

  /* ---------- no plan, or the plan is full: see plans ---------- */
  const needed = cheapestPlanFor(plans, reason === 'limit' ? unlockedSlugs.length : 0, subscription?.planId)
  return (
    <section className="locked">
      <span className="locked-ic" aria-hidden="true">
        <Lock size={20} />
      </span>
      <h2>{t(`learn.locked.title.${kind}`)}</h2>
      <p>
        {reason === 'limit' ? `${t('learn.locked.full', { plan: subscription?.planName })} ` : ''}
        {needed
          ? tr('learn.locked.needs', { plan: <strong>{needed.name}</strong> })
          : t('learn.locked.needsAny')}
      </p>
      <div className="locked-actions">
        <Link to="/packages" className="btn btn--solid">
          {t('learn.locked.seePlans')}
          <span className="arw" aria-hidden="true">&rarr;</span>
        </Link>
      </div>
      <p className="locked-small">
        {tr('learn.locked.payment', {
          // a student asks the team from Help (part 10); a visitor uses Contact
          contact: <Link to={user ? '/help?topic=plan#message' : '/contact'}>{t('learn.locked.contact')}</Link>,
        })}
        {preview && !pathname.endsWith(`/lessons/${preview.id}`) ? (
          <>
            {' '}
            <Link to={`/courses/${course.slug}/lessons/${preview.id}`}>{t('learn.locked.free')}</Link>
          </>
        ) : null}
      </p>
    </section>
  )
}

export default LockedCourse
