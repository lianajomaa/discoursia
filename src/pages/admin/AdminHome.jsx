/**
 * ADMIN OVERVIEW  —  /admin
 * Everything comes from admin_analytics(range) in the database (admins only).
 * Before update 004 is run the function does not exist yet: the page then
 * shows dashes and empty states instead of an error.
 */

import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Award, CircleCheck, Mail, RefreshCw, UserPlus } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../context/AuthContext'
import { shortDate, useAdminQuery } from '../../lib/admin'
import { AdminPage, Card, Empty, Loading } from '../../components/admin/AdminUI'
import { Bars, Donut, LineChart, Sparkline } from '../../components/admin/Charts'
import CountUp from '../../components/academy/CountUp'

const RANGES = [
  { id: '7d', label: '7 days', long: 'the last 7 days', before: 'the 7 days before' },
  { id: '30d', label: '30 days', long: 'the last 30 days', before: 'the 30 days before' },
  { id: '12m', label: '12 months', long: 'the last 12 months', before: 'the 12 months before' },
]

const TILES = [
  { key: 'students', label: 'Students', to: '/admin/students' },
  { key: 'paid_plans', label: 'Active paid plans', to: '/admin/payments' },
  { key: 'lessons_completed', label: 'Lessons completed' },
  { key: 'certificates', label: 'Certificates issued' },
]

const FUNNEL = [
  { step: 'signed_up', label: 'Signed up' },
  { step: 'started', label: 'Started a course' },
  { step: 'module_one', label: 'Finished module 1' },
  { step: 'passed_final', label: 'Passed the final assessment' },
  { step: 'certificate', label: 'Earned a certificate' },
]

// One blue from light to dark, in plan order (cheapest lightest).
const PLAN_SHADES = ['#C3D2EC', '#7C9BD0', '#3F5B96', '#232942']
const PLAN_ORDER = ['free', 'basic-student', 'pro-student', 'premium-student']

const ACTIVITY = {
  signup: { Icon: UserPlus, text: (a) => <><strong>{a.who}</strong> signed up</> },
  check_passed: { Icon: CircleCheck, text: (a) => <><strong>{a.who}</strong> passed the check in “{a.what}”</> },
  certificate: { Icon: Award, text: (a) => <><strong>{a.who}</strong> earned a certificate for {a.what}</> },
  message: { Icon: Mail, text: (a) => <><strong>{a.who}</strong> sent a message{a.what ? `: ${a.what}` : ''}</> },
}

// What the page shows before update 004 has been run.
const NOT_READY = {
  pending: true,
  tiles: {},
  weekly_signups: [],
  by_plan: [],
  funnel: [],
  top_lessons: [],
  newest_students: [],
  activity: [],
}

function isMissingFunction(error) {
  return error?.code === 'PGRST202' || error?.code === '42883' || /admin_analytics/.test(error?.message || '')
}

async function loadAnalytics(range) {
  const { data, error } = await supabase.rpc('admin_analytics', { p_range: range })
  if (error) {
    if (isMissingFunction(error)) return NOT_READY
    throw error
  }
  return data
}

function greeting() {
  const h = new Date().getHours()
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'
}

const weekLabel = (iso) =>
  new Date(`${iso}T12:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })

function AdminHome() {
  const { profile } = useAuth()
  const [range, setRange] = useState('30d')
  const query = useAdminQuery(`analytics-${range}`, () => loadAnalytics(range))
  const r = RANGES.find((x) => x.id === range)
  const first = (profile?.full_name || '').trim().split(/\s+/)[0]

  return (
    <AdminPage
      title={`${greeting()}${first ? `, ${first}` : ''}.`}
      lead={`Showing ${r.long}, compared with ${r.before}.`}
      actions={
        <div className="an-range" role="group" aria-label="Period">
          {RANGES.map((x) => (
            <button key={x.id} type="button" aria-pressed={range === x.id} onClick={() => setRange(x.id)}>
              {x.label}
            </button>
          ))}
        </div>
      }
    >
      {query.status === 'error' ? (
        <div className="notice notice--error adm-notice" role="alert">
          The numbers could not load. <button type="button" className="adm-textlink" onClick={query.reload}>Try again</button>
        </div>
      ) : null}
      {query.data?.pending ? (
        <div className="notice adm-notice">The charts fill in once update 004 has been run in Supabase.</div>
      ) : null}
      {query.status === 'loading' && !query.data ? <Loading label="Loading numbers…" /> : null}
      {query.data || query.status === 'error' ? (
        <Overview data={query.data || NOT_READY} range={r} onRefresh={query.reload} refreshing={query.status === 'loading'} />
      ) : null}
    </AdminPage>
  )
}

function Overview({ data, range, onRefresh, refreshing }) {
  const plans = PLAN_ORDER.map((id, i) => {
    const row = data.by_plan.find((p) => p.plan_id === id)
    return { key: id, label: row?.name || id, value: row?.count || 0, color: PLAN_SHADES[i] }
  })
  // plans not in the usual four (made later in admin) still count
  data.by_plan
    .filter((p) => !PLAN_ORDER.includes(p.plan_id))
    .forEach((p) => plans.push({ key: p.plan_id, label: p.name, value: p.count, color: '#5A7FBF' }))
  const signedUp = data.funnel.find((f) => f.step === 'signed_up')?.count || 0

  return (
    <div className="an">
      <div className="an-tiles">
        {TILES.map((tile) => {
          const t = data.tiles[tile.key]
          const body = (
            <>
              <span className="an-tile-label">{tile.label}</span>
              <span className="an-tile-n">{t ? <CountUp key={t.total} to={t.total} /> : '–'}</span>
              <Sparkline values={t?.trend || []} label={`${tile.label}, trend over ${range.long}`} />
              <span className={`an-change${t?.period > 0 ? ' is-up' : ''}`}>
                {t ? (
                  <>
                    {t.period > 0 ? `+${t.period}` : 'No change'} <span>in {range.long.replace('the last ', '')}</span>
                    <em>{t.previous} in {range.before}</em>
                  </>
                ) : (
                  '–'
                )}
              </span>
            </>
          )
          return tile.to ? (
            <Link key={tile.key} to={tile.to} className="an-tile is-link">
              {body}
            </Link>
          ) : (
            <div key={tile.key} className="an-tile">
              {body}
            </div>
          )
        })}
      </div>

      <div className="an-row is-wide">
        <Card title="New students per week" lead="The last 12 weeks, Sunday to Saturday.">
          <LineChart
            points={(data.weekly_signups.length
              ? data.weekly_signups
              : Array.from({ length: 12 }, (_, i) => ({ week: `w${i}`, count: 0, blank: true }))
            ).map((w) => ({ key: w.week, week: w.week, value: w.count, blank: w.blank }))}
            formatLabel={(p) => (p.blank ? '' : weekLabel(p.week))}
            formatTip={(p) => (
              <>
                <strong>{p.value}</strong> {p.value === 1 ? 'student' : 'students'}
                <span>{p.blank ? '' : `Week of ${weekLabel(p.week)}`}</span>
              </>
            )}
            emptyText="No sign-ups in the last 12 weeks yet."
            tableCaption="New students per week"
            labels={{ aria: 'Line chart of new students per week for the last 12 weeks' }}
          />
        </Card>
        <Card title="Students by plan" lead="Each student's current plan.">
          <Donut
            slices={plans}
            totalLabel="students"
            emptyText="No students yet."
            formatPercent={(p) => `${p}%`}
          />
        </Card>
      </div>

      <div className="an-row">
        <Card title="Where students stop" lead="Every student so far, step by step.">
          <Bars
            max={signedUp || 1}
            emptyText="No students yet."
            rows={
              data.funnel.length
                ? FUNNEL.map((f) => {
                    const n = data.funnel.find((x) => x.step === f.step)?.count || 0
                    return { key: f.step, label: f.label, value: n, note: `${signedUp ? Math.round((n / signedUp) * 100) : 0}%` }
                  })
                : []
            }
          />
        </Card>
        <Card title="Most opened lessons" lead="All time, from lesson views.">
          <Bars
            emptyText="No lesson has been opened yet."
            rows={data.top_lessons.map((l) => ({
              key: l.id,
              label: l.title,
              value: l.opens,
              sub: `${l.course_title} · ${l.students} ${l.students === 1 ? 'student' : 'students'}`,
            }))}
          />
        </Card>
      </div>

      <Card
        title="Newest students"
        actions={
          <Link className="adm-textlink" to="/admin/students">
            All students &rarr;
          </Link>
        }
      >
        {data.newest_students.length ? (
          <div className="an-table-wrap" tabIndex={0} role="region" aria-label="Newest students">
            <table className="an-table">
              <thead>
                <tr>
                  <th scope="col">Student</th>
                  <th scope="col">Plan</th>
                  <th scope="col">Progress</th>
                  <th scope="col">Joined</th>
                </tr>
              </thead>
              <tbody>
                {data.newest_students.map((s) => {
                  const shade = PLAN_ORDER.indexOf(s.plan_id || 'free')
                  return (
                    <tr key={s.id}>
                      <td>
                        <Link to={`/admin/students/${s.id}`} className="an-who">
                          <strong>{s.full_name || 'No name yet'}</strong>
                          <span>{s.email}</span>
                        </Link>
                      </td>
                      <td>
                        <span className={`an-plan is-${shade < 0 ? 'other' : shade}`}>{s.plan_name || 'Free'}</span>
                      </td>
                      <td>
                        <span className="an-prog">
                          <span className="an-prog-bar" aria-hidden="true">
                            <span style={{ width: `${s.progress}%` }} />
                          </span>
                          {s.progress}%
                        </span>
                      </td>
                      <td className="an-date">{shortDate(s.created_at)}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty>No one has signed up yet. New students will appear here.</Empty>
        )}
      </Card>

      <Card
        title="Recent activity"
        actions={
          <button type="button" className="adm-textlink an-refresh" onClick={onRefresh} disabled={refreshing}>
            <RefreshCw size={14} aria-hidden="true" className={refreshing ? 'is-spin' : ''} /> Refresh
          </button>
        }
      >
        {data.activity.length ? (
          <ul className="an-activity">
            {data.activity.map((a) => {
              const kind = ACTIVITY[a.kind] || ACTIVITY.signup
              const to = a.kind === 'message' ? '/admin/messages' : a.user_id ? `/admin/students/${a.user_id}` : null
              const inner = (
                <>
                  <span className={`an-act-icon is-${a.kind}`} aria-hidden="true">
                    <kind.Icon size={15} />
                  </span>
                  <span className="an-act-text">{kind.text(a)}</span>
                  <time dateTime={a.at}>{shortDate(a.at)}</time>
                </>
              )
              return (
                <li key={`${a.kind}-${a.at}-${a.ref_id || a.user_id}`}>
                  {to ? <Link to={to}>{inner}</Link> : <div>{inner}</div>}
                </li>
              )
            })}
          </ul>
        ) : (
          <Empty>Nothing has happened yet. Sign-ups, passed checks, certificates and messages will show here.</Empty>
        )}
      </Card>
    </div>
  )
}

export default AdminHome
