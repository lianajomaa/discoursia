/**
 * STUDENT PORTAL DATA
 * my_learning_stats() works out the student's numbers, streak, week and
 * achievements in the database, from their own records only. Part 11: the
 * streak counts streak freezes, and the 3, 7, 14 and 30-day badges join the
 * achievements (supabase/updates/012-study-plan.sql).
 */

import { useCallback, useEffect, useState } from 'react'
import { supabase } from './supabase'

/** { status: 'loading' | 'ready' | 'error', data, reload } for the signed-in student. */
export function useLearningStats(userId) {
  const [state, setState] = useState({ key: null, status: 'loading', data: null })
  const [attempt, setAttempt] = useState(0)
  const key = userId ? `${userId}:${attempt}` : null

  useEffect(() => {
    if (!userId || !supabase) return undefined
    let active = true
    supabase.rpc('my_learning_stats').then(({ data, error }) => {
      if (!active) return
      // keep showing the last numbers while a reload is under way
      setState((s) => (error ? { key, status: 'error', data: s.data } : { key, status: 'ready', data }))
    })
    return () => {
      active = false
    }
  }, [userId, key])

  const reload = useCallback(() => setAttempt((n) => n + 1), [])
  const status = state.key === key ? state.status : state.data ? 'ready' : 'loading'
  return { status, data: state.data, reload }
}

/** Saves the lessons-a-week goal on the student's own profile (1–14). */
export async function saveWeeklyGoal(userId, goal) {
  const value = Math.max(1, Math.min(14, Math.round(Number(goal))))
  const { error } = await supabase.from('profiles').update({ weekly_goal: value }).eq('id', userId)
  if (error) throw error
  return value
}

// The profile columns a student may change themselves (the database allows
// exactly these; role and email are never sent from here).
const OWN_FIELDS = ['full_name', 'track', 'weekly_goal', 'language', 'study_goal', 'study_days']

/**
 * Saves the student's own details. If the language column does not exist
 * yet (database update not run), the rest is still saved.
 */
export async function saveProfile(userId, fields) {
  const changes = Object.fromEntries(Object.entries(fields).filter(([key]) => OWN_FIELDS.includes(key)))
  if (!supabase || !userId || !Object.keys(changes).length) return
  let { error } = await supabase.from('profiles').update(changes).eq('id', userId)
  if (error && 'language' in changes && /language/i.test(error.message || '')) {
    const rest = { ...changes }
    delete rest.language
    error = Object.keys(rest).length
      ? (await supabase.from('profiles').update(rest).eq('id', userId)).error
      : null
  }
  if (error) throw error
}

/** Did the student do anything yet? Hides empty numbers for a new student. */
export function hasActivity(stats) {
  const s = stats?.data
  return Boolean(s && (s.lessons_completed || s.checks_passed || s.certificates || s.minutes_learned))
}

// The words are in src/i18n/*/portal.js: portal.ach.<key>.title and .hint
export const ACHIEVEMENTS = {
  first_lesson: { titleKey: 'portal.ach.first_lesson.title', hintKey: 'portal.ach.first_lesson.hint' },
  first_check: { titleKey: 'portal.ach.first_check.title', hintKey: 'portal.ach.first_check.hint' },
  streak_3: { titleKey: 'portal.ach.streak_3.title', hintKey: 'portal.ach.streak_3.hint' },
  streak_5: { titleKey: 'portal.ach.streak_5.title', hintKey: 'portal.ach.streak_5.hint' },
  streak_7: { titleKey: 'portal.ach.streak_7.title', hintKey: 'portal.ach.streak_7.hint' },
  streak_14: { titleKey: 'portal.ach.streak_14.title', hintKey: 'portal.ach.streak_14.hint' },
  streak_30: { titleKey: 'portal.ach.streak_30.title', hintKey: 'portal.ach.streak_30.hint' },
  module_complete: { titleKey: 'portal.ach.module_complete.title', hintKey: 'portal.ach.module_complete.hint' },
  course_complete: { titleKey: 'portal.ach.course_complete.title', hintKey: 'portal.ach.course_complete.hint' },
  first_certificate: { titleKey: 'portal.ach.first_certificate.title', hintKey: 'portal.ach.first_certificate.hint' },
}

/** 135 -> "2h 15m", 40 -> "40 min" */
export function splitMinutes(minutes) {
  const m = Math.max(0, Math.round(Number(minutes) || 0))
  return { hours: Math.floor(m / 60), minutes: m % 60, total: m }
}
