/**
 * SIGN UP  —  /signup
 *
 * Name, email, password and track (student or professional). Supabase sends
 * a confirmation email; the account works only after that link is opened.
 * Every new account is a student: the role is set by the database, never here.
 */

import { useState } from 'react'
import { Link, Navigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { friendlyAuthError, looksLikeEmail, PASSWORD_MIN, safeNext } from '../../lib/authMessages'
import {
  AuthLoading,
  AuthShell,
  Field,
  NotConfigured,
  Notice,
  PasswordField,
} from '../../components/auth/AuthParts'
import CheckEmail from './CheckEmail'

const TRACKS = [
  { id: 'student', label: 'Student', sub: 'At university' },
  { id: 'professional', label: 'Professional', sub: 'At work' },
]

function validate({ fullName, email, password }) {
  const errors = {}
  if (!fullName.trim()) errors.fullName = 'Please enter your name. It appears on your certificates.'
  else if (fullName.trim().length > 120) errors.fullName = 'Please keep your name under 120 characters.'
  if (!looksLikeEmail(email)) errors.email = 'Please enter a valid email address.'
  if (password.length < PASSWORD_MIN) {
    errors.password = `Please use at least ${PASSWORD_MIN} characters.`
  }
  return errors
}

function SignUp() {
  const { configured, loading, user, signUp } = useAuth()
  const [params] = useSearchParams()
  const nextParam = params.get('next')
  const next = safeNext(nextParam)

  const [form, setForm] = useState({ fullName: '', email: '', password: '', track: 'student' })
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [busy, setBusy] = useState(false)
  const [sentTo, setSentTo] = useState('')

  const set = (key) => (event) => setForm((f) => ({ ...f, [key]: event.target.value }))

  if (!configured) {
    return (
      <AuthShell title="Create your account." lead="Save your progress and earn certificates.">
        <NotConfigured />
      </AuthShell>
    )
  }
  if (loading) return <AuthLoading />
  if (user) return <Navigate to={next} replace />

  if (sentTo) {
    return (
      <AuthShell title="Check your email." lead="One last step to finish creating your account.">
        <CheckEmail email={sentTo} next={nextParam ? next : ''} onRestart={() => setSentTo('')} />
      </AuthShell>
    )
  }

  async function onSubmit(event) {
    event.preventDefault()
    setFormError('')
    const found = validate(form)
    setErrors(found)
    if (Object.keys(found).length) return

    setBusy(true)
    const { error } = await signUp({ ...form, next: nextParam ? next : '' })
    setBusy(false)

    if (error) {
      setFormError(friendlyAuthError(error))
      return
    }
    // If email confirmation were off, Supabase would sign them straight in
    // and the redirect above takes over. With it on, ask them to check email.
    setSentTo(form.email.trim())
  }

  return (
    <AuthShell
      title="Create your account."
      lead="Save your progress, pick up where you left off, and earn certificates."
    >
      <div className="auth-card">
        <h2>Sign up</h2>
        <p className="sub">It takes a minute. We will email you a link to confirm.</p>

        {formError ? <Notice tone="error">{formError}</Notice> : null}

        <form className="auth-form" onSubmit={onSubmit} noValidate>
          <Field
            label="Full name"
            autoComplete="name"
            value={form.fullName}
            onChange={set('fullName')}
            error={errors.fullName}
            maxLength={120}
            hint="As you would like it on your certificates."
          />
          <Field
            label="Email address"
            type="email"
            autoComplete="email"
            inputMode="email"
            value={form.email}
            onChange={set('email')}
            error={errors.email}
          />
          <PasswordField
            autoComplete="new-password"
            value={form.password}
            onChange={set('password')}
            error={errors.password}
            hint={`At least ${PASSWORD_MIN} characters.`}
          />

          <div className="co-field">
            <span id="track-label">I am a</span>
            <div className="choices" role="radiogroup" aria-labelledby="track-label">
              {TRACKS.map((track) => (
                <label
                  key={track.id}
                  className={form.track === track.id ? 'choice is-on' : 'choice'}
                >
                  <input
                    type="radio"
                    name="track"
                    value={track.id}
                    checked={form.track === track.id}
                    onChange={set('track')}
                  />
                  <span className="ck">{track.label}</span>
                  <span className="cs">{track.sub}</span>
                </label>
              ))}
            </div>
          </div>

          <button type="submit" className="btn btn--solid auth-submit" disabled={busy}>
            {busy ? 'Creating your account…' : 'Create account'}
          </button>

          <p className="auth-fine">
            By creating an account you agree to the <Link to="/terms">terms</Link> and the{' '}
            <Link to="/privacy">privacy policy</Link>.
          </p>
        </form>
      </div>

      <p className="auth-alt">
        Already have an account?{' '}
        <Link to={nextParam ? `/signin?next=${encodeURIComponent(next)}` : '/signin'}>Sign in</Link>
      </p>
    </AuthShell>
  )
}

export default SignUp
