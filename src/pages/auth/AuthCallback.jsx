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

function AuthCallback() {
  const { configured, loading, user, profile } = useAuth()
  const [params] = useSearchParams()
  const next = safeNext(params.get('next'))
  const [brokenLink] = useState(() => linkError('/auth/callback'))

  if (!configured) {
    return (
      <AuthShell title="Confirm your email.">
        <NotConfigured />
      </AuthShell>
    )
  }
  if (loading) return <AuthLoading label="Confirming your email…" />

  if (user) {
    const firstName = (profile?.full_name || user.user_metadata?.full_name || '').split(' ')[0]
    return (
      <AuthShell title="Email confirmed." lead="Your account is ready.">
        <div className="auth-card">
          <h2>{firstName ? `Welcome, ${firstName}.` : 'Welcome.'}</h2>
          <p className="sub">You are signed in. Your progress and certificates will be saved here.</p>
          <div className="auth-actions">
            <Link className="btn btn--solid" to={next}>
              {next === '/dashboard' ? 'Go to My learning' : 'Continue'}
              <span className="arw">&rarr;</span>
            </Link>
            <Link className="btn btn--ghost" to="/courses">
              Browse courses
            </Link>
          </div>
        </div>
      </AuthShell>
    )
  }

  return (
    <AuthShell title="Confirm your email.">
      <div className="auth-card">
        <h2>This link did not work</h2>
        <p className="sub">
          {brokenLink
            ? friendlyAuthError({ code: brokenLink.code, message: brokenLink.message })
            : 'The link may have expired or already been used.'}{' '}
          If you have already confirmed your email, simply sign in. Otherwise, sign in and
          we will offer to send a fresh link.
        </p>
        <div className="auth-actions">
          <Link className="btn btn--solid" to="/signin">
            Sign in<span className="arw">&rarr;</span>
          </Link>
        </div>
      </div>
    </AuthShell>
  )
}

export default AuthCallback
