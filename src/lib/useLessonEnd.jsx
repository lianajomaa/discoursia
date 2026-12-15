/**
 * THE END OF A LESSON (part 9) — one rule for the lesson page and the
 * exercise page, so finishing a lesson always leads somewhere:
 *   a visitor's free lesson  -> "Save your progress"
 *   the course is finished   -> the course celebration (certificate, next course)
 *   the module is finished   -> the module-complete screen
 *   otherwise                -> the lesson-complete screen with the next lesson
 * Reviewing a lesson already done goes straight on, with no screen between.
 * Returns { label, finish, screens }: the button's words, what it does, and
 * the screen to render (or null).
 */

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useProgress } from '../context/ProgressContext'
import Celebration from '../components/learn/Celebration'
import SaveProgress from '../components/learn/SaveProgress'
import { leavesFreeLesson, lessonEnding } from './lessonTools'
import { useT } from '../i18n/index.jsx'

export function useLessonEnd(course, lesson) {
  const navigate = useNavigate()
  const { user } = useAuth()
  const progress = useProgress()
  const { t } = useT()
  const [ending, setEnding] = useState(null) // { kind, next, module }
  const [saving, setSaving] = useState(false)

  if (!course || !lesson) return { label: '', finish: () => {}, screens: null }
  const visitor = !user
  const end = lessonEnding(course, lesson.id, progress)
  const visitorEnd = visitor && leavesFreeLesson(end.after)
  const label = visitorEnd ? t('visitor.save.next') : t('flow.finish')

  const finish = async () => {
    const wasDone = progress.isLessonComplete(course.slug, lesson.id)
    if (visitorEnd) {
      progress.completeLesson(course.slug, lesson.id)
      setSaving(true)
      return
    }
    // counted before the end screen opens, so its streak includes today
    if (!wasDone) await progress.completeLesson(course.slug, lesson.id)
    const after = end.after
    if (after.kind === 'certificate' && after.earned) {
      navigate(after.to)
      return
    }
    if (end.screen === 'course') {
      setEnding({ kind: 'course' })
      return
    }
    if (wasDone) {
      navigate(after.to)
      return
    }
    setEnding({ kind: end.screen, next: after, module: end.module })
  }

  const close = () => setEnding(null)
  const screens = (
    <>
      {ending?.kind === 'course' ? <Celebration course={course} onClose={close} /> : null}
      {ending && ending.kind !== 'course' ? (
        <Celebration course={course} kind={ending.kind} lesson={lesson} module={ending.module} next={ending.next} onClose={close} />
      ) : null}
      {saving ? <SaveProgress course={course} onClose={() => setSaving(false)} /> : null}
    </>
  )
  return { label, finish, screens }
}
