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

const GROUPS = [
  {
    label: 'Business',
    links: [
      { to: '/admin', label: 'Overview', end: true },
      { to: '/admin/students', label: 'Students' },
      { to: '/admin/messages', label: 'Messages' },
      { to: '/admin/payments', label: 'Payments' },
    ],
  },
  {
    label: 'Content',
    links: [{ to: '/admin/courses', label: 'Courses' }],
  },
  {
    label: 'Settings',
    links: [
      { to: '/admin/plans', label: 'Plans and prices' },
      { to: '/admin/settings', label: 'Site settings' },
      { to: '/admin/admins', label: 'Admins' },
    ],
  },
]

function currentLabel(pathname) {
  let best = 'Overview'
  let length = 0
  for (const group of GROUPS) {
    for (const link of group.links) {
      const match = link.end ? pathname === link.to : pathname.startsWith(link.to)
      if (match && link.to.length > length) {
        best = link.label
        length = link.to.length
      }
    }
  }
  return best
}

function AdminLayout() {
  const { pathname } = useLocation()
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
                <small>Admin</small>
                {currentLabel(pathname)}
              </span>
              <ChevronDown size={16} aria-hidden="true" />
            </button>

            <nav className={open ? 'adm-nav is-open' : 'adm-nav'} aria-label="Admin">
              {GROUPS.map((group) => (
                <div key={group.label} className="adm-group">
                  <p>{group.label}</p>
                  {group.links.map((link) => (
                    <NavLink
                      key={link.to}
                      to={link.to}
                      end={link.end}
                      className={({ isActive }) => (isActive ? 'adm-link is-active' : 'adm-link')}
                    >
                      {link.label}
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
