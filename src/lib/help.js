/**
 * STUDENT HELP (part 10) — messages between a signed-in student and the
 * Discoursia team (update 011: support_threads, support_messages).
 *
 * The database decides everything: a student reads only their own threads,
 * writes only through send_support_message() (with length checks and a
 * sending limit) and marks replies read through mark_support_read(). The
 * team's replies carry no admin name: they are signed "The Discoursia team".
 */

import { useEffect, useState } from 'react'
import { supabase } from './supabase'

/** The topics on the Help form, in order (codes stored in support_threads.topic). */
export const HELP_TOPICS = ['account', 'plan', 'lesson', 'certificate', 'other']
export const HELP_LIMIT = 4000

/** Sent (on window) after a message is sent or a reply is read, so the dot follows. */
export const HELP_CHANGED = 'discoursia:help-changed'
export const helpChanged = () => window.dispatchEvent(new Event(HELP_CHANGED))

/** True when the database does not have the help tables or functions yet (update 011). */
export const helpMissing = (error) =>
  ['PGRST202', 'PGRST205', '42883', '42P01'].includes(String(error?.code || '')) ||
  /could not find the (function|table)|schema cache|does not exist/i.test(String(error?.message || ''))

/** An error as a code for the wording in src/i18n/<lang>/help.js. */
function problem(error) {
  if (!error) return null
  if (helpMissing(error)) return 'soon'
  const text = `${error.message || ''} ${error.code || ''}`
  if (/too_many_messages|54000/.test(text)) return 'tooMany'
  if (/invalid_message/.test(text)) return 'length'
  if (/thread_not_found/.test(text)) return 'closed'
  if (/sign_in_required|jwt|not authenticated/i.test(text)) return 'signedOut'
  if (/fetch|network|load failed/i.test(text)) return 'offline'
  return 'failed'
}

/** The student's threads, newest first, each with its messages oldest first. */
export async function loadMyThreads(userId) {
  if (!supabase || !userId) return { threads: [], problem: 'offline' }
  const { data, error } = await supabase
    .from('support_threads')
    .select('id, topic, lesson_id, subject, status, last_message_at, created_at, support_messages(id, author, body, created_at, read_at)')
    .eq('user_id', userId) // only their own, even for an admin (who can read all)
    .order('last_message_at', { ascending: false })
    .limit(50)
  if (error) return { threads: [], problem: problem(error) }
  const threads = (data || []).map((thread) => ({
    ...thread,
    messages: [...(thread.support_messages || [])].sort((a, b) => a.created_at.localeCompare(b.created_at)),
  }))
  return { threads, problem: null }
}

/** Sends a new message (or a follow-up when threadId is given). Resolves to null or a problem code. */
export async function sendHelp({ topic, body, lessonId = null, threadId = null }) {
  if (!supabase) return 'offline'
  const { error } = await supabase.rpc('send_support_message', {
    p_topic: topic,
    p_body: body,
    p_lesson_id: lessonId,
    p_thread_id: threadId,
  })
  if (!error) helpChanged()
  return problem(error)
}

/** Marks every team reply the student has as read (quietly). */
export async function markHelpRead() {
  if (!supabase) return
  const { data, error } = await supabase.rpc('mark_support_read', { p_thread_id: null })
  if (!error && data > 0) helpChanged()
}

/**
 * How many team replies the student has not seen yet (for the dot on Help).
 * A count only, no rows. 0 when signed out, unknown, or before update 011.
 */
export function useHelpUnread(userId, pathname) {
  const [state, setState] = useState({ user: null, count: 0 })
  const [tick, setTick] = useState(0)

  useEffect(() => {
    const again = () => setTick((n) => n + 1)
    window.addEventListener(HELP_CHANGED, again)
    window.addEventListener('focus', again)
    return () => {
      window.removeEventListener(HELP_CHANGED, again)
      window.removeEventListener('focus', again)
    }
  }, [])

  useEffect(() => {
    if (!supabase || !userId) return undefined
    let active = true
    supabase
      .from('support_messages')
      // only the person's own threads (an admin can read everyone's)
      .select('id, support_threads!inner(user_id)', { count: 'exact', head: true })
      .eq('support_threads.user_id', userId)
      .eq('author', 'team')
      .is('read_at', null)
      .then(({ count, error }) => active && setState({ user: userId, count: error ? 0 : count ?? 0 }))
    return () => {
      active = false
    }
  }, [userId, pathname, tick])

  return userId && state.user === userId ? state.count : 0
}
