/**
 * SIGN IN  —  /signin?next=/somewhere
 *
 * Email and password. On success the person goes back to the page that sent
 * them here (`next`), or to My learning. If their email is not confirmed yet,
 * they can ask for the link again right here.
 */

import { useState } from 'react'
import { Link, Navigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { friendlyAuthError, looksLikeEmail, safeNext } from '../../lib/authMessages'
import {
  AuthLoading,
  AuthShell,
  Field,
  NotConfigured,
  Notice,
  PasswordField,
} from '../../components/auth/AuthParts'
import { useResend } from './useResend'

function SignIn() {
  const { configured, loading, user, signIn } = useAuth()
  const [params] = useSearchParams()
  const nextParam = params.get('next')
  const next = safeNext(nextParam)
  const carry = nextParam ? `?next=${encodeURIComponent(next)}` : ''

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState(null) // { text, unconfirmed }
  const [busy, setBusy] = useState(false)
  const resender = useResend(email, nextParam ? next : '')

  if (!configured) {
    return (
      <AuthShell title="Welcome back." lead="Sign in to continue learning.">
        <NotConfigured />
      </AuthShell>
    )
  }
  if (loading) return <AuthLoading />
  // Signed in (now or already): the session update brings us here.
  if (user) return <Navigate to={next} replace />

  async function onSubmit(event) {
    event.preventDefault()
    setFormError(null)
    const found = {}
    if (!looksLikeEmail(email)) found.email = 'Please enter a valid email address.'
    if (!password) found.password = 'Please enter your password.'
    setErrors(found)
    if (Object.keys(found).length) return

    setBusy(true)
    const { error } = await signIn({ email, password })
    setBusy(false)
    if (error) {
      const unconfirmed =
        error.code === 'email_not_confirmed' || /not confirmed/i.test(error.message || '')
      setFormError({ text: friendlyAuthError(error), unconfirmed })
    }
  }

  return (
    <AuthShell title="Welcome back." lead="Sign in to continue where you left off.">
      <div className="auth-card">
        <h2>Sign in</h2>
        {nextParam ? (
          <p className="sub">Please sign in to open that page.</p>
        ) : null}

        {formError ? (
          <Notice tone="error">
            {formError.text}
            {formError.unconfirmed ? (
              <>
                {' '}
                <button
                  type="button"
                  className="auth-link"
                  onClick={resender.resend}
                  disabled={resender.wait > 0}
                >
                  {resender.wait > 0 ? `Sent. Again in ${resender.wait}s` : 'Send the link again'}
                </button>
              </>
            ) : null}
          </Notice>
        ) : null}
        {resender.message?.tone === 'error' ? (
          <Notice tone="error">{resender.message.text}</Notice>
        ) : null}

        <form className="auth-form" onSubmit={onSubmit} noValidate>
          <Field
            label="Email address"
            type="email"
            autoComplete="email"
            inputMode="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={errors.email}
          />
          <PasswordField
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={errors.password}
            aside={<Link to="/forgot-password">Forgot password?</Link>}
          />
          <button type="submit" className="btn btn--solid auth-submit" disabled={busy}>
            {busy ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
      </div>

      <p className="auth-alt">
        New to Discoursia? <Link to={`/signup${carry}`}>Create an account</Link>
      </p>
    </AuthShell>
  )
}

export default SignIn
