/**
 * STUDENTS  —  /admin/students
 * Every account, newest first, with its current plan. Search by name or email.
 * Two tabs: Students | Certificates (Certificates.jsx).
 * ?task=access (from Home, "Give a student access") shows how to do it and
 * puts the cursor in the search box. ?filter=plan opens "With a plan".
 */

import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { UserCheck } from 'lucide-react'
import { AdminTabs } from './SettingsHub'
import { supabase } from '../../lib/supabase'
import { must, shortDate, useAdminQuery } from '../../lib/admin'
import { AdminPage, Card, Empty, Query, Status } from '../../components/admin/AdminUI'
import { useT } from '../../i18n/index.jsx'

const LIMIT = 1000

const FILTERS = [
  ['all', 'admin.students.filter.all'],
  ['plan', 'admin.students.filter.plan'],
  ['free', 'admin.students.filter.free'],
  ['admin', 'admin.students.filter.admin'],
]

async function loadStudents() {
  const [profiles, subscriptions, plans] = await Promise.all([
    supabase
      .from('profiles')
      .select('id, full_name, email, track, role, created_at')
      .order('created_at', { ascending: false })
      .limit(LIMIT),
    supabase.from('subscriptions').select('user_id, plan_id, starts_at, ends_at').eq('status', 'active'),
    supabase.from('plans').select('id, name'),
  ])
  const planName = new Map(must(plans).map((p) => [p.id, p.name]))
  const now = Date.now()
  const current = new Map()
  for (const s of must(subscriptions)) {
    const live = new Date(s.starts_at).getTime() <= now && (!s.ends_at || new Date(s.ends_at).getTime() > now)
    if (live) current.set(s.user_id, { ...s, planName: planName.get(s.plan_id) || s.plan_id })
  }
  return must(profiles).map((p) => ({ ...p, plan: current.get(p.id) || null }))
}

const TABS = [
  { to: '/admin/students', labelKey: 'admin.students.tab.students', end: true },
  { to: '/admin/students/certificates', labelKey: 'admin.students.tab.certificates' },
]

/** Students | Certificates, shared with Certificates.jsx. */
export function StudentsTabs() {
  const { t } = useT()
  return <AdminTabs tabs={TABS} label={t('admin.nav.students')} />
}

function Students() {
  const { t, num } = useT()
  const [params] = useSearchParams()
  const giving = params.get('task') === 'access'
  const query = useAdminQuery('students', loadStudents)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState(() => (FILTERS.some(([v]) => v === params.get('filter')) ? params.get('filter') : 'all'))
  const searchRef = useRef(null)

  // "Give a student access": the next step is finding the student
  useEffect(() => {
    if (giving) searchRef.current?.focus()
  }, [giving])

  const rows = useMemo(() => {
    const list = query.data || []
    const q = search.trim().toLowerCase()
    return list.filter((p) => {
      if (filter === 'plan' && !p.plan) return false
      if (filter === 'free' && p.plan) return false
      if (filter === 'admin' && p.role !== 'admin') return false
      if (!q) return true
      return (p.full_name || '').toLowerCase().includes(q) || (p.email || '').toLowerCase().includes(q)
    })
  }, [query.data, search, filter])

  return (
    <AdminPage title={t('admin.nav.students')} lead={t('admin.students.lead')}>
      <StudentsTabs />
      {giving ? (
        <div className="notice adm-notice adm-hint" role="status">
          <UserCheck size={17} aria-hidden="true" /> {t('admin.students.accessHint')}
        </div>
      ) : null}
      <Card>
        <div className="adm-toolbar">
          <input
            ref={searchRef}
            type="search"
            className="adm-search"
            placeholder={t('admin.students.search')}
            aria-label={t('admin.students.searchLabel')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <div className="adm-chips" role="group" aria-label={t('admin.students.filter')}>
            {FILTERS.map(([value, labelKey]) => (
              <button
                key={value}
                type="button"
                className={filter === value ? 'adm-chip is-on' : 'adm-chip'}
                aria-pressed={filter === value}
                onClick={() => setFilter(value)}
              >
                {t(labelKey)}
              </button>
            ))}
          </div>
        </div>

        <Query query={query} label={t('admin.students.loading')}>
          {(all) =>
            rows.length === 0 ? (
              <Empty>{all.length === 0 ? t('admin.students.emptyAll') : t('admin.students.emptySearch')}</Empty>
            ) : (
              <>
                <ul className="adm-rows">
                  {rows.map((p) => (
                    <li key={p.id}>
                      <Link to={`/admin/students/${p.id}`} className="adm-row-link">
                        <span className="main">
                          <strong>
                            {p.full_name || t('admin.noName')}
                            {p.role === 'admin' ? <Status value="admin">{t('admin.adminBadge')}</Status> : null}
                          </strong>
                          <span>{p.email}</span>
                        </span>
                        <span className="meta">
                          {p.plan ? (
                            <>
                              <Status value="active">{p.plan.planName}</Status>
                              {p.plan.ends_at ? ` ${t('admin.students.until', { date: shortDate(p.plan.ends_at) })}` : ''}
                            </>
                          ) : (
                            t('admin.free')
                          )}
                          <br />
                          {t('admin.joined', { date: shortDate(p.created_at) })}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
                <p className="adm-foot-note">
                  {t(all.length === LIMIT ? 'admin.students.showingLimit' : 'admin.students.showing', {
                    shown: num(rows.length),
                    total: num(all.length),
                    limit: num(LIMIT),
                  })}
                </p>
              </>
            )
          }
        </Query>
      </Card>
    </AdminPage>
  )
}

export default Students
