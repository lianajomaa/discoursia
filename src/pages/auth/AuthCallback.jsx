/**
 * EMAIL CONFIRMATION  —  /auth/callback?next=/somewhere
 *
 * The confirmation email links here. Supabase reads the sign-in from the
 * address and we welcome the person, or explain why the link did not work.
 */

import { Link, useSearchParams } from 'react-router-dom'
import { useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { linkError } from '../../lib/supabase'
import { friendlyAuthError, safeNext } from '../../lib/authMessages'
import { AuthLoading, AuthShell, NotConfigured } from '../../components/auth/AuthParts'
import { useT } from '../../i18n/index.jsx'

function AuthCallback() {
  const { configured, loading, user, profile } = useAuth()
  const { t } = useT()
  const [params] = useSearchParams()
  const next = safeNext(params.get('next'))
  const [brokenLink] = useState(() => linkError('/auth/callback'))

  if (!configured) {
    return (
      <AuthShell title={t('portal.callback.title')}>
        <NotConfigured />
      </AuthShell>
    )
  }
  if (loading) return <AuthLoading label={t('portal.callback.loading')} />

  if (user) {
    const firstName = (profile?.full_name || user.user_metadata?.full_name || '').split(' ')[0]
    return (
      <AuthShell title={t('portal.callback.okTitle')} lead={t('portal.callback.okLead')}>
        <div className="auth-card">
          <h2>{firstName ? t('portal.callback.welcomeName', { name: firstName }) : t('portal.callback.welcome')}</h2>
          <p className="sub">{t('portal.callback.okText')}</p>
          <div className="auth-actions">
            <Link className="btn btn--solid" to={next}>
              {next === '/dashboard' ? t('portal.goMyLearning') : t('portal.continue')}
              <span className="arw">&rarr;</span>
            </Link>
            <Link className="btn btn--ghost" to="/courses">
              {t('portal.browseCourses')}
            </Link>
          </div>
        </div>
      </AuthShell>
    )
  }

  return (
    <AuthShell title={t('portal.callback.title')}>
      <div className="auth-card">
        <h2>{t('portal.callback.badH2')}</h2>
        <p className="sub">
          {brokenLink
            ? friendlyAuthError({ code: brokenLink.code, message: brokenLink.message })
            : t('portal.callback.badDefault')}{' '}
          {t('portal.callback.badAfter')}
        </p>
        <div className="auth-actions">
          <Link className="btn btn--solid" to="/signin">
            {t('portal.signIn')}<span className="arw">&rarr;</span>
          </Link>
        </div>
      </div>
    </AuthShell>
  )
}

export default AuthCallback
