/**
 * ADMIN LAYOUT  —  everything under /admin
 *
 * A sidebar in three groups (Business, Content, Settings) and the page
 * beside it. On phones the sidebar folds into a "Menu" button above the
 * page. Only admins reach this (RequireAuth admin in App.jsx); the
 * database checks admin rights again on every read and write.
 */

import { useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { ChevronDown } from 'lucide-react'
import { AdminProvider } from '../../components/admin/AdminUI'
import { useT } from '../../i18n/index.jsx'

const GROUPS = [
  {
    labelKey: 'admin.nav.business',
    links: [
      { to: '/admin', labelKey: 'admin.nav.overview', end: true },
      { to: '/admin/students', labelKey: 'admin.nav.students' },
      { to: '/admin/messages', labelKey: 'admin.nav.messages' },
      { to: '/admin/payments', labelKey: 'admin.nav.payments' },
    ],
  },
  {
    labelKey: 'admin.nav.content',
    links: [{ to: '/admin/courses', labelKey: 'admin.nav.courses' }],
  },
  {
    labelKey: 'admin.nav.settings',
    links: [
      { to: '/admin/plans', labelKey: 'admin.nav.plans' },
      { to: '/admin/settings', labelKey: 'admin.nav.siteSettings' },
      { to: '/admin/admins', labelKey: 'admin.nav.admins' },
    ],
  },
]

/** The key of the sidebar link that matches the page. */
function currentLabel(pathname) {
  let best = 'admin.nav.overview'
  let length = 0
  for (const group of GROUPS) {
    for (const link of group.links) {
      const match = link.end ? pathname === link.to : pathname.startsWith(link.to)
      if (match && link.to.length > length) {
        best = link.labelKey
        length = link.to.length
      }
    }
  }
  return best
}

function AdminLayout() {
  const { pathname } = useLocation()
  const { t } = useT()
  // the phone menu closes when the page changes (remembered per page)
  const [openOn, setOpenOn] = useState(null)
  const open = openOn === pathname

  return (
    <AdminProvider>
      <div className="adm">
        <div className="wrap adm-grid">
          <aside className="adm-side">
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
              {GROUPS.map((group) => (
                <div key={group.labelKey} className="adm-group">
                  <p>{t(group.labelKey)}</p>
                  {group.links.map((link) => (
                    <NavLink
                      key={link.to}
                      to={link.to}
                      end={link.end}
                      className={({ isActive }) => (isActive ? 'adm-link is-active' : 'adm-link')}
                    >
                      {t(link.labelKey)}
                    </NavLink>
                  ))}
                </div>
              ))}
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
