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
    <section className="max-w-2xl rounded-xl border border-navy/20 bg-baby/40 p-6 md:p-8">
      <Lock size={22} className="text-navy" aria-hidden="true" />
      <h2 className="mt-3 font-serif text-2xl font-medium text-navy">
        This {what} is part of a paid plan
      </h2>

      {ok && subscription ? (
        <>
          <p className="mt-2 text-sm leading-relaxed text-navy/80">
            Your <strong className="font-medium text-navy">{subscription.planName}</strong> plan can
            open <strong className="font-medium text-navy">{course.title}</strong>.
            {limit != null
              ? ` You have used ${unlockedSlugs.length} of ${limit} course${limit === 1 ? '' : 's'}.`
              : ' It includes every course.'}
          </p>
          {limit != null ? (
            <p className="mt-2 text-[13px] text-navy/65">
              Once unlocked, a course stays part of your plan. This cannot be swapped later.
            </p>
          ) : null}
          {error ? (
            <p className="mt-4 text-[13px] text-navy" role="alert">
              {error}
            </p>
          ) : null}
          <button
            onClick={unlock}
            disabled={busy}
            className="mt-5 rounded-md bg-navy px-5 py-2.5 text-sm font-medium text-white transition hover:bg-navy/90 disabled:opacity-50"
          >
            {busy ? 'Unlocking…' : 'Unlock this course'}
          </button>
        </>
      ) : (
        <>
          <p className="mt-2 text-sm leading-relaxed text-navy/80">
            {reason === 'limit'
              ? `Your ${subscription?.planName} plan's ${limit} course${limit === 1 ? ' is' : 's are'} already in use. A larger package opens this one too.`
              : 'Choose a package to open every lesson, quiz, exercise and the certificate in this course.'}
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-4">
            <Link
              to="/packages"
              className="rounded-md bg-navy px-5 py-2.5 text-sm font-medium text-white transition hover:bg-navy/90"
            >
              See packages
            </Link>
            {preview ? (
              <Link
                to={`/courses/${course.slug}/lessons/${preview.id}`}
                className="text-[13px] text-navy/75 hover:underline"
              >
                Try the free lesson: {preview.title}
              </Link>
            ) : null}
          </div>
          <p className="mt-5 text-[12px] leading-relaxed text-navy/60">
            Online payment is coming soon. Until then, <Link to="/contact" className="underline">contact us</Link>{' '}
            and we will open your package for you.
          </p>
        </>
      )}
    </section>
  )
}

export default LockedCourse
