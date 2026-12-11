/**
 * ADMIN HELPERS
 * ---------------------------------------------------------------------------
 * Loading data, explaining database errors in plain words, and making the
 * short keys ("pe-l4") that lesson and quiz URLs are built from.
 *
 * The database decides what an admin may do (row level security and the
 * admin_* functions). Nothing here is a security check.
 * ---------------------------------------------------------------------------
 */

import { useCallback, useEffect, useRef, useState } from 'react'
import { supabase } from './supabase'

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

const FUNCTION_ERRORS = {
  admin_only: 'Only admins can do this. Sign out and in again if you were just made an admin.',
  last_admin: 'This is the last admin. Make someone else an admin first.',
  user_not_found: 'That account no longer exists.',
  plan_not_found: 'That package no longer exists.',
  end_date_in_past: 'The end date must be in the future.',
  subscription_not_active: 'That plan has already ended.',
  course_not_found: 'That course no longer exists.',
  invalid_role: 'That role is not allowed.',
}

export function errorText(error) {
  if (!error) return ''
  const message = String(error.message || error)
  const fn = Object.keys(FUNCTION_ERRORS).find((code) => message.includes(code))
  if (fn) return FUNCTION_ERRORS[fn]
  if (/failed to fetch|network|load failed/i.test(message)) {
    return 'Could not reach the server. Check the connection and try again.'
  }
  switch (error.code) {
    case '23505':
      return 'That is already used. Choose a different name or key.'
    case '23503':
      return 'This is still in use (for example students are enrolled), so it cannot be deleted. Archive it instead.'
    case '23514':
      return 'One of the values is not allowed: it may be too long, empty, or in the wrong format.'
    case '22P02':
    case '22023':
      return 'One of the values is in the wrong format.'
    case '42501':
      return 'The database refused this. Your account may no longer be an admin.'
    case 'PGRST116':
      return 'That item no longer exists. Reload the page.'
    default:
      break
  }
  if (/payload too large|exceeded the maximum allowed size/i.test(message)) {
    return 'That file is too large.'
  }
  if (/mime type|invalid.*type/i.test(message)) return 'That type of file is not allowed.'
  return `Something went wrong: ${message}`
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

export const shortDate = (iso) =>
  iso ? new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'

export const dateTime = (iso) =>
  iso
    ? new Date(iso).toLocaleString('en-GB', {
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
