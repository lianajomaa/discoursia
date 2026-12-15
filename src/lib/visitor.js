/**
 * VISITOR (signed out) — the free lesson and the welcome quiz
 * ---------------------------------------------------------------------------
 * A visitor can open the free preview lesson of every published course
 * without an account (database update 009). What they do there stays in
 * THIS browser, under localStorage "discoursia.visitor":
 *
 *   { lessons:   { <lesson uuid>: completedAt },
 *     last:      { <course uuid>: <lesson uuid> },     the resume point
 *     checks:    { <quiz uuid>: { answers: { <question uuid>: { chosen, correct } },
 *                                 result: { score, total, percentage, passed, passing_score, answeredAt } } },
 *     exercises: { <exercise uuid>: { response, submittedAt } },
 *     notes:     { <lesson uuid>: { body, updatedAt } } }
 *
 * The welcome quiz answers live under "discoursia.visitor.welcome":
 *   { role: 'student' | 'professional', goal: 'research' | 'ai' | 'career',
 *     days: 2 | 3 | 5, course: <slug>, at }
 *
 * After sign-up and email confirmation, the first signed-in load moves all
 * of it into the account (importVisitorWork) and empties the store.
 * ---------------------------------------------------------------------------
 */

import { supabase } from './supabase'
import { getLessons, questionCount } from './courseHelpers'

export const VISITOR_KEY = 'discoursia.visitor'
export const WELCOME_KEY = 'discoursia.visitor.welcome'
const CHANGED = 'discoursia:visitor-changed'

const EMPTY_STORE = { lessons: {}, last: {}, checks: {}, exercises: {}, notes: {} }

function readJson(key) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

function writeJson(key, value) {
  try {
    if (value == null) localStorage.removeItem(key)
    else localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* storage full or blocked: the visitor simply keeps nothing */
  }
  window.dispatchEvent(new Event(CHANGED))
}

/* ---------------- the store ---------------- */

export function readVisitor() {
  const saved = readJson(VISITOR_KEY)
  if (!saved || typeof saved !== 'object') return { ...EMPTY_STORE }
  return {
    lessons: saved.lessons || {},
    last: saved.last || {},
    checks: saved.checks || {},
    exercises: saved.exercises || {},
    notes: saved.notes || {},
  }
}

/** Change the store: `change` receives a copy and returns the new store. */
export function updateVisitor(change) {
  const before = readVisitor()
  const next = change(before)
  // nothing changed: no write and no "changed" event (pages would draw again)
  if (JSON.stringify(next) !== JSON.stringify(before)) writeJson(VISITOR_KEY, next)
  return next
}

/** True when the visitor has done anything worth keeping. */
export function hasVisitorWork(store = readVisitor()) {
  return (
    Object.keys(store.lessons).length > 0 ||
    Object.keys(store.checks).length > 0 ||
    Object.keys(store.exercises).length > 0 ||
    Object.values(store.notes).some((n) => String(n?.body || '').trim())
  )
}

export function clearVisitor() {
  writeJson(VISITOR_KEY, null)
}

/** Calls `listener` when the visitor store or the welcome answers change (this tab or another). */
export function onVisitorChange(listener) {
  const onStorage = (event) => {
    if (event.key === VISITOR_KEY || event.key === WELCOME_KEY) listener()
  }
  window.addEventListener(CHANGED, listener)
  window.addEventListener('storage', onStorage)
  return () => {
    window.removeEventListener(CHANGED, listener)
    window.removeEventListener('storage', onStorage)
  }
}

/* ---------------- welcome quiz ---------------- */

export const GOALS = ['research', 'ai', 'career']
export const DAYS = [2, 3, 5]
export const ROLES = ['student', 'professional']

export function readWelcome() {
  const saved = readJson(WELCOME_KEY)
  if (!saved || typeof saved !== 'object') return null
  return {
    role: ROLES.includes(saved.role) ? saved.role : null,
    goal: GOALS.includes(saved.goal) ? saved.goal : null,
    days: DAYS.includes(saved.days) ? saved.days : null,
    course: typeof saved.course === 'string' ? saved.course : null,
    at: saved.at || null,
  }
}

export function saveWelcome(answers) {
  writeJson(WELCOME_KEY, { ...answers, at: new Date().toISOString() })
}

export function clearWelcome() {
  writeJson(WELCOME_KEY, null)
}

/**
 * The course the welcome quiz recommends. The goal decides when it points
 * at one course (research writing, AI); "career" follows the role:
 * university students -> academic research writing, professionals -> prompt
 * engineering. Falls back to the first published course for that audience,
 * then to any course, so there is always an answer.
 */
export function recommendCourse(courses, { role, goal } = {}) {
  const bySlug = (slug) => courses.find((c) => c.slug === slug) || null
  const pick =
    goal === 'research'
      ? 'academic-research-writing'
      : goal === 'ai'
        ? 'prompt-engineering'
        : role === 'professional'
          ? 'prompt-engineering'
          : 'academic-research-writing'
  const audience = role === 'professional' ? 'professionals' : 'students'
  return bySlug(pick) || courses.find((c) => c.audience === audience) || courses[0] || null
}

/**
 * Steps in a course: every lesson, every knowledge check, every exercise
 * and the final assessment (the same unit everywhere in the platform).
 */
export function courseSteps(course) {
  if (!course) return 0
  const lessons = getLessons(course)
  return (
    lessons.length +
    lessons.filter((l) => l.quiz).length +
    lessons.filter((l) => l.exercise).length +
    (course.finalAssessment ? 1 : 0)
  )
}

/**
 * The finish date at one step per study day, studying `daysPerWeek` days a
 * week, starting today. Study days are spread over the week.
 */
export function finishDate(steps, daysPerWeek, from = new Date()) {
  if (!steps || !daysPerWeek) return null
  const weeks = steps / daysPerWeek
  const days = Math.max(1, Math.ceil(weeks * 7))
  const end = new Date(from)
  end.setDate(end.getDate() + days)
  return end
}

/* ---------------- the store, shaped like the signed-in progress ---------------- */

/**
 * The visitor store in the shape ProgressContext keeps for an account, so
 * every page reads progress the same way signed in or not.
 */
export function visitorProgressData(store) {
  const lessons = new Map(Object.entries(store.lessons))
  const enrollments = new Map()
  for (const [courseId, lessonId] of Object.entries(store.last)) {
    enrollments.set(courseId, { enrolledAt: null, lastLessonId: lessonId, fullAccess: false, completedAt: null })
  }
  const attempts = new Map()
  for (const [quizId, check] of Object.entries(store.checks)) {
    if (check?.result) attempts.set(quizId, { ...check.result })
  }
  const submissions = new Map(Object.entries(store.exercises))
  return { enrollments, lessons, attempts, submissions, certificates: new Map(), subscription: null }
}

/* ---------------- one knowledge-check answer for a visitor ---------------- */

/**
 * Marks one answer of a free lesson's knowledge check with
 * check_preview_answer (which saves nothing) and keeps the FIRST choice per
 * question in the browser, like the signed-in check. When every question
 * has a first choice, the round's result is stored and returned.
 * Returns { data, error } with the same fields as check_knowledge_answer.
 */
export async function checkVisitorAnswer(quiz, questionId, chosenIndex) {
  if (!supabase) return { data: null, error: new Error('offline') }
  const { data, error } = await supabase.rpc('check_preview_answer', {
    p_question_id: questionId,
    p_chosen_index: chosenIndex,
  })
  if (error) return { data: null, error }

  const total = questionCount(quiz)
  let result = null
  let firstTry = false
  let countedCorrect = data.is_correct
  updateVisitor((store) => {
    const check = store.checks[quiz.dbId] || { answers: {}, result: null }
    const answers = { ...(check.round || {}) }
    if (!answers[questionId]) {
      answers[questionId] = { chosen: chosenIndex, correct: Boolean(data.is_correct) }
      firstTry = true
    }
    countedCorrect = answers[questionId].correct
    const given = Object.values(answers)
    let finished = { ...check, round: answers }
    if (total > 0 && given.length >= total) {
      const score = given.filter((a) => a.correct).length
      const percentage = Math.round((score * 100) / total)
      const passing = quiz.passingScore ?? 70
      result = { score, total, percentage, passing_score: passing, passed: percentage >= passing }
      const best = check.result
      const better =
        !best || (result.passed && !best.passed) || (result.passed === best.passed && result.percentage >= best.percentage)
      finished = {
        // the finished round's first choices: these move into the account later
        answers: better || !check.answers ? answers : check.answers,
        round: {},
        result: better ? { ...result, answeredAt: new Date().toISOString() } : best,
      }
    }
    return { ...store, checks: { ...store.checks, [quiz.dbId]: finished } }
  })

  return {
    data: {
      is_correct: data.is_correct,
      explanation: data.explanation,
      explanation_ar: data.explanation_ar,
      first_try: firstTry,
      counted_correct: countedCorrect,
      result,
    },
    error: null,
  }
}

/** The first choices already given in the round under way: question id -> { chosen_index }. */
export function visitorRoundAnswers(quizDbId) {
  const round = readVisitor().checks[quizDbId]?.round || {}
  return new Map(Object.entries(round).map(([id, a]) => [id, { question_id: id, chosen_index: a.chosen, is_correct: a.correct }]))
}

/* ---------------- moving it into the account ---------------- */

/**
 * Moves everything the visitor did into the signed-in account: finished
 * lessons, the knowledge-check answers (marked again by submit_quiz),
 * exercise answers, notes, the resume point, and the welcome quiz answers
 * (only when the profile has none yet). Each item leaves the browser once
 * it is saved, so a failed connection simply tries the rest next time.
 * Returns the number of items moved.
 */
export async function importVisitorWork({ userId, profile, courses }) {
  if (!supabase || !userId) return 0
  const store = readVisitor()
  const welcome = readWelcome()
  let moved = 0

  const lessonsById = new Map(courses.flatMap((c) => getLessons(c).map((l) => [l.dbId, { course: c, lesson: l }])))
  const known = (lessonId) => lessonsById.has(lessonId)

  // the course(s) they started: an enrolment with the resume point
  for (const [courseId, lessonId] of Object.entries(store.last)) {
    if (!courses.some((c) => c.id === courseId)) continue
    const { error } = await supabase
      .from('enrollments')
      .insert({ user_id: userId, course_id: courseId, last_lesson_id: known(lessonId) ? lessonId : null })
    if (!error || error.code === '23505') updateVisitor((s) => {
      const last = { ...s.last }
      delete last[courseId]
      return { ...s, last }
    })
  }

  for (const lessonId of Object.keys(store.lessons)) {
    const { error } = known(lessonId)
      ? await supabase.from('lesson_progress').insert({ user_id: userId, lesson_id: lessonId })
      : { error: null }
    if (!error || error.code === '23505') {
      moved += 1
      updateVisitor((s) => {
        const lessons = { ...s.lessons }
        delete lessons[lessonId]
        return { ...s, lessons }
      })
    }
  }

  for (const [quizId, check] of Object.entries(store.checks)) {
    const answers = Object.fromEntries(Object.entries(check?.answers || {}).map(([q, a]) => [q, a.chosen]))
    let done = true
    if (Object.keys(answers).length > 0) {
      const { error } = await supabase.rpc('submit_quiz', { p_quiz_id: quizId, p_answers: answers })
      // a check that no longer exists or is no longer free is let go
      done = !error || !/failed to fetch|network|load failed/i.test(String(error.message || ''))
      if (!error) moved += 1
    }
    if (done) {
      updateVisitor((s) => {
        const checks = { ...s.checks }
        delete checks[quizId]
        return { ...s, checks }
      })
    }
  }

  for (const [exerciseId, saved] of Object.entries(store.exercises)) {
    const response = String(saved?.response || '').trim().slice(0, 20000)
    let { error } = response
      ? await supabase.from('exercise_submissions').insert({ user_id: userId, exercise_id: exerciseId, response })
      : { error: null }
    // the account already has an answer for it: that one is kept
    if (error?.code === '23505') error = null
    if (!error || !/failed to fetch|network|load failed/i.test(String(error.message || ''))) {
      if (!error && response) moved += 1
      updateVisitor((s) => {
        const exercises = { ...s.exercises }
        delete exercises[exerciseId]
        return { ...s, exercises }
      })
    }
  }

  for (const [lessonId, note] of Object.entries(store.notes)) {
    const body = String(note?.body || '').slice(0, 20000)
    let error = null
    if (body.trim() && known(lessonId)) {
      ;({ error } = await supabase.from('lesson_notes').insert({ user_id: userId, lesson_id: lessonId, body }))
      // a note already in the account: add the visitor's note under it
      if (error?.code === '23505') {
        const { data: existing } = await supabase
          .from('lesson_notes')
          .select('body')
          .eq('user_id', userId)
          .eq('lesson_id', lessonId)
          .maybeSingle()
        const merged = existing?.body && !existing.body.includes(body) ? `${existing.body}\n\n${body}`.slice(0, 20000) : existing?.body || body
        ;({ error } = await supabase.from('lesson_notes').update({ body: merged }).eq('user_id', userId).eq('lesson_id', lessonId))
      }
      if (!error) moved += 1
    }
    if (!error || !/failed to fetch|network|load failed/i.test(String(error.message || ''))) {
      updateVisitor((s) => {
        const notes = { ...s.notes }
        delete notes[lessonId]
        return { ...s, notes }
      })
    }
  }

  // the study plan from the welcome quiz, unless the profile already has one
  if (welcome && profile && (welcome.goal || welcome.days)) {
    const change = {}
    if (welcome.goal && !profile.study_goal) change.study_goal = welcome.goal
    if (welcome.days && !profile.study_days) change.study_days = welcome.days
    if (Object.keys(change).length) {
      const { error } = await supabase.from('profiles').update(change).eq('id', userId)
      if (!error) moved += 1
    }
  }
  if (welcome) clearWelcome()

  if (!hasVisitorWork()) clearVisitor()
  return moved
}
