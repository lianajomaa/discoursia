/**
 * SUPABASE CLIENT
 * ---------------------------------------------------------------------------
 * The one place the app connects to Supabase.
 *
 * Only two values are used, both safe to ship to the browser:
 *   VITE_SUPABASE_URL       the project URL
 *   VITE_SUPABASE_ANON_KEY  the publishable (anon) key
 * They live in .env.local on this computer and in Vercel's settings.
 *
 * NEVER put the service_role / secret key here or anywhere in this project.
 * Everything this key can do is limited by row level security in the
 * database (supabase/schema.sql), which is where protection lives.
 *
 * If the two values are missing, `supabase` is null and the public pages
 * keep working; the account pages explain that sign-in is not switched on.
 * ---------------------------------------------------------------------------
 */

import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const isSupabaseConfigured = Boolean(url && anonKey)

/**
 * The address bar as the page first loaded, captured before Supabase reads
 * and tidies it. An expired email link arrives as "#error_code=otp_expired",
 * and /auth/callback needs to see that to explain what happened.
 */
export const initialUrl = {
  path: typeof window === 'undefined' ? '' : window.location.pathname,
  hash: typeof window === 'undefined' ? '' : window.location.hash,
  search: typeof window === 'undefined' ? '' : window.location.search,
}

/**
 * Reads error details Supabase puts in an email link's address, if any.
 * Only counts if the site was opened on `forPath`, so moving to another
 * page afterwards does not carry the error along.
 */
export function linkError(forPath) {
  if (forPath && initialUrl.path !== forPath) return null
  const params = new URLSearchParams(initialUrl.hash.replace(/^#/, ''))
  const query = new URLSearchParams(initialUrl.search)
  const code = params.get('error_code') || query.get('error_code')
  const description = params.get('error_description') || query.get('error_description')
  if (!code && !description && !params.get('error') && !query.get('error')) return null
  return { code: code || 'link_error', message: description || '' }
}

export const supabase = isSupabaseConfigured
  ? createClient(url, anonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        // Reads the sign-in from email links (confirmation, password reset).
        // The default "implicit" flow is kept on purpose: it works when the
        // link is opened on a different device from the one used to sign up.
        detectSessionInUrl: true,
      },
    })
  : null

/** Full URL for a path on this site, used in email links. */
export function siteUrl(path = '/') {
  return `${window.location.origin}${path}`
}
