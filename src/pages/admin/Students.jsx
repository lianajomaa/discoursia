/**
 * STUDENTS  —  /admin/students
 * Every account, newest first, with its current plan. Search by name or email.
 */

import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { must, shortDate, useAdminQuery } from '../../lib/admin'
import { AdminPage, Card, Empty, Query, Status } from '../../components/admin/AdminUI'

const LIMIT = 1000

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

function Students() {
  const query = useAdminQuery('students', loadStudents)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')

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
    <AdminPage title="Students" lead="Open a student to see their progress, or to give or end a plan.">
      <Card>
        <div className="adm-toolbar">
          <input
            type="search"
            className="adm-search"
            placeholder="Search by name or email"
            aria-label="Search students"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <div className="adm-chips" role="group" aria-label="Filter">
            {[
              ['all', 'Everyone'],
              ['plan', 'With a plan'],
              ['free', 'Free'],
              ['admin', 'Admins'],
            ].map(([value, label]) => (
              <button
                key={value}
                type="button"
                className={filter === value ? 'adm-chip is-on' : 'adm-chip'}
                aria-pressed={filter === value}
                onClick={() => setFilter(value)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <Query query={query} label="Loading students…">
          {(all) =>
            rows.length === 0 ? (
              <Empty>{all.length === 0 ? 'No one has signed up yet.' : 'No one matches that search.'}</Empty>
            ) : (
              <>
                <ul className="adm-rows">
                  {rows.map((p) => (
                    <li key={p.id}>
                      <Link to={`/admin/students/${p.id}`} className="adm-row-link">
                        <span className="main">
                          <strong>
                            {p.full_name || 'No name yet'}
                            {p.role === 'admin' ? <Status value="admin">Admin</Status> : null}
                          </strong>
                          <span>{p.email}</span>
                        </span>
                        <span className="meta">
                          {p.plan ? (
                            <>
                              <Status value="active">{p.plan.planName}</Status>
                              {p.plan.ends_at ? ` until ${shortDate(p.plan.ends_at)}` : ''}
                            </>
                          ) : (
                            'Free'
                          )}
                          <br />
                          Joined {shortDate(p.created_at)}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
                <p className="adm-foot-note">
                  Showing {rows.length} of {all.length}
                  {all.length === LIMIT ? ` (the newest ${LIMIT} accounts)` : ''}.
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
