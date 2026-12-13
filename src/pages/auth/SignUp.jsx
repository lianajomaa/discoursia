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
import { useT } from '../../i18n/index.jsx'

const TRACKS = [
  { id: 'student', labelKey: 'portal.track.student', subKey: 'portal.track.studentSub' },
  { id: 'professional', labelKey: 'portal.track.professional', subKey: 'portal.track.professionalSub' },
]

function validate({ fullName, email, password }, t) {
  const errors = {}
  if (!fullName.trim()) errors.fullName = t('portal.err.name')
  else if (fullName.trim().length > 120) errors.fullName = t('portal.err.nameLong')
  if (!looksLikeEmail(email)) errors.email = t('portal.err.email')
  if (password.length < PASSWORD_MIN) {
    errors.password = t('portal.err.passwordMin', { n: PASSWORD_MIN })
  }
  return errors
}

function SignUp() {
  const { configured, loading, user, signUp } = useAuth()
  const { t, tr } = useT()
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
      <AuthShell title={t('portal.signup.title')} lead={t('portal.signup.leadOff')}>
        <NotConfigured />
      </AuthShell>
    )
  }
  if (loading) return <AuthLoading />
  if (user) return <Navigate to={next} replace />

  if (sentTo) {
    return (
      <AuthShell title={t('portal.checkTitle')} lead={t('portal.signup.checkLead')}>
        <CheckEmail email={sentTo} next={nextParam ? next : ''} onRestart={() => setSentTo('')} />
      </AuthShell>
    )
  }

  async function onSubmit(event) {
    event.preventDefault()
    setFormError('')
    const found = validate(form, t)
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
      title={t('portal.signup.title')}
      lead={t('portal.signup.lead')}
    >
      <div className="auth-card">
        <h2>{t('portal.signup.h2')}</h2>
        <p className="sub">{t('portal.signup.sub')}</p>

        {formError ? <Notice tone="error">{formError}</Notice> : null}

        <form className="auth-form" onSubmit={onSubmit} noValidate>
          <Field
            label={t('portal.field.fullName')}
            autoComplete="name"
            value={form.fullName}
            onChange={set('fullName')}
            error={errors.fullName}
            maxLength={120}
            hint={t('portal.signup.nameHint')}
          />
          <Field
            label={t('portal.field.email')}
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
            hint={t('portal.pw.hintMin', { n: PASSWORD_MIN })}
          />

          <div className="co-field">
            <span id="track-label">{t('portal.signup.iAm')}</span>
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
                  <span className="ck">{t(track.labelKey)}</span>
                  <span className="cs">{t(track.subKey)}</span>
                </label>
              ))}
            </div>
          </div>

          <button type="submit" className="btn btn--solid auth-submit" disabled={busy}>
            {busy ? t('portal.signup.busy') : t('portal.signup.submit')}
          </button>

          <p className="auth-fine">
            {tr('portal.signup.fine', {
              terms: <Link to="/terms">{t('portal.signup.terms')}</Link>,
              privacy: <Link to="/privacy">{t('portal.signup.privacy')}</Link>,
            })}
          </p>
        </form>
      </div>

      <p className="auth-alt">
        {t('portal.haveAccount')}{' '}
        <Link to={nextParam ? `/signin?next=${encodeURIComponent(next)}` : '/signin'}>{t('portal.signIn')}</Link>
      </p>
    </AuthShell>
  )
}

export default SignUp
