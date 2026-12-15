/**
 * Wrap routes that need an account. Signed-out visitors go to /signin and
 * come back here afterwards. With `admin`, non-admins see a polite refusal.
 * With `allowPreview` (the lesson and exercise pages), a visitor may stay
 * when the lesson in the address is a free preview lesson (part 8): the
 * database lets visitors read only those.
 *
 * This is for a smooth experience only. The real protection is in the
 * database: without a signed-in account (or the admin role) it returns
 * nothing, whatever the browser shows.
 */

import { Link, Navigate, Outlet, useLocation, useParams } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useCatalog } from '../../context/CatalogContext'
import { getLesson } from '../../lib/courseHelpers'
import { AuthLoading, AuthShell } from './AuthParts'
import { useT } from '../../i18n/index.jsx'

function RequireAuth({ admin = false, allowPreview = false, children }) {
  const { configured, loading, user, profileLoading, isAdmin } = useAuth()
  const { t } = useT()
  const location = useLocation()
  const { slug, lessonId } = useParams()
  const { getCourse } = useCatalog()

  if (loading) return <AuthLoading />

  if (!user && allowPreview && configured) {
    const course = slug ? getCourse(slug) : null
    const lesson = course && lessonId ? getLesson(course, lessonId) : null
    if (lesson?.isPreview && course.status === 'published') return children ?? <Outlet />
  }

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
