/**
 * RESET PASSWORD  —  /reset-password
 *
 * The reset email links here. Supabase signs the person in from the link,
 * then they choose a new password. An expired or reused link says so and
 * offers a new one.
 */

import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { linkError } from '../../lib/supabase'
import { friendlyAuthError, PASSWORD_MIN } from '../../lib/authMessages'
import {
  AuthLoading,
  AuthShell,
  NotConfigured,
  Notice,
  PasswordField,
} from '../../components/auth/AuthParts'

function ExpiredLink() {
  return (
    <div className="auth-card">
      <h2>This link has expired</h2>
      <p className="sub">
        Reset links work once and only for a short time. Ask for a new one and use it
        straight away.
      </p>
      <div className="auth-actions">
        <Link className="btn btn--solid" to="/forgot-password">
          Send a new link<span className="arw">&rarr;</span>
        </Link>
      </div>
    </div>
  )
}

function ResetPassword() {
  const { configured, loading, user, updatePassword } = useAuth()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(false)
  const [brokenLink] = useState(() => linkError('/reset-password'))

  if (!configured) {
    return (
      <AuthShell title="Choose a new password.">
        <NotConfigured />
      </AuthShell>
    )
  }
  if (loading) return <AuthLoading />

  if (done) {
    return (
      <AuthShell title="Password updated." lead="You are signed in.">
        <div className="auth-card">
          <h2>All set</h2>
          <p className="sub">Your new password is saved. Use it next time you sign in.</p>
          <div className="auth-actions">
            <Link className="btn btn--solid" to="/dashboard">
              Go to My learning<span className="arw">&rarr;</span>
            </Link>
          </div>
        </div>
      </AuthShell>
    )
  }

  if (brokenLink || !user) {
    return (
      <AuthShell title="Choose a new password.">
        <ExpiredLink />
      </AuthShell>
    )
  }

  async function onSubmit(event) {
    event.preventDefault()
    setFormError('')
    const found = {}
    if (password.length < PASSWORD_MIN) found.password = `Please use at least ${PASSWORD_MIN} characters.`
    if (confirm !== password) found.confirm = 'The two passwords do not match.'
    setErrors(found)
    if (Object.keys(found).length) return

    setBusy(true)
    const { error } = await updatePassword(password)
    setBusy(false)
    if (error) {
      setFormError(friendlyAuthError(error))
      return
    }
    setDone(true)
  }

  return (
    <AuthShell title="Choose a new password." lead="Pick something you have not used here before.">
      <div className="auth-card">
        <h2>New password</h2>
        <p className="sub">
          For <strong>{user.email}</strong>
        </p>

        {formError ? <Notice tone="error">{formError}</Notice> : null}

        <form className="auth-form" onSubmit={onSubmit} noValidate>
          <PasswordField
            label="New password"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={errors.password}
            hint={`At least ${PASSWORD_MIN} characters.`}
          />
          <PasswordField
            label="Type it again"
            autoComplete="new-password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            error={errors.confirm}
          />
          <button type="submit" className="btn btn--solid auth-submit" disabled={busy}>
            {busy ? 'Saving…' : 'Save new password'}
          </button>
        </form>
      </div>
    </AuthShell>
  )
}

export default ResetPassword
