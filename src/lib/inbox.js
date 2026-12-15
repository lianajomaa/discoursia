/**
 * ADMIN INBOX COUNTS (part 10) — how many student conversations wait for a
 * reply (support_threads with status 'sent') and how many website
 * enquiries are new (contact_messages with status 'new'). Counted
 * separately, never mixed. Counts only, no rows. null = unknown (for
 * example before update 011 has run).
 */

import { useEffect, useState } from 'react'
import { supabase } from './supabase'
import { MESSAGES_CHANGED } from './admin'

/** Both counts at once: { students, website } (each a number or null). */
export async function loadInboxCounts() {
  if (!supabase) return { students: null, website: null }
  const [students, website] = await Promise.all([
    supabase.from('support_threads').select('id', { count: 'exact', head: true }).eq('status', 'sent'),
    supabase.from('contact_messages').select('id', { count: 'exact', head: true }).eq('status', 'new'),
  ])
  return {
    students: students.error ? null : students.count ?? 0,
    website: website.error ? null : website.count ?? 0,
  }
}

/** The counts, refreshed when the page changes or a message changes. */
export function useInboxCounts(pathname) {
  const [counts, setCounts] = useState({ students: null, website: null })
  const [tick, setTick] = useState(0)

  useEffect(() => {
    const again = () => setTick((n) => n + 1)
    window.addEventListener(MESSAGES_CHANGED, again)
    return () => window.removeEventListener(MESSAGES_CHANGED, again)
  }, [])

  useEffect(() => {
    let active = true
    loadInboxCounts().then((next) => active && setCounts(next))
    return () => {
      active = false
    }
  }, [pathname, tick])

  return counts
}
