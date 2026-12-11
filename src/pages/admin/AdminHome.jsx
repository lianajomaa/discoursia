/**
 * ADMIN  —  /admin
 *
 * Placeholder until the admin dashboard is built (phase 4 of
 * docs/backend-plan.md). Only admins reach this page.
 */

import { Link } from 'react-router-dom'
import { AuthShell } from '../../components/auth/AuthParts'

function AdminHome() {
  return (
    <AuthShell eyebrow="Admin" title="Admin dashboard." lead="Coming next.">
      <div className="auth-card">
        <h2>Being built</h2>
        <p className="sub">
          Students, plans, messages and the course editor will live here. Your account
          already has admin rights.
        </p>
        <div className="auth-actions">
          <Link className="btn btn--ghost" to="/dashboard">
            Go to My learning
          </Link>
        </div>
      </div>
    </AuthShell>
  )
}

export default AdminHome
