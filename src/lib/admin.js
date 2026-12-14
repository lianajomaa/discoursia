/**
 * ADMIN HELPERS
 * ---------------------------------------------------------------------------
 * Loading data, explaining database errors in plain words, contact topics
 * in plain words, and making the short keys ("pe-l4") that lesson and quiz
 * URLs are built from.
 *
 * The database decides what an admin may do (row level security and the
 * admin_* functions). Nothing here is a security check.
 * ---------------------------------------------------------------------------
 */

import { useCallback, useEffect, useRef, useState } from 'react'
import { supabase } from './supabase'
import { currentLang, formatDate, translate } from '../i18n/core'

/* ------------------------------------------------------------------ *
 * Loading
 * ------------------------------------------------------------------ */

/**
 * Runs `load` (an async function returning data) whenever `key` changes.
 * Returns { status: 'loading' | 'ready' | 'error', data, error, reload, setData }.
 * setData changes the loaded data in place, for edits that should show at once.
 */
export function useAdminQuery(key, load) {
  const [state, setState] = useState({ key: null, status: 'loading', data: null, error: null })
  const [attempt, setAttempt] = useState(0)
  const loadRef = useRef(load)
  useEffect(() => {
    loadRef.current = load
  })

  useEffect(() => {
    let active = true
    loadRef
      .current()
      .then((data) => active && setState({ key, status: 'ready', data, error: null }))
      .catch((error) => active && setState({ key, status: 'error', data: null, error }))
    return () => {
      active = false
    }
  }, [key, attempt])

  const reload = useCallback(() => setAttempt((n) => n + 1), [])
  const setData = useCallback(
    (change) =>
      setState((s) => ({ ...s, data: typeof change === 'function' ? change(s.data) : change })),
    []
  )

  if (state.key !== key) return { status: 'loading', data: null, error: null, reload, setData }
  return { ...state, reload, setData }
}

/** Throws the Supabase error, otherwise returns the data. */
export function must({ data, error }) {
  if (error) throw error
  return data
}

/* ------------------------------------------------------------------ *
 * Errors in plain words
 * ------------------------------------------------------------------ */

// database error code -> dictionary key (src/i18n/*/admin.js)
const FUNCTION_ERRORS = {
  admin_only: 'admin.err.adminOnly',
  last_admin: 'admin.err.lastAdmin',
  user_not_found: 'admin.err.userNotFound',
  plan_not_found: 'admin.err.planNotFound',
  end_date_in_past: 'admin.err.endDateInPast',
  subscription_not_active: 'admin.err.subscriptionNotActive',
  course_not_found: 'admin.err.courseNotFound',
  invalid_role: 'admin.err.invalidRole',
}

const CODE_ERRORS = {
  23505: 'admin.err.duplicate',
  23503: 'admin.err.inUse',
  23502: 'admin.err.missing',
  23514: 'admin.err.notAllowed',
  22001: 'admin.err.tooLong',
  '22P02': 'admin.err.format',
  22023: 'admin.err.format',
  22007: 'admin.err.format',
  22008: 'admin.err.format',
  42501: 'admin.err.adminOnly',
  PGRST116: 'admin.err.gone',
  PGRST301: 'admin.err.signedOut',
  PGRST303: 'admin.err.signedOut',
  // the database does not have this part yet: an update still to run
  PGRST202: 'admin.err.needsUpdate',
  PGRST204: 'admin.err.needsUpdate',
  PGRST205: 'admin.err.needsUpdate',
  42883: 'admin.err.needsUpdate',
  '42P01': 'admin.err.needsUpdate',
  42703: 'admin.err.needsUpdate',
}

/**
 * Any error (database, storage, network) as one friendly sentence that says
 * what to do. The original goes to the console for whoever fixes things.
 */
export function errorText(error) {
  if (!error) return ''
  const say = (key, vars) => translate(currentLang(), key, vars)
  const message = String(error.message || error)
  const code = error.code ? String(error.code) : ''
  const fn = Object.keys(FUNCTION_ERRORS).find((name) => message.includes(name))
  if (fn) return say(FUNCTION_ERRORS[fn])
  if (/failed to fetch|network|load failed|timed? ?out/i.test(message)) return say('admin.err.network')
  if (code && Object.hasOwn(CODE_ERRORS, code)) {
    // a failed check is nearly always a text that is too long
    if (code === '23514' && /length/i.test(message)) return say('admin.err.tooLong')
    return say(CODE_ERRORS[code])
  }
  if (/jwt|refresh token|not authenticated/i.test(message)) return say('admin.err.signedOut')
  if (/permission denied|row-level security/i.test(message)) return say('admin.err.adminOnly')
  if (/could not find the (function|table)|schema cache|does not exist/i.test(message)) return say('admin.err.needsUpdate')
  if (/payload too large|exceeded the maximum allowed size/i.test(message)) return say('admin.err.tooLarge')
  if (/mime type|invalid.*type/i.test(message)) return say('admin.err.fileType')
  console.warn('[admin]', error)
  return say('admin.err.other')
}

/** True when the database does not have a function or table yet (an update still to run). */
export function isMissingPart(error) {
  return ['PGRST202', 'PGRST205', '42883', '42P01'].includes(String(error?.code || ''))
}

/** Sent (on window) after a message changes, so the sidebar count follows. */
export const MESSAGES_CHANGED = 'discoursia:admin-messages'

/* ------------------------------------------------------------------ *
 * Contact topics in plain words
 * ------------------------------------------------------------------ */

const TOPICS = {
  general: 'admin.topic.general',
  organisations: 'admin.topic.organisations',
  account: 'admin.topic.account',
}

/** 'general' -> "General question"; any other topic as written. */
export function topicLabel(t, topic) {
  const value = String(topic ?? '').trim()
  return Object.hasOwn(TOPICS, value) ? t(TOPICS[value]) : value
}

/* ------------------------------------------------------------------ *
 * Keys (the stable short names inside URLs)
 * ------------------------------------------------------------------ */

/** "prompt-engineering" -> "pe"; the prefix existing keys use wins. */
export function coursePrefix(slug, existingKeys = []) {
  const found = existingKeys.map((k) => k.match(/^([a-z0-9]+)-[a-z]+\d+$/)?.[1]).find(Boolean)
  if (found) return found
  const initials = slug
    .split('-')
    .filter(Boolean)
    .map((w) => w[0])
    .join('')
  return (initials || 'c').slice(0, 6)
}

/** Next free key like "pe-l10" for letter "l" (m, l, q, e, r, a). */
export function nextKey(prefix, letter, existingKeys) {
  const pattern = new RegExp(`^${prefix}-${letter}(\\d+)$`)
  const max = existingKeys.reduce((n, key) => {
    const match = key.match(pattern)
    return match ? Math.max(n, Number(match[1])) : n
  }, 0)
  let n = max + 1
  while (existingKeys.includes(`${prefix}-${letter}${n}`)) n += 1
  return `${prefix}-${letter}${n}`
}

/** "My New Course!" -> "my-new-course" */
export function slugify(text) {
  return String(text)
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
}

/* ------------------------------------------------------------------ *
 * Small formatting helpers
 * ------------------------------------------------------------------ */

// Both follow the chosen language (Western digits, Kuwait time).
export const shortDate = (iso) => (iso ? formatDate(iso, 'short') : '—')

export const dateTime = (iso) =>
  iso
    ? new Date(iso).toLocaleString(currentLang() === 'ar' ? 'ar-KW-u-nu-latn' : 'en-GB', {
        timeZone: 'Asia/Kuwait',
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : '—'

/** Text area with one item per line <-> array of strings. */
export const linesToList = (text) =>
  String(text || '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
export const listToLines = (list) => (Array.isArray(list) ? list.join('\n') : '')

/**
 * Swap the order value of two rows in a table, then return the new list.
 * `field` is "position" or "sort_order".
 */
export async function swapOrder(table, field, a, b) {
  // give both rows distinct values first, so equal numbers still move
  const first = a[field] === b[field] ? b[field] - 1 : b[field]
  const results = await Promise.all([
    supabase.from(table).update({ [field]: first }).eq('id', a.id),
    supabase.from(table).update({ [field]: a[field] }).eq('id', b.id),
  ])
  const failed = results.find((r) => r.error)
  if (failed) throw failed.error
  return { aValue: first, bValue: a[field] }
}
