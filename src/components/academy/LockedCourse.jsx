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

const UNLOCK_ERRORS = {
  no_active_plan: 'Your plan is no longer active.',
  course_limit_reached: 'Your plan has no courses left to unlock.',
  course_not_found: 'This course is not available.',
}

function LockedCourse({ course, what = 'lesson', onUnlocked }) {
  const { subscription, unlockedSlugs, canUnlock, unlockCourse } = useProgress()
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
      const code = Object.keys(UNLOCK_ERRORS).find((k) => String(unlockError.message).includes(k))
      setError(code ? UNLOCK_ERRORS[code] : 'The course could not be unlocked. Please try again.')
      return
    }
    onUnlocked?.()
  }

  return (
    <section className="locked">
      <span className="locked-ic" aria-hidden="true">
        <Lock size={20} />
      </span>
      <h2>This {what} is part of a paid plan</h2>

      {ok && subscription ? (
        <>
          <p>
            Your <strong>{subscription.planName}</strong> plan can open <strong>{course.title}</strong>.
            {limit != null
              ? ` You have used ${unlockedSlugs.length} of ${limit} course${limit === 1 ? '' : 's'}.`
              : ' It includes every course.'}
          </p>
          {limit != null ? (
            <p className="locked-small">Once unlocked, a course stays part of your plan. It cannot be swapped later.</p>
          ) : null}
          {error ? (
            <p className="locked-error" role="alert">
              {error}
            </p>
          ) : null}
          <div className="locked-actions">
            <button type="button" onClick={unlock} disabled={busy} className="btn btn--solid">
              {busy ? 'Unlocking…' : 'Unlock this course'}
            </button>
          </div>
        </>
      ) : (
        <>
          <p>
            {reason === 'limit'
              ? `Your ${subscription?.planName} plan's ${limit} course${limit === 1 ? ' is' : 's are'} already in use. A larger package opens this one too.`
              : 'Choose a package to open every lesson, check, exercise and the certificate in this course.'}
          </p>
          <div className="locked-actions">
            <Link to="/packages" className="btn btn--solid">
              See packages<span className="arw">&rarr;</span>
            </Link>
            {preview ? (
              <Link to={`/courses/${course.slug}/lessons/${preview.id}`} className="btn btn--ghost">
                Try the free lesson
              </Link>
            ) : null}
          </div>
          <p className="locked-small">
            Online payment is coming soon. Until then, <Link to="/contact">contact us</Link> and we will open your
            package for you.
          </p>
        </>
      )}
    </section>
  )
}

export default LockedCourse
