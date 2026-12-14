/**
 * EMAIL CONFIRMATION  —  /auth/callback?next=/somewhere
 *
 * The confirmation email links here. Supabase reads the sign-in from the
 * address, and the person goes straight on: to the course they were looking
 * at (`next`), else admins to the admin dashboard and students to My
 * learning (which greets a new student with "Getting started").
 * If the link did not work, we say why in plain words and what to do.
 */

import { Link, Navigate, useSearchParams } from 'react-router-dom'
import { useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { linkError } from '../../lib/supabase'
import { friendlyAuthError, landingPath, safeNext } from '../../lib/authMessages'
import { AuthLoading, AuthShell, NotConfigured } from '../../components/auth/AuthParts'
import { useT } from '../../i18n/index.jsx'

function AuthCallback() {
  const { configured, loading, user, isAdmin, profileLoading } = useAuth()
  const { t } = useT()
  const [params] = useSearchParams()
  const nextParam = params.get('next')
  const next = safeNext(nextParam, '')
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
    const to = landingPath({ nextParam, isAdmin, profileLoading })
    return to ? <Navigate to={to} replace /> : <AuthLoading label={t('portal.callback.loading')} />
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
          <Link className="btn btn--solid" to={next ? `/signin?next=${encodeURIComponent(next)}` : '/signin'}>
            {t('portal.signIn')}<span className="arw">&rarr;</span>
          </Link>
        </div>
      </div>
    </AuthShell>
  )
}

export default AuthCallback
