/**
 * ADMIN LAYOUT  —  everything under /admin
 *
 * A sidebar with five items (Home, Courses, Students, Messages, Settings)
 * and a quiet "How to use this dashboard" link, and the page beside it.
 * Messages shows how many new messages are waiting. On phones the sidebar
 * folds into a "Menu" button above the page. Only admins reach this
 * (RequireAuth admin in App.jsx); the database checks admin rights again on
 * every read and write.
 */

import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { ArrowUpRight, ChevronDown, CircleHelp } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { MESSAGES_CHANGED } from '../../lib/admin'
import { AdminProvider } from '../../components/admin/AdminUI'
import { useT } from '../../i18n/index.jsx'

const LINKS = [
  { to: '/admin', labelKey: 'admin.nav.home', end: true },
  { to: '/admin/courses', labelKey: 'admin.nav.courses' },
  { to: '/admin/students', labelKey: 'admin.nav.students' },
  { to: '/admin/messages', labelKey: 'admin.nav.messages', count: true },
  { to: '/admin/settings', labelKey: 'admin.nav.settings' },
]
const HELP = { to: '/admin/help', labelKey: 'admin.nav.help' }

/** The key of the sidebar link that matches the page. */
function currentLabel(pathname) {
  let best = 'admin.nav.home'
  let length = 0
  for (const link of [...LINKS, HELP]) {
    const match = link.end ? pathname === link.to : pathname.startsWith(link.to)
    if (match && link.to.length > length) {
      best = link.labelKey
      length = link.to.length
    }
  }
  return best
}

/** How many messages are still new (a count only, no rows). Null when unknown. */
function useNewMessages(pathname) {
  const [count, setCount] = useState(null)
  const [tick, setTick] = useState(0)

  useEffect(() => {
    const again = () => setTick((n) => n + 1)
    window.addEventListener(MESSAGES_CHANGED, again)
    return () => window.removeEventListener(MESSAGES_CHANGED, again)
  }, [])

  useEffect(() => {
    if (!supabase) return undefined
    let active = true
    supabase
      .from('contact_messages')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'new')
      .then(({ count: n, error }) => active && setCount(error ? null : n ?? 0))
    return () => {
      active = false
    }
  }, [pathname, tick])

  return count
}

function AdminLayout() {
  const { pathname } = useLocation()
  const { t, num } = useT()
  // the phone menu closes when the page changes (remembered per page)
  const [openOn, setOpenOn] = useState(null)
  const open = openOn === pathname
  const newMessages = useNewMessages(pathname)

  const linkClass = ({ isActive }) => (isActive ? 'adm-link is-active' : 'adm-link')

  return (
    <AdminProvider>
      <div className="adm">
        <div className="wrap adm-grid">
          <aside className="adm-side">
            {/* back to the public site; the header's "Admin dashboard" button returns here */}
            <Link className="adm-viewsite" to="/">
              {t('admin.nav.viewSite')}
              <ArrowUpRight size={14} aria-hidden="true" className="adm-viewsite-ic" />
            </Link>
            <button
              type="button"
              className="adm-menu-btn"
              aria-expanded={open}
              onClick={() => setOpenOn(open ? null : pathname)}
            >
              <span>
                <small>{t('admin.nav.label')}</small>
                {t(currentLabel(pathname))}
              </span>
              <ChevronDown size={16} aria-hidden="true" />
            </button>

            <nav className={open ? 'adm-nav is-open' : 'adm-nav'} aria-label={t('admin.nav.label')}>
              <div className="adm-group">
                {LINKS.map((link) => (
                  <NavLink key={link.to} to={link.to} end={link.end} className={linkClass}>
                    <span className="adm-link-row">
                      {t(link.labelKey)}
                      {link.count && newMessages > 0 ? (
                        <span className="adm-nav-count" aria-label={t('admin.nav.newCount', { count: newMessages, n: num(newMessages) })}>
                          {num(newMessages)}
                        </span>
                      ) : null}
                    </span>
                  </NavLink>
                ))}
              </div>
              <NavLink to={HELP.to} className={({ isActive }) => `adm-nav-help${isActive ? ' is-active' : ''}`}>
                <CircleHelp size={15} aria-hidden="true" /> {t(HELP.labelKey)}
              </NavLink>
            </nav>
          </aside>

          <div className="adm-main">
            <Outlet />
          </div>
        </div>
      </div>
    </AdminProvider>
  )
}

export default AdminLayout
