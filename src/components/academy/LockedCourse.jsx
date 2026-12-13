/**
 * LOCKED — shown in place of a lesson, quiz, exercise or assessment the
 * learner cannot open yet. Three cases:
 *   · their plan has room   → "Unlock this course" (unlock_course in the database)
 *   · their plan is full    → explain, link to packages
 *   · no plan               → link to packages, and to the free preview lesson
 *
 * The database is what actually keeps the content closed; this screen only
 * explains it and offers the way in.
 */

import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Lock } from 'lucide-react'
import { useProgress } from '../../context/ProgressContext'
import { getPreviewLesson } from '../../lib/courseHelpers'
import { useT } from '../../i18n/index.jsx'

const UNLOCK_ERRORS = ['no_active_plan', 'course_limit_reached', 'course_not_found']

// what: 'lesson' | 'quiz' | 'exercise' | 'final assessment' (anything else reads as "lesson")
const WHAT = { lesson: 'lesson', quiz: 'quiz', exercise: 'exercise', 'final assessment': 'assessment' }

function LockedCourse({ course, what = 'lesson', onUnlocked }) {
  const { subscription, unlockedSlugs, canUnlock, unlockCourse } = useProgress()
  const { t, tr } = useT()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const { ok, reason } = canUnlock(course.slug)
  const preview = getPreviewLesson(course)
  const limit = subscription?.courseLimit

  const unlock = async () => {
    setBusy(true)
    setError('')
    const { error: unlockError } = await unlockCourse(course.slug)
    setBusy(false)
    if (unlockError) {
      const code = UNLOCK_ERRORS.find((k) => String(unlockError.message).includes(k))
      setError(code ? t(`portal.locked.err.${code}`) : t('portal.locked.err.generic'))
      return
    }
    onUnlocked?.()
  }

  return (
    <section className="locked">
      <span className="locked-ic" aria-hidden="true">
        <Lock size={20} />
      </span>
      <h2>{t(`portal.locked.title.${WHAT[what] || 'lesson'}`)}</h2>

      {ok && subscription ? (
        <>
          <p>
            {tr('portal.locked.canOpen', {
              plan: <strong>{subscription.planName}</strong>,
              course: <strong>{course.title}</strong>,
            })}{' '}
            {limit != null
              ? t('portal.locked.used', { count: limit, used: unlockedSlugs.length })
              : t('portal.locked.every')}
          </p>
          {limit != null ? (
            <p className="locked-small">{t('portal.locked.noSwap')}</p>
          ) : null}
          {error ? (
            <p className="locked-error" role="alert">
              {error}
            </p>
          ) : null}
          <div className="locked-actions">
            <button type="button" onClick={unlock} disabled={busy} className="btn btn--solid">
              {busy ? t('portal.locked.busy') : t('portal.locked.unlock')}
            </button>
          </div>
        </>
      ) : (
        <>
          <p>
            {reason === 'limit'
              ? t('portal.locked.full', { count: limit, plan: subscription?.planName })
              : t('portal.locked.choose')}
          </p>
          <div className="locked-actions">
            <Link to="/packages" className="btn btn--solid">
              {t('portal.seePackages')}<span className="arw">&rarr;</span>
            </Link>
            {preview ? (
              <Link to={`/courses/${course.slug}/lessons/${preview.id}`} className="btn btn--ghost">
                {t('portal.locked.free')}
              </Link>
            ) : null}
          </div>
          <p className="locked-small">
            {tr('portal.locked.payment', { contact: <Link to="/contact">{t('portal.locked.contact')}</Link> })}
          </p>
        </>
      )}
    </section>
  )
}

export default LockedCourse
