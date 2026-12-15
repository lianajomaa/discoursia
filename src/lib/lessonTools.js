/**
 * LESSON TOOLS — notes, lesson views and knowledge-check rounds.
 * The database decides who may do what (update 003): a note is readable
 * only by the student who wrote it, views are written only through
 * record_lesson_view(), and first choices only by check_knowledge_answer().
 */

import { useCallback, useEffect, useRef, useState } from 'react'
import { supabase } from './supabase'
import { getLessons, questionCount } from './courseHelpers'
import { currentLang, formatDate, translate } from '../i18n/core'
import { readVisitor, updateVisitor } from './visitor'

/** Counts a lesson open (at most once per 10 minutes, decided by the database). */
export async function recordLessonView(lessonDbId, signedIn = true) {
  // visitors are not counted (the database would refuse them anyway)
  if (!supabase || !lessonDbId || !signedIn) return
  // A failed count must never get in the way of the lesson.
  await supabase.rpc('record_lesson_view', { p_lesson_id: lessonDbId }).then(
    () => {},
    () => {}
  )
}

/** The first choices already given in the round being taken now: question id -> chosen index. */
export async function loadRoundAnswers(quizDbId) {
  const { data, error } = await supabase
    .from('knowledge_answers')
    .select('question_id, chosen_index, is_correct')
    .eq('quiz_id', quizDbId)
  if (error) throw error
  return new Map((data || []).map((row) => [row.question_id, row]))
}

/* ---------------------------------------------------------------------------
 * THE WAY FORWARD
 * One rule for every "Next: …" button, so the lesson page, the exercise page,
 * the knowledge check and the final assessment always agree on where the
 * student goes next. `progress` is what useProgress() returns.
 * A step is { kind, to, title? } with kind:
 *   'check' (the Knowledge check tab) · 'exercise' · 'lesson' · 'final'
 *   · 'certificate' · 'done' (finished, the course offers no certificate)
 * ------------------------------------------------------------------------- */

/** Where a student goes once a lesson (with its check and exercise) is behind them. */
export function stepAfterLesson(course, lessonId, progress) {
  const base = `/courses/${course.slug}`
  const lessons = getLessons(course)
  const index = lessons.findIndex((l) => l.id === lessonId)
  const next = index >= 0 ? lessons[index + 1] : null
  if (next) return { kind: 'lesson', title: next.title, to: `${base}/lessons/${next.id}` }
  // the last lesson: go back to any lesson still open
  const open = lessons.find((l) => l.id !== lessonId && !progress.isLessonComplete(course.slug, l.id))
  if (open) return { kind: 'lesson', title: open.title, to: `${base}/lessons/${open.id}` }
  const final = course.finalAssessment && questionCount(course.finalAssessment) > 0
  if (final && !progress.getAssessment(course.slug)?.passed) return { kind: 'final', to: `${base}/assessment` }
  if (course.hasCertificate) {
    return { kind: 'certificate', to: `/certificate/${course.slug}`, earned: Boolean(progress.getCertificate(course.slug)) }
  }
  return { kind: 'done', to: '/dashboard' }
}

/**
 * What a lesson HAS, from the catalogue. A part counts as soon as it exists
 * (a quiz row for the lesson, an exercise row, a resource row), even before
 * its content is written; `…Ready` says whether there is content yet, so a
 * page shows "Coming soon" instead of hiding the part.
 */
export function lessonParts(lesson) {
  return {
    check: Boolean(lesson?.quiz),
    checkReady: Boolean(lesson?.quiz && questionCount(lesson.quiz) > 0),
    exercise: Boolean(lesson?.exercise),
    resource: Boolean(lesson?.resource),
    resourceReady: Boolean(lesson?.resource?.file),
  }
}

/** The course has a final assessment (listed) and it has questions (ready). */
export function finalParts(course) {
  return {
    listed: Boolean(course?.finalAssessment),
    ready: Boolean(course?.finalAssessment && questionCount(course.finalAssessment) > 0),
  }
}

/** An exercise brief that loaded with neither situation nor task: still being written. */
export function exerciseIsEmpty(brief) {
  return (
    brief?.status === 'ready' && !String(brief.data?.scenario || '').trim() && !String(brief.data?.task || '').trim()
  )
}

/**
 * The next step from inside a lesson: its knowledge check (until it has
 * been taken once), then its exercise (until it is submitted), then on.
 * A check or exercise still being written ("Coming soon") is passed by,
 * so the button never leads into an empty page.
 * skipCheck: the student is in the knowledge check already.
 * exerciseEmpty: the exercise brief loaded and is still empty.
 */
export function lessonForward(course, lesson, progress, { skipCheck = false, exerciseEmpty = false } = {}) {
  if (!skipCheck && lesson.quiz && questionCount(lesson.quiz) > 0 && !progress.getQuizScore(course.slug, lesson.quiz.id)) {
    return { kind: 'check' }
  }
  if (lesson.exercise && !exerciseEmpty && !progress.getExercise(course.slug, lesson.exercise.id)) {
    return { kind: 'exercise', to: `/courses/${course.slug}/lessons/${lesson.id}/exercise` }
  }
  return stepAfterLesson(course, lesson.id, progress)
}

/* ---------------------------------------------------------------------------
 * THE GUIDED LESSON (part 9)
 * A lesson is a sequence of steps named like the home page strip:
 *   watch (video and/or written lesson) · practice (exercise or worksheet)
 *   · check (knowledge check) · apply (key takeaways)
 * A step the lesson does not have is skipped. The step a student is on is
 * kept in enrollments.last_step, so Continue reopens it on any device.
 * ------------------------------------------------------------------------- */

export const LESSON_STEPS = ['watch', 'practice', 'check', 'apply']

/** The steps this lesson has, in order (Watch always). */
export function lessonSteps(lesson) {
  const parts = lessonParts(lesson)
  const steps = ['watch']
  if (parts.exercise || parts.resource) steps.push('practice')
  if (parts.check) steps.push('check')
  if (lesson?.takeaways?.length) steps.push('apply')
  return steps
}

/**
 * The step to open for an asked step: itself when the lesson has it, else
 * the nearest step before it (a saved "apply" in a lesson whose takeaways
 * were removed opens its last step), else Watch.
 */
export function nearestStep(steps, asked) {
  if (steps.includes(asked)) return asked
  const at = LESSON_STEPS.indexOf(asked)
  if (at < 0) return 'watch'
  return [...steps].reverse().find((step) => LESSON_STEPS.indexOf(step) <= at) || 'watch'
}

/**
 * Old lesson links used tabs (?tab=overview|check|exercise|resources|notes).
 * Each maps to a step; notes and files now open in the side panel.
 */
export function stepFromTab(tab) {
  return (
    {
      overview: { step: 'watch', panel: null },
      check: { step: 'check', panel: null },
      exercise: { step: 'practice', panel: null },
      resources: { step: null, panel: 'files' },
      notes: { step: null, panel: 'notes' },
    }[tab] || { step: null, panel: null }
  )
}

/** The address of a lesson, opened on a given step (Watch needs no parameter). */
export function lessonUrl(course, lesson, step = null) {
  const base = `/courses/${course.slug}/lessons/${lesson.id}`
  return step && step !== 'watch' && LESSON_STEPS.includes(step) ? `${base}?step=${step}` : base
}

/** A saved step, if this lesson can open on it (Apply depends on loaded takeaways, so it is allowed). */
export function resumeStepFor(lesson, step) {
  return step && lessonSteps(lesson).concat('apply').includes(step) ? step : null
}

/**
 * Where "Continue" goes in a course: the lesson left and its exact step
 * while it is not finished, else the next open lesson, else the final
 * assessment or the certificate. { kind, to, lesson?, step? } or null.
 */
export function resumeTarget(course, progress) {
  const lessons = getLessons(course)
  const p = progress.getCourseProgress(course)
  const done = (l) => progress.isLessonComplete(course.slug, l.id)
  const last = p.resumeLesson
  if (last && !done(last)) {
    const step = resumeStepFor(last, p.resumeStep)
    return { kind: 'lesson', lesson: last, step, to: lessonUrl(course, last, step) }
  }
  const lastIndex = last ? lessons.findIndex((l) => l.id === last.id) : -1
  const open = lessons.slice(lastIndex + 1).find((l) => !done(l)) || lessons.find((l) => !done(l))
  if (open) return { kind: 'lesson', lesson: open, step: null, to: lessonUrl(course, open) }
  const final = course.finalAssessment && questionCount(course.finalAssessment) > 0
  if (final && !progress.getAssessment(course.slug)?.passed) return { kind: 'final', to: `/courses/${course.slug}/assessment` }
  if (course.hasCertificate) return { kind: 'certificate', to: `/certificate/${course.slug}` }
  return null
}

/**
 * What finishing a lesson leads to, counting this lesson as done:
 * { screen: 'lesson' | 'module' | 'course', after, module }.
 * 'module' when this lesson completes its module; 'course' at the end.
 */
export function lessonEnding(course, lessonId, progress) {
  const after = stepAfterLesson(course, lessonId, progress)
  const module = course.modules.find((m) => m.lessons.some((l) => l.id === lessonId)) || null
  const moduleDone = Boolean(
    module && module.lessons.every((l) => l.id === lessonId || progress.isLessonComplete(course.slug, l.id))
  )
  const screen = after.kind === 'certificate' || after.kind === 'done' ? 'course' : moduleDone ? 'module' : 'lesson'
  return { screen, after, module }
}

/**
 * A course to suggest next: one the student has not started, matching
 * their goal and track when possible. null when every course is started.
 */
export function suggestCourse(courses, progress, profile, exceptSlug = null) {
  const open = (courses || []).filter(
    (c) =>
      c.slug !== exceptSlug &&
      !progress.isEnrolled(c.slug) &&
      !progress.getCertificate(c.slug) &&
      progress.getCourseProgress(c).completed === 0
  )
  if (!open.length) return null
  const role = profile?.track === 'professional' ? 'professional' : 'student'
  const goal = profile?.study_goal || null
  const pick = goal === 'research' ? 'academic-research-writing' : goal === 'ai' ? 'prompt-engineering' : null
  const audience = role === 'professional' ? 'professionals' : 'students'
  return (
    (pick && open.find((c) => c.slug === pick)) || open.find((c) => c.audience === audience) || open[0]
  )
}

/**
 * True when a step leaves the lesson for another lesson or the end of the
 * course. For a visitor (part 8) that is the end of the free lesson, where
 * "Save your progress" takes the place of the next step.
 */
export function leavesFreeLesson(step) {
  return ['lesson', 'final', 'certificate', 'done'].includes(step?.kind)
}

/** "Next: Knowledge check", "Next: Formulating Research Questions", "Finish the course". */
export function stepLabel(step, t) {
  if (step.kind === 'done') return t('learn.go.done')
  const name = step.kind === 'lesson' ? step.title : t(`learn.go.${step.kind}`)
  return t('learn.go.next', { step: name })
}

/**
 * The cheapest paid plan that would open one more course for this student.
 * Plans differ by how many courses they open (courseLimit; null = every
 * course). used: courses already unlocked on the current plan.
 */
export function cheapestPlanFor(plans, used = 0, currentPlanId = null) {
  return (
    [...(plans || [])]
      .filter((p) => p.price > 0 && p.id !== currentPlanId && (p.courseLimit == null || p.courseLimit > used))
      .sort((a, b) => a.price - b.price)[0] || null
  )
}

const SAVE_DELAY = 900

/**
 * The student's note for one lesson, saved automatically a moment after
 * typing stops. status: 'loading' | 'idle' | 'saving' | 'saved' | 'error'
 * (a save failed: retry saves again) | 'loadError' (the note did not load:
 * retry loads again, so an empty box never overwrites a saved note).
 */
export function useLessonNote(userId, lessonDbId) {
  const key = userId && lessonDbId ? `${userId}:${lessonDbId}` : null
  const [state, setState] = useState({ key: null, body: '', status: 'loading' })
  const exists = useRef(false)
  const pending = useRef(null) // { key, body } waiting to be saved
  const timer = useRef(null)
  const [attempt, setAttempt] = useState(0)

  // load
  useEffect(() => {
    if (!key) return undefined
    let active = true
    supabase
      .from('lesson_notes')
      .select('body')
      .eq('user_id', userId)
      .eq('lesson_id', lessonDbId)
      .maybeSingle()
      .then(({ data, error }) => {
        if (!active) return
        exists.current = Boolean(data)
        setState({ key, body: data?.body || '', status: error ? 'loadError' : 'idle' })
      })
    return () => {
      active = false
    }
  }, [key, userId, lessonDbId, attempt])

  const write = useCallback(
    async (body) => {
      const query = exists.current
        ? supabase.from('lesson_notes').update({ body }).eq('user_id', userId).eq('lesson_id', lessonDbId)
        : supabase.from('lesson_notes').insert({ user_id: userId, lesson_id: lessonDbId, body })
      let { error } = await query
      if (error?.code === '23505') {
        // saved from another tab a moment ago: update that one instead
        ;({ error } = await supabase.from('lesson_notes').update({ body }).eq('user_id', userId).eq('lesson_id', lessonDbId))
      }
      if (!error) exists.current = true
      return error
    },
    [userId, lessonDbId]
  )

  const flush = useCallback(async () => {
    window.clearTimeout(timer.current)
    const job = pending.current
    if (!job || job.key !== key) return
    pending.current = null
    setState((s) => (s.key === job.key ? { ...s, status: 'saving' } : s))
    const error = await write(job.body)
    setState((s) => (s.key === job.key && !pending.current ? { ...s, status: error ? 'error' : 'saved' } : s))
  }, [key, write])

  const change = useCallback(
    (body) => {
      pending.current = { key, body }
      setState((s) => ({ ...s, body, status: 'idle' }))
      window.clearTimeout(timer.current)
      timer.current = window.setTimeout(flush, SAVE_DELAY)
    },
    [key, flush]
  )

  // leaving the lesson (or the page) saves what is waiting
  useEffect(() => {
    const save = () => {
      if (pending.current) flush()
    }
    window.addEventListener('beforeunload', save)
    return () => {
      window.removeEventListener('beforeunload', save)
      save()
    }
  }, [flush])

  if (!key || state.key !== key) return { body: '', status: 'loading', change, retry: flush }
  return {
    body: state.body,
    status: state.status,
    change,
    retry: () => {
      if (state.status === 'loadError') {
        setState((s) => ({ ...s, key: null }))
        setAttempt((n) => n + 1)
        return
      }
      pending.current = { key, body: state.body }
      flush()
    },
  }
}

/**
 * A visitor's note for one lesson (the free lesson), kept in this browser
 * and saved at every keystroke. Same shape as useLessonNote.
 */
export function useVisitorNote(lessonDbId) {
  const [state, setState] = useState(() => ({
    key: lessonDbId,
    body: readVisitor().notes[lessonDbId]?.body || '',
    status: 'idle',
  }))
  const current =
    state.key === lessonDbId ? state : { key: lessonDbId, body: readVisitor().notes[lessonDbId]?.body || '', status: 'idle' }
  const change = useCallback(
    (body) => {
      updateVisitor((s) => ({ ...s, notes: { ...s.notes, [lessonDbId]: { body, updatedAt: new Date().toISOString() } } }))
      setState({ key: lessonDbId, body, status: 'saved' })
    },
    [lessonDbId]
  )
  return { body: current.body, status: current.status, change, retry: () => {} }
}

/**
 * Downloads every note the student wrote in a course as a text file.
 * Without a userId (a visitor) the notes come from this browser.
 * Returns the number of notes included (0 = nothing downloaded).
 */
export async function downloadCourseNotes(course, userId) {
  const lessons = getLessons(course)
  const ids = lessons.map((l) => l.dbId)
  let rows
  if (userId) {
    const { data, error } = await supabase
      .from('lesson_notes')
      .select('lesson_id, body, updated_at')
      .eq('user_id', userId)
      .in('lesson_id', ids)
    if (error) throw error
    rows = data || []
  } else {
    const notes = readVisitor().notes
    rows = ids.filter((id) => notes[id]).map((id) => ({ lesson_id: id, body: String(notes[id].body || '') }))
  }
  const byLesson = new Map(rows.filter((n) => n.body.trim()).map((n) => [n.lesson_id, n]))
  if (byLesson.size === 0) return 0

  // headings and the date follow the language on screen
  const lang = currentLang()
  const lines = [
    translate(lang, 'learn.file.title', { course: course.title }),
    translate(lang, 'learn.file.downloaded', { date: formatDate(new Date(), 'long', lang) }),
    '',
  ]
  lessons.forEach((lesson, index) => {
    const note = byLesson.get(lesson.dbId)
    if (!note) return
    const moduleNumber = course.modules.findIndex((m) => m.id === lesson.moduleId) + 1
    lines.push(
      '',
      translate(lang, 'learn.file.lesson', { module: moduleNumber, lesson: index + 1, title: lesson.title }),
      '-'.repeat(60),
      note.body.trim(),
      ''
    )
  })

  const blob = new Blob([lines.join('\r\n')], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `${course.slug}-notes.txt`
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  return byLesson.size
}
