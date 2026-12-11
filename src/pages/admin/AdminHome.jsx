/**
 * ADMIN OVERVIEW  —  /admin
 * The numbers come from admin_stats() in the database (admins only).
 */

import { Link } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { must, shortDate, useAdminQuery } from '../../lib/admin'
import { AdminPage, Card, Empty, Query } from '../../components/admin/AdminUI'

const TILES = [
  { key: 'students', label: 'Students', to: '/admin/students' },
  { key: 'active_plans', label: 'Active plans', to: '/admin/students' },
  { key: 'enrollments', label: 'Enrolments' },
  { key: 'completions', label: 'Courses completed' },
  { key: 'certificates', label: 'Certificates issued' },
  { key: 'new_messages', label: 'New messages', to: '/admin/messages' },
]

function AdminHome() {
  const stats = useAdminQuery('stats', async () => must(await supabase.rpc('admin_stats')))

  return (
    <AdminPage title="Overview" lead="How Discoursia is doing today.">
      <Query query={stats} label="Loading numbers…">
        {(s) => (
          <>
            <div className="adm-tiles">
              {TILES.map((tile) => {
                const body = (
                  <>
                    <span className="n">{Number(s[tile.key] ?? 0).toLocaleString('en-GB')}</span>
                    <span className="l">{tile.label}</span>
                  </>
                )
                return tile.to ? (
                  <Link key={tile.key} to={tile.to} className="adm-tile is-link">
                    {body}
                  </Link>
                ) : (
                  <div key={tile.key} className="adm-tile">
                    {body}
                  </div>
                )
              })}
            </div>

            <Card
              title="Recent sign-ups"
              lead={`${s.signups_7_days ?? 0} in the last 7 days.`}
              actions={
                <Link className="adm-textlink" to="/admin/students">
                  All students &rarr;
                </Link>
              }
            >
              {s.recent_signups?.length ? (
                <ul className="adm-rows">
                  {s.recent_signups.map((p) => (
                    <li key={p.id}>
                      <Link to={`/admin/students/${p.id}`} className="adm-row-link">
                        <span className="main">
                          <strong>{p.full_name || 'No name yet'}</strong>
                          <span>{p.email}</span>
                        </span>
                        <span className="meta">
                          {p.track === 'professional' ? 'Professional' : 'Student'} · {shortDate(p.created_at)}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <Empty>No one has signed up yet.</Empty>
              )}
            </Card>
          </>
        )}
      </Query>
    </AdminPage>
  )
}

export default AdminHome
