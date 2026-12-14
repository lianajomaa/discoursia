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
import { useT } from '../../i18n/index.jsx'

function ExpiredLink() {
  const { t } = useT()
  return (
    <div className="auth-card">
      <h2>{t('portal.reset.expiredH2')}</h2>
      <p className="sub">{t('portal.reset.expiredText')}</p>
      <div className="auth-actions">
        <Link className="btn btn--solid" to="/forgot-password">
          {t('portal.reset.expiredCta')}<span className="arw">&rarr;</span>
        </Link>
      </div>
    </div>
  )
}

function ResetPassword() {
  const { configured, loading, user, isAdmin, updatePassword } = useAuth()
  const { t, tr } = useT()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(false)
  const [brokenLink] = useState(() => linkError('/reset-password'))

  if (!configured) {
    return (
      <AuthShell title={t('portal.reset.title')}>
        <NotConfigured />
      </AuthShell>
    )
  }
  if (loading) return <AuthLoading />

  if (done) {
    return (
      <AuthShell title={t('portal.reset.doneTitle')} lead={t('portal.reset.doneLead')}>
        <div className="auth-card">
          <h2>{t('portal.reset.doneH2')}</h2>
          <p className="sub">{t('portal.reset.doneText')}</p>
          <div className="auth-actions">
            <Link className="btn btn--solid" to={isAdmin ? '/admin' : '/dashboard'}>
              {isAdmin ? t('portal.goAdmin') : t('portal.goMyLearning')}<span className="arw">&rarr;</span>
            </Link>
          </div>
        </div>
      </AuthShell>
    )
  }

  if (brokenLink || !user) {
    return (
      <AuthShell title={t('portal.reset.title')}>
        <ExpiredLink />
      </AuthShell>
    )
  }

  async function onSubmit(event) {
    event.preventDefault()
    setFormError('')
    const found = {}
    if (password.length < PASSWORD_MIN) found.password = t('portal.err.passwordMin', { n: PASSWORD_MIN })
    if (confirm !== password) found.confirm = t('portal.err.mismatch')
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
    <AuthShell title={t('portal.reset.title')} lead={t('portal.reset.lead')}>
      <div className="auth-card">
        <h2>{t('portal.reset.h2')}</h2>
        <p className="sub">
          {tr('portal.reset.for', { email: <strong>{user.email}</strong> })}
        </p>

        {formError ? <Notice tone="error">{formError}</Notice> : null}

        <form className="auth-form" onSubmit={onSubmit} noValidate>
          <PasswordField
            label={t('portal.reset.h2')}
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={errors.password}
            hint={t('portal.pw.hintMin', { n: PASSWORD_MIN })}
          />
          <PasswordField
            label={t('portal.reset.again')}
            autoComplete="new-password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            error={errors.confirm}
          />
          <button type="submit" className="btn btn--solid auth-submit" disabled={busy}>
            {busy ? t('portal.saving') : t('portal.reset.submit')}
          </button>
        </form>
      </div>
    </AuthShell>
  )
}

export default ResetPassword
