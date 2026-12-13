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
import { useT } from '../../i18n/index.jsx'

function SignIn() {
  const { configured, loading, user, signIn } = useAuth()
  const { t } = useT()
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
      <AuthShell title={t('portal.signin.title')} lead={t('portal.signin.leadOff')}>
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
    if (!looksLikeEmail(email)) found.email = t('portal.err.email')
    if (!password) found.password = t('portal.err.password')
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
    <AuthShell title={t('portal.signin.title')} lead={t('portal.signin.lead')}>
      <div className="auth-card">
        <h2>{t('portal.signIn')}</h2>
        {nextParam ? (
          <p className="sub">{t('portal.signin.needed')}</p>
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
                  {resender.wait > 0 ? t('portal.resend.sentWait', { s: resender.wait }) : t('portal.resend.button')}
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
            label={t('portal.field.email')}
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
            aside={<Link to="/forgot-password">{t('portal.signin.forgot')}</Link>}
          />
          <button type="submit" className="btn btn--solid auth-submit" disabled={busy}>
            {busy ? t('portal.signin.busy') : t('portal.signIn')}
          </button>
        </form>
      </div>

      <p className="auth-alt">
        {t('portal.signin.new')} <Link to={`/signup${carry}`}>{t('portal.signin.create')}</Link>
      </p>
    </AuthShell>
  )
}

export default SignIn
