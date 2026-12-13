/**
 * Wrap routes that need an account. Signed-out visitors go to /signin and
 * come back here afterwards. With `admin`, non-admins see a polite refusal.
 *
 * This is for a smooth experience only. The real protection is in the
 * database: without a signed-in account (or the admin role) it returns
 * nothing, whatever the browser shows.
 */

import { Link, Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { AuthLoading, AuthShell } from './AuthParts'
import { useT } from '../../i18n/index.jsx'

function RequireAuth({ admin = false, children }) {
  const { loading, user, profileLoading, isAdmin } = useAuth()
  const { t } = useT()
  const location = useLocation()

  if (loading) return <AuthLoading />

  if (!user) {
    const here = `${location.pathname}${location.search}`
    return <Navigate to={`/signin?next=${encodeURIComponent(here)}`} replace />
  }

  if (admin) {
    if (profileLoading) return <AuthLoading />
    if (!isAdmin) {
      return (
        <AuthShell eyebrow={t('portal.noAdmin.eyebrow')} title={t('portal.noAdmin.title')}>
          <div className="auth-card">
            <h2>{t('portal.noAdmin.h2')}</h2>
            <p className="sub">{t('portal.noAdmin.text')}</p>
            <div className="auth-actions">
              <Link className="btn btn--solid" to="/dashboard">
                {t('portal.goMyLearning')}<span className="arw">&rarr;</span>
              </Link>
            </div>
          </div>
        </AuthShell>
      )
    }
  }

  return children ?? <Outlet />
}

export default RequireAuth
