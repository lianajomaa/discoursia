/**
 * GROUPS WITH WEEKLY MILESTONES (part 12)
 * A group takes one course together: week 1 starts on a Sunday, one
 * milestone per week, a weekly board with first name + initial and steps
 * this week. Everything is worked out in the database (supabase/updates/
 * 013-groups.sql); this file only reads it and asks the database to join,
 * move, leave or hide the student (join_group, move_group, leave_group,
 * set_board_visibility). Students never read invite codes: they hand a
 * code to join_group.
 *
 * Until update 013 is run the functions do not exist: groups then stay out
 * of sight (status 'missing') and every page still works.
 */

import { useCallback, useEffect, useSyncExternalStore } from 'react'
import { supabase } from './supabase'
import { kuwaitToday } from './studyPlan'

const missingFunction = (error) =>
  /function|does not exist|schema cache|PGRST202|42883|42P01/i.test(`${error?.code || ''} ${error?.message || ''}`)

/* ---------------- the student's groups, shared by every page ---------------- */

let state = { uid: null, status: 'idle', groups: [] }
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

function load(uid) {
  if (!supabase || !uid) return null
  if (loading && state.uid === uid) return loading
  if (state.uid !== uid) set({ uid, status: 'loading', groups: [] })
  loading = supabase.rpc('my_groups').then(({ data, error }) => {
    loading = null
    if (state.uid !== uid) return
    if (error) {
      set({ status: missingFunction(error) ? 'missing' : 'error' })
      return
    }
    set({ status: 'ready', groups: (data || []).filter(Boolean) })
  })
  return loading
}

/** Load the student's groups again (after joining, moving, leaving or hiding). */
export function reloadMyGroups() {
  if (!state.uid) return null
  loading = null
  return load(state.uid)
}

/**
 * The student's groups: { status, groups, forCourse(courseId), reload }.
 * status: 'idle' (signed out) | 'loading' | 'ready' | 'error' | 'missing'.
 */
export function useMyGroups(userId) {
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
  const groups = ours ? current.groups : []
  return {
    status: ours ? current.status : userId ? 'loading' : 'idle',
    groups,
    forCourse: (courseId) => groups.find((g) => g.course_id === courseId) || null,
    reload,
  }
}

/* ---------------- one course's group page ---------------- */

async function rpc(fn, args) {
  const { data, error } = await supabase.rpc(fn, args)
  if (error) throw error
  return data
}

/** { mine, open } for one course; throws { missing: true } before update 013. */
export async function loadCourseGroup(courseId) {
  const { data, error } = await supabase.rpc('my_course_group', { p_course: courseId })
  if (error) {
    if (missingFunction(error)) {
      const e = new Error('missing')
      e.missing = true
      throw e
    }
    throw error
  }
  return data || { mine: null, open: [] }
}

/** The weekly board of a group the student is in: { week_start, week_end, rows }. */
export const loadBoard = (groupId) => rpc('group_board', { p_group: groupId })

export async function joinGroup({ groupId = null, code = null }) {
  const data = await rpc('join_group', { p_group: groupId, p_code: code })
  reloadMyGroups()
  return data
}

export async function moveGroup({ groupId = null, code = null }) {
  const data = await rpc('move_group', { p_group: groupId, p_code: code })
  reloadMyGroups()
  return data
}

export async function leaveGroup(courseId) {
  const data = await rpc('leave_group', { p_course: courseId })
  reloadMyGroups()
  return data
}

export async function setBoardHidden(groupId, hidden) {
  const data = await rpc('set_board_visibility', { p_group: groupId, p_hidden: hidden })
  reloadMyGroups()
  return data
}

/** Open groups of every published course (row level security shows only those, and the student's own). */
export async function loadOpenGroups() {
  const { data, error } = await supabase
    .from('course_groups')
    .select('id, course_id, name, name_ar, starts_on, status, join_mode')
    .eq('status', 'open')
    .eq('join_mode', 'open')
    .order('starts_on')
  if (error) {
    if (missingFunction(error) || error.code === 'PGRST205') return []
    throw error
  }
  return data || []
}

/* ---------------- words ---------------- */

const ERRORS = {
  code_not_found: 'groups.err.code',
  group_not_found: 'groups.err.gone',
  group_closed: 'groups.err.closed',
  already_in_group: 'groups.err.already',
  not_a_later_group: 'groups.err.later',
  not_a_member: 'groups.err.notMember',
  sign_in_required: 'groups.err.signIn',
}

/** Any group error as one friendly sentence (never a code). */
export function groupError(error, t) {
  const message = String(error?.message || error || '')
  const key = Object.keys(ERRORS).find((k) => message.includes(k))
  if (key) return t(ERRORS[key])
  if (/failed to fetch|network|load failed/i.test(message)) return t('groups.err.network')
  return t('groups.err.other')
}

/** A kind word for a board row (never a shaming one). */
export function boardWord(row, t) {
  if (row.steps === 0) return t('groups.board.word.zero')
  if (row.rank === 1) return t('groups.board.word.top')
  if (row.steps >= 3) return t('groups.board.word.strong')
  return t('groups.board.word.going')
}

/** The milestone line: "Week 2 · Module title" in the chosen language. */
export function milestoneTitle(milestone, lang) {
  if (!milestone) return ''
  return lang === 'ar' && milestone.title_ar?.trim() ? milestone.title_ar : milestone.title
}

/** The group's name in the chosen language. */
export function groupName(group, lang) {
  if (!group) return ''
  return lang === 'ar' && group.name_ar?.trim() ? group.name_ar : group.name
}

/** The Sunday of the week of a "YYYY-MM-DD" day (groups start on a Sunday). */
export function sundayOf(iso) {
  const d = new Date(`${iso}T12:00:00Z`)
  d.setUTCDate(d.getUTCDate() - d.getUTCDay())
  return d.toISOString().slice(0, 10)
}

/** A "YYYY-MM-DD" day plus n days. */
export function plusDays(iso, n) {
  const d = new Date(`${iso}T12:00:00Z`)
  d.setUTCDate(d.getUTCDate() + n)
  return d.toISOString().slice(0, 10)
}

/** "Week 3 of the group" or "Starts in 5 days" for the list. */
export function weekWords(group, t, num) {
  const today = kuwaitToday()
  if (group.starts_on > today) {
    const days = Math.round((new Date(`${group.starts_on}T12:00:00Z`) - new Date(`${today}T12:00:00Z`)) / 86400000)
    return t('groups.admin.startsIn', { count: days, n: num(days) })
  }
  const week = Math.floor((new Date(`${today}T12:00:00Z`) - new Date(`${group.starts_on}T12:00:00Z`)) / (7 * 86400000)) + 1
  return t('groups.admin.inWeek', { n: num(week) })
}
