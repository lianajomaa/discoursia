/**
 * Friendly wording for the errors sign-in and sign-up can return, a guard
 * for the "?next=" address people are sent back to, and where someone lands
 * after signing in.
 */

import { currentLang, translate } from '../i18n/core'

// Codes that have their own sentence in portal.err.<code>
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

const offline = () => typeof navigator !== 'undefined' && navigator.onLine === false

/**
 * Turn an error from the sign-in service (or anything thrown) into one clear
 * sentence that says what to do. Never shows codes or technical text.
 */
export function friendlyAuthError(error) {
  if (!error) return ''
  if (offline()) return say('network')
  if (error.code && CODES.includes(error.code)) return say(error.code)
  if (error.status === 429) return say('over_request_rate_limit')

  const message = String(error.message || error).toLowerCase()
  if (message.includes('invalid login credentials') || message.includes('invalid credentials')) {
    return say('invalid_credentials')
  }
  if (message.includes('email not confirmed') || message.includes('not confirmed')) {
    return say('email_not_confirmed')
  }
  if (message.includes('already registered') || message.includes('already exists')) {
    return say('user_already_exists')
  }
  if (message.includes('password should') || message.includes('weak') || message.includes('pwned')) {
    return say('weak_password')
  }
  if (message.includes('email rate limit')) return say('over_email_send_rate_limit')
  if (message.includes('rate limit') || message.includes('too many')) return say('over_request_rate_limit')
  if (message.includes('expired') || (message.includes('invalid') && message.includes('link'))) {
    return say('otp_expired')
  }
  if (
    message.includes('failed to fetch') ||
    message.includes('networkerror') ||
    message.includes('network') ||
    message.includes('load failed') ||
    message.includes('timeout')
  ) {
    return say('network')
  }
  return say('generic')
}

// Pages that make no sense to return to after signing in
const NO_RETURN = ['/signin', '/signup', '/auth/', '/forgot-password', '/reset-password']

/**
 * Only allow sending people back to a page on this site. Anything else
 * ("https://evil.example", "//evil.example") falls back to My learning.
 */
export function safeNext(next, fallback = '/dashboard') {
  if (typeof next !== 'string') return fallback
  if (!next.startsWith('/') || next.startsWith('//') || next.startsWith('/\\')) return fallback
  if (NO_RETURN.some((path) => next.startsWith(path))) return fallback
  return next
}

/**
 * Where to go once signed in: the page they asked for, or else the admin
 * dashboard for admins and My learning for everyone else.
 * Returns null while we still need the profile to know which.
 */
export function landingPath({ nextParam, isAdmin, profileLoading }) {
  const asked = safeNext(nextParam, '')
  if (asked) return asked
  if (profileLoading) return null
  return isAdmin ? '/admin' : '/dashboard'
}

/** Very small email check: the server does the real one. */
export function looksLikeEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
}

export const PASSWORD_MIN = 8
