/**
 * SETTINGS  —  /admin/settings
 * One page with four tabs: Plans and prices, Site settings, Admins and
 * Payments. Each tab is its own address (/admin/settings/plans …) and its
 * page shows below the tabs, without a second big title.
 */

import { NavLink, Outlet } from 'react-router-dom'
import { AdminPage } from '../../components/admin/AdminUI'
import { useT } from '../../i18n/index.jsx'

const TABS = [
  { to: '/admin/settings/plans', labelKey: 'admin.nav.plans' },
  { to: '/admin/settings/site', labelKey: 'admin.nav.siteSettings' },
  { to: '/admin/settings/admins', labelKey: 'admin.nav.admins' },
  { to: '/admin/settings/payments', labelKey: 'admin.nav.payments' },
]

/** Tabs as links; the one for the open page is marked. */
export function AdminTabs({ tabs, label }) {
  const { t } = useT()
  return (
    <nav className="adm-tabs" aria-label={label}>
      {tabs.map((tab) => (
        <NavLink
          key={tab.to}
          to={tab.to}
          end={tab.end}
          className={({ isActive }) => (isActive ? 'adm-tab is-active' : 'adm-tab')}
        >
          {t(tab.labelKey)}
        </NavLink>
      ))}
    </nav>
  )
}

/** The top of one settings tab: a short line and, if any, its buttons. */
export function SettingsSection({ lead, actions, children }) {
  return (
    <div className="adm-subpage">
      {lead || actions ? (
        <div className="adm-subhead">
          {lead ? <p>{lead}</p> : <span />}
          {actions ? <div className="adm-head-actions">{actions}</div> : null}
        </div>
      ) : null}
      {children}
    </div>
  )
}

function SettingsHub() {
  const { t } = useT()
  return (
    <AdminPage title={t('admin.nav.settings')} lead={t('admin.settingsHub.lead')}>
      <AdminTabs tabs={TABS} label={t('admin.nav.settings')} />
      <Outlet />
    </AdminPage>
  )
}

export default SettingsHub
