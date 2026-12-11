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

function RequireAuth({ admin = false, children }) {
  const { loading, user, profileLoading, isAdmin } = useAuth()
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
        <AuthShell eyebrow="Admin" title="This area is for the Discoursia team.">
          <div className="auth-card">
            <h2>No access</h2>
            <p className="sub">Your account does not have admin rights.</p>
            <div className="auth-actions">
              <Link className="btn btn--solid" to="/dashboard">
                Go to My learning<span className="arw">&rarr;</span>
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
