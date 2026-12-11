/**
 * STUDENT PORTAL DATA
 * my_learning_stats() works out the student's numbers, streak, week and
 * achievements in the database, from their own records only.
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

export const ACHIEVEMENTS = {
  first_lesson: { title: 'First lesson', hint: 'Complete any lesson.' },
  first_check: { title: 'First check passed', hint: 'Pass a knowledge check.' },
  streak_5: { title: '5-day streak', hint: 'Learn five days in a row.' },
  module_complete: { title: 'Module complete', hint: 'Finish every lesson in a module.' },
  course_complete: { title: 'Course complete', hint: 'Finish a course and its final assessment.' },
  first_certificate: { title: 'First certificate', hint: 'Earn your first certificate.' },
}

/** 135 -> "2h 15m", 40 -> "40 min" */
export function splitMinutes(minutes) {
  const m = Math.max(0, Math.round(Number(minutes) || 0))
  return { hours: Math.floor(m / 60), minutes: m % 60, total: m }
}
