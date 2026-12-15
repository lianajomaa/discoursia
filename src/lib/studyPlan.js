/**
 * STUDY PLANS (part 11)
 * One plan per student and course: study days (0 = Sunday ... 6 = Saturday),
 * steps per session, and the day it starts. Where a plan stands (on track,
 * ahead, behind, today's goal, finish date) is worked out in the database
 * by my_study_plans(); this file only reads it and asks the database to
 * change the student's own plan (set_study_plan, start_study_plan,
 * restart_study_plan). The rules are at the top of
 * supabase/updates/012-study-plan.sql.
 *
 * Until update 012 is run the functions do not exist: the plan features
 * then stay out of sight (status 'missing') and every page still works.
 */

import { useCallback, useEffect, useSyncExternalStore } from 'react'
import { supabase } from './supabase'
import { getLessons, questionCount } from './courseHelpers'

/* ---------------- the welcome answers as week days ---------------- */

/** 2 = Sunday, Wednesday; 3 = Sunday, Tuesday, Thursday; 5 = Sunday to Thursday (the Gulf work week). */
export const DEFAULT_DAYS = { 2: [0, 3], 3: [0, 2, 4], 5: [0, 1, 2, 3, 4] }
export const STEP_CHOICES = [1, 2, 3]

/** Today in Kuwait as "YYYY-MM-DD" (the platform's day). */
export function kuwaitToday(now = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kuwait', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now)
}

/** "YYYY-MM-DD" + n days, and its weekday (0 = Sunday), without time zone surprises. */
export function addDays(iso, n) {
  const d = new Date(`${iso}T12:00:00Z`)
  d.setUTCDate(d.getUTCDate() + n)
  return d.toISOString().slice(0, 10)
}
export const weekday = (iso) => new Date(`${iso}T12:00:00Z`).getUTCDay()

/* ---------------- steps (the same count as the database) ---------------- */

/** Steps in a course: lessons, knowledge checks with questions, exercises, the final assessment with questions. */
export function planSteps(course) {
  if (!course) return 0
  const lessons = getLessons(course)
  return (
    lessons.length +
    lessons.filter((l) => l.quiz && questionCount(l.quiz) > 0).length +
    lessons.filter((l) => l.exercise).length +
    (course.finalAssessment && questionCount(course.finalAssessment) > 0 ? 1 : 0)
  )
}

/** Steps of a course the student has done, from their progress (for the finish date before saving). */
export function stepsDone(course, progress) {
  if (!course || !progress) return 0
  const lessons = getLessons(course)
  let n = 0
  for (const lesson of lessons) {
    if (progress.isLessonComplete(course.slug, lesson.id)) n += 1
    if (lesson.quiz && progress.getQuizScore(course.slug, lesson.quiz.id)?.passed) n += 1
    if (lesson.exercise && progress.getExercise(course.slug, lesson.exercise.id)) n += 1
  }
  if (course.finalAssessment && progress.getAssessment(course.slug)?.passed) n += 1
  return n
}

/** The finish date of a plan starting `from`: the study day of the last session needed. */
export function finishOn({ days, steps, remaining, from = kuwaitToday() }) {
  if (!days?.length || !steps) return null
  const sessions = Math.ceil(Math.max(0, remaining) / steps)
  if (sessions === 0) return from
  let count = 0
  let day = addDays(from, -1)
  for (let guard = 0; guard < 4000; guard++) {
    day = addDays(day, 1)
    if (days.includes(weekday(day)) && ++count === sessions) return day
  }
  return null
}

/* ---------------- one shared store for the signed-in student ---------------- */

let state = { uid: null, status: 'idle', plans: new Map() }
const listeners = new Set()
let loading = null

function set(next) {
  state = { ...state, ...next }
  listeners.forEach((fn) => fn())
}
const subscribe = (fn) => {
  listeners.add(fn)
  return () => listeners.delete(fn)
}
const snapshot = () => state

const missingFunction = (error) => /function|does not exist|schema cache|PGRST202|42883/i.test(`${error?.code || ''} ${error?.message || ''}`)

function load(uid) {
  if (!supabase || !uid) return null
  if (loading && state.uid === uid) return loading
  if (state.uid !== uid) set({ uid, status: 'loading', plans: new Map() })
  loading = supabase.rpc('my_study_plans').then(({ data, error }) => {
    loading = null
    if (state.uid !== uid) return
    if (error) {
      set({ status: missingFunction(error) ? 'missing' : 'error' })
      return
    }
    set({ status: 'ready', plans: new Map((data || []).filter(Boolean).map((p) => [p.course_id, p])) })
  })
  return loading
}

function keep(uid, plan) {
  if (!plan || state.uid !== uid) return plan
  const plans = new Map(state.plans)
  plans.set(plan.course_id, plan)
  set({ plans, status: 'ready' })
  return plan
}

async function call(uid, fn, args) {
  const { data, error } = await supabase.rpc(fn, args)
  if (error) throw error
  return keep(uid, data || null)
}

/**
 * The student's plans: { status, plans (Map by course id), get(courseId),
 * reload, save(courseId, days, steps), start(courseId), restart(courseId) }.
 * status: 'idle' (signed out) | 'loading' | 'ready' | 'error' | 'missing'.
 */
export function useStudyPlans(userId) {
  const current = useSyncExternalStore(subscribe, snapshot, snapshot)
  useEffect(() => {
    if (userId && (state.uid !== userId || state.status === 'idle')) load(userId)
  }, [userId])

  const ours = userId && current.uid === userId
  const reload = useCallback(() => {
    if (!userId) return
    loading = null
    load(userId)
  }, [userId])
  const save = useCallback((courseId, days, steps) => call(userId, 'set_study_plan', { p_course: courseId, p_days: days, p_steps: steps }), [userId])
  const start = useCallback((courseId) => call(userId, 'start_study_plan', { p_course: courseId }), [userId])
  const restart = useCallback((courseId) => call(userId, 'restart_study_plan', { p_course: courseId }), [userId])

  return {
    status: ours ? current.status : userId ? 'loading' : 'idle',
    plans: ours ? current.plans : new Map(),
    get: (courseId) => (ours ? current.plans.get(courseId) || null : null),
    reload,
    save,
    start,
    restart,
  }
}

/* ---------------- once a day: the goal-met celebration ---------------- */

const CELEBRATED_KEY = 'discoursia.goalCelebrated'

/** Was today's goal already celebrated for this student (this browser)? */
export function goalCelebrated(userId, day = kuwaitToday()) {
  try {
    return localStorage.getItem(CELEBRATED_KEY) === `${userId}:${day}`
  } catch {
    return true
  }
}
export function markGoalCelebrated(userId, day = kuwaitToday()) {
  try {
    localStorage.setItem(CELEBRATED_KEY, `${userId}:${day}`)
  } catch {
    /* storage blocked: it may show again, nothing breaks */
  }
}

/* ---------------- words ---------------- */

/** The plan's status in plain, encouraging words: { key, tone, text }. */
export function statusWords(plan, t) {
  if (!plan) return null
  const n = plan.steps || 0
  switch (plan.status) {
    case 'finished':
      return { key: 'finished', text: t('plan.status.finished'), note: t('plan.status.finishedNote') }
    case 'ahead':
      return { key: 'ahead', text: t('plan.status.ahead'), note: t('plan.status.aheadNote', { count: n }) }
    case 'behind':
      return { key: 'behind', text: t('plan.status.behind', { count: n }), note: t('plan.status.behindNote') }
    default:
      return { key: 'on_track', text: t('plan.status.onTrack'), note: t('plan.status.onTrackNote') }
  }
}

/** "Sun, Tue, Thu" in the chosen language. */
export function daysList(days, t) {
  return (days || []).map((d) => t(`plan.dayShort.${d}`)).join(t('plan.daySep'))
}
