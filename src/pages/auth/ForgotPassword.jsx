/**
 * FORGOT PASSWORD  —  /forgot-password
 *
 * Sends a reset link. The reply is the same whether or not the email has an
 * account, so this page cannot be used to find out who is registered.
 */

import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { friendlyAuthError, looksLikeEmail } from '../../lib/authMessages'
import { AuthShell, Field, NotConfigured, Notice } from '../../components/auth/AuthParts'

function ForgotPassword() {
  const { configured, sendPasswordReset } = useAuth()
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [formError, setFormError] = useState('')
  const [busy, setBusy] = useState(false)
  const [sentTo, setSentTo] = useState('')

  if (!configured) {
    return (
      <AuthShell title="Reset your password.">
        <NotConfigured />
      </AuthShell>
    )
  }

  async function onSubmit(event) {
    event.preventDefault()
    setFormError('')
    if (!looksLikeEmail(email)) {
      setError('Please enter a valid email address.')
      return
    }
    setError('')
    setBusy(true)
    const { error: sendError } = await sendPasswordReset(email)
    setBusy(false)
    if (sendError) {
      setFormError(friendlyAuthError(sendError))
      return
    }
    setSentTo(email.trim())
  }

  if (sentTo) {
    return (
      <AuthShell title="Check your email." lead="A reset link is on its way.">
        <div className="auth-card">
          <h2>Look for our email</h2>
          <p className="sub">
            If there is an account for <strong>{sentTo}</strong>, we have sent it a link to
            choose a new password. It can take a minute; check your spam folder too.
          </p>
          <div className="auth-actions">
            <Link className="btn btn--ghost" to="/signin">
              Back to sign in
            </Link>
          </div>
          <p className="auth-alt" style={{ marginTop: '18px' }}>
            Nothing arrived?{' '}
            <button type="button" className="auth-link" onClick={() => setSentTo('')}>
              Try again
            </button>
          </p>
        </div>
      </AuthShell>
    )
  }

  return (
    <AuthShell title="Reset your password." lead="We will email you a link to choose a new one.">
      <div className="auth-card">
        <h2>Forgot your password?</h2>
        <p className="sub">Enter the email you signed up with.</p>

        {formError ? <Notice tone="error">{formError}</Notice> : null}

        <form className="auth-form" onSubmit={onSubmit} noValidate>
          <Field
            label="Email address"
            type="email"
            autoComplete="email"
            inputMode="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={error}
          />
          <button type="submit" className="btn btn--solid auth-submit" disabled={busy}>
            {busy ? 'Sending…' : 'Send reset link'}
          </button>
        </form>
      </div>

      <p className="auth-alt">
        Remembered it? <Link to="/signin">Sign in</Link>
      </p>
    </AuthShell>
  )
}

export default ForgotPassword
