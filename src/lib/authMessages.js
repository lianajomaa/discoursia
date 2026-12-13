/**
 * Friendly wording for the errors Supabase sign-in can return, and a guard
 * for the "?next=" address people are sent back to after signing in.
 */

import { currentLang, translate } from '../i18n/core'

const CODES = [
  'invalid_credentials',
  'email_not_confirmed',
  'user_already_exists',
  'email_exists',
  'weak_password',
  'same_password',
  'email_address_invalid',
  'validation_failed',
  'over_email_send_rate_limit',
  'over_request_rate_limit',
  'signup_disabled',
  'otp_expired',
  'session_not_found',
  'user_not_found',
]

/** The sentence for one error code, in the language on screen. */
const say = (code) => translate(currentLang(), `portal.err.${code}`)

/** Turn a Supabase error (or anything thrown) into one clear sentence. */
export function friendlyAuthError(error) {
  if (!error) return ''
  if (error.code && CODES.includes(error.code)) return say(error.code)

  const message = String(error.message || error).toLowerCase()
  if (message.includes('invalid login credentials')) return say('invalid_credentials')
  if (message.includes('email not confirmed')) return say('email_not_confirmed')
  if (message.includes('already registered')) return say('user_already_exists')
  if (message.includes('password should be') || message.includes('weak')) return say('weak_password')
  if (message.includes('rate limit')) return say('over_email_send_rate_limit')
  if (message.includes('expired') || (message.includes('invalid') && message.includes('link'))) {
    return say('otp_expired')
  }
  if (message.includes('failed to fetch') || message.includes('network')) {
    return say('network')
  }
  return say('generic')
}

/**
 * Only allow sending people back to a page on this site. Anything else
 * ("https://evil.example", "//evil.example") falls back to My learning.
 */
export function safeNext(next, fallback = '/dashboard') {
  if (typeof next !== 'string') return fallback
  if (!next.startsWith('/') || next.startsWith('//') || next.startsWith('/\\')) return fallback
  if (next.startsWith('/signin') || next.startsWith('/signup') || next.startsWith('/auth/')) {
    return fallback
  }
  return next
}

/** Very small email check: the server does the real one. */
export function looksLikeEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
}

export const PASSWORD_MIN = 8
