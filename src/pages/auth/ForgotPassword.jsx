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
import { useT } from '../../i18n/index.jsx'

function ForgotPassword() {
  const { configured, user, sendPasswordReset } = useAuth()
  const { t, tr } = useT()
  // signed in (from the Account page): their email is already filled in
  const [email, setEmail] = useState(() => user?.email || '')
  const [error, setError] = useState('')
  const [formError, setFormError] = useState('')
  const [busy, setBusy] = useState(false)
  const [sentTo, setSentTo] = useState('')

  if (!configured) {
    return (
      <AuthShell title={t('portal.forgot.title')}>
        <NotConfigured />
      </AuthShell>
    )
  }

  async function onSubmit(event) {
    event.preventDefault()
    setFormError('')
    if (!looksLikeEmail(email)) {
      setError(t('portal.err.email'))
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
      <AuthShell title={t('portal.checkTitle')} lead={t('portal.forgot.sentLead')}>
        <div className="auth-card">
          <h2>{t('portal.forgot.sentH2')}</h2>
          <p className="sub">
            {tr('portal.forgot.sentText', { email: <strong>{sentTo}</strong> })}
          </p>
          <div className="auth-actions">
            <Link className="btn btn--ghost" to="/signin">
              {t('portal.forgot.back')}
            </Link>
          </div>
          <p className="auth-alt" style={{ marginTop: '18px' }}>
            {t('portal.forgot.nothing')}{' '}
            <button type="button" className="auth-link" onClick={() => setSentTo('')}>
              {t('common.tryAgain')}
            </button>
          </p>
        </div>
      </AuthShell>
    )
  }

  return (
    <AuthShell title={t('portal.forgot.title')} lead={t('portal.forgot.lead')}>
      <div className="auth-card">
        <h2>{t('portal.forgot.h2')}</h2>
        <p className="sub">{t('portal.forgot.sub')}</p>

        {formError ? <Notice tone="error">{formError}</Notice> : null}

        <form className="auth-form" onSubmit={onSubmit} noValidate>
          <Field
            label={t('portal.field.email')}
            type="email"
            autoComplete="email"
            inputMode="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={error}
          />
          <button type="submit" className="btn btn--solid auth-submit" disabled={busy}>
            {busy ? t('portal.forgot.busy') : t('portal.forgot.submit')}
          </button>
        </form>
      </div>

      <p className="auth-alt">
        {t('portal.forgot.remembered')} <Link to="/signin">{t('portal.signIn')}</Link>
      </p>
    </AuthShell>
  )
}

export default ForgotPassword
