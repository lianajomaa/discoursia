/**
 * Friendly wording for the errors Supabase sign-in can return, and a guard
 * for the "?next=" address people are sent back to after signing in.
 */

const BY_CODE = {
  invalid_credentials: 'That email and password do not match. Check both and try again.',
  email_not_confirmed:
    'Please confirm your email first. Open the link we sent you, or send a new one below.',
  user_already_exists: 'An account with this email already exists. Try signing in instead.',
  email_exists: 'An account with this email already exists. Try signing in instead.',
  weak_password: 'Please choose a stronger password: at least 8 characters, mixing letters and numbers.',
  same_password: 'Your new password must be different from your current one.',
  email_address_invalid: 'That email address does not look right. Please check it.',
  validation_failed: 'Please check the details you entered.',
  over_email_send_rate_limit:
    'We have sent several emails in a short time. Please wait a few minutes and try again.',
  over_request_rate_limit: 'Too many attempts. Please wait a minute and try again.',
  signup_disabled: 'New sign-ups are paused at the moment. Please contact us.',
  otp_expired: 'This link has expired or has already been used. Please request a new one.',
  session_not_found: 'Your session has ended. Please sign in again.',
  user_not_found: 'We could not find that account.',
}

/** Turn a Supabase error (or anything thrown) into one clear sentence. */
export function friendlyAuthError(error) {
  if (!error) return ''
  if (error.code && BY_CODE[error.code]) return BY_CODE[error.code]

  const message = String(error.message || error).toLowerCase()
  if (message.includes('invalid login credentials')) return BY_CODE.invalid_credentials
  if (message.includes('email not confirmed')) return BY_CODE.email_not_confirmed
  if (message.includes('already registered')) return BY_CODE.user_already_exists
  if (message.includes('password should be') || message.includes('weak')) return BY_CODE.weak_password
  if (message.includes('rate limit')) return BY_CODE.over_email_send_rate_limit
  if (message.includes('expired') || (message.includes('invalid') && message.includes('link'))) {
    return BY_CODE.otp_expired
  }
  if (message.includes('failed to fetch') || message.includes('network')) {
    return 'We could not reach the server. Check your internet connection and try again.'
  }
  return 'Something went wrong. Please try again in a moment.'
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
