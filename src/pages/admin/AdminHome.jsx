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
import { useT } from '../../i18n/index.jsx'

// Each range's words live in the dictionary under admin.home.*.<id>.
const RANGES = ['7d', '30d', '12m']

const TILES = [
  { key: 'students', labelKey: 'admin.home.tile.students', to: '/admin/students' },
  { key: 'paid_plans', labelKey: 'admin.home.tile.paidPlans', to: '/admin/payments' },
  { key: 'lessons_completed', labelKey: 'admin.home.tile.lessons' },
  { key: 'certificates', labelKey: 'admin.home.tile.certificates' },
]

const FUNNEL = [
  { step: 'signed_up', labelKey: 'admin.home.funnel.signedUp' },
  { step: 'started', labelKey: 'admin.home.funnel.started' },
  { step: 'module_one', labelKey: 'admin.home.funnel.moduleOne' },
  { step: 'passed_final', labelKey: 'admin.home.funnel.passedFinal' },
  { step: 'certificate', labelKey: 'admin.home.funnel.certificate' },
]

// One blue from light to dark, in plan order (cheapest lightest).
const PLAN_SHADES = ['#C3D2EC', '#7C9BD0', '#3F5B96', '#232942']
const PLAN_ORDER = ['free', 'basic-student', 'pro-student', 'premium-student']

// The sentence for each kind of activity: {who} is shown in bold.
const ACTIVITY = {
  signup: { Icon: UserPlus, key: () => 'admin.home.act.signup' },
  check_passed: { Icon: CircleCheck, key: () => 'admin.home.act.checkPassed' },
  certificate: { Icon: Award, key: () => 'admin.home.act.certificate' },
  message: { Icon: Mail, key: (a) => (a.what ? 'admin.home.act.message' : 'admin.home.act.messageBare') },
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

function greetingKey() {
  const h = new Date().getHours()
  return h < 12 ? 'morning' : h < 18 ? 'afternoon' : 'evening'
}

function AdminHome() {
  const { profile } = useAuth()
  const { t } = useT()
  const [range, setRange] = useState('30d')
  const query = useAdminQuery(`analytics-${range}`, () => loadAnalytics(range))
  const first = (profile?.full_name || '').trim().split(/\s+/)[0]
  const greet = greetingKey()

  return (
    <AdminPage
      title={first ? t(`admin.home.greet.${greet}Name`, { name: first }) : t(`admin.home.greet.${greet}`)}
      lead={t(`admin.home.lead.${range}`)}
      actions={
        <div className="an-range" role="group" aria-label={t('admin.home.period')}>
          {RANGES.map((id) => (
            <button key={id} type="button" aria-pressed={range === id} onClick={() => setRange(id)}>
              {t(`admin.home.range.${id}`)}
            </button>
          ))}
        </div>
      }
    >
      {query.status === 'error' ? (
        <div className="notice notice--error adm-notice" role="alert">
          {t('admin.home.loadError')}{' '}
          <button type="button" className="adm-textlink" onClick={query.reload}>{t('common.tryAgain')}</button>
        </div>
      ) : null}
      {query.data?.pending ? (
        <div className="notice adm-notice">{t('admin.home.pending')}</div>
      ) : null}
      {query.status === 'loading' && !query.data ? <Loading label={t('admin.home.loading')} /> : null}
      {query.data || query.status === 'error' ? (
        <Overview data={query.data || NOT_READY} range={range} onRefresh={query.reload} refreshing={query.status === 'loading'} />
      ) : null}
    </AdminPage>
  )
}

function Overview({ data, range, onRefresh, refreshing }) {
  const { t, tr, date, num } = useT()
  const weekLabel = (iso) => date(`${iso}T12:00:00`, 'dayMonth')
  const plans = PLAN_ORDER.map((id, i) => {
    const row = data.by_plan.find((p) => p.plan_id === id)
    return { key: id, label: row?.name || id, value: row?.count || 0, color: PLAN_SHADES[i] }
  })
  // plans not in the usual four (made later in admin) still count
  data.by_plan
    .filter((p) => !PLAN_ORDER.includes(p.plan_id))
    .forEach((p) => plans.push({ key: p.plan_id, label: p.name, value: p.count, color: '#5A7FBF' }))
  const planTotal = plans.reduce((n, p) => n + p.value, 0)
  const signedUp = data.funnel.find((f) => f.step === 'signed_up')?.count || 0

  return (
    <div className="an">
      <div className="an-tiles">
        {TILES.map((tile) => {
          const v = data.tiles[tile.key]
          const label = t(tile.labelKey)
          const body = (
            <>
              <span className="an-tile-label">{label}</span>
              <span className="an-tile-n">{v ? <CountUp key={v.total} to={v.total} /> : '–'}</span>
              <Sparkline values={v?.trend || []} label={t(`admin.home.trend.${range}`, { label })} />
              <span className={`an-change${v?.period > 0 ? ' is-up' : ''}`}>
                {v ? (
                  <>
                    {v.period > 0 ? <bdi>+{num(v.period)}</bdi> : t('admin.home.change.none')}{' '}
                    <span>{t(`admin.home.change.in.${range}`)}</span>
                    <em>{t(`admin.home.change.before.${range}`, { count: v.previous, n: num(v.previous) })}</em>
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
        <Card title={t('admin.home.weekly.title')} lead={t('admin.home.weekly.lead')}>
          <LineChart
            points={(data.weekly_signups.length
              ? data.weekly_signups
              : Array.from({ length: 12 }, (_, i) => ({ week: `w${i}`, count: 0, blank: true }))
            ).map((w) => ({ key: w.week, week: w.week, value: w.count, blank: w.blank }))}
            formatLabel={(p) => (p.blank ? '' : weekLabel(p.week))}
            formatTip={(p) => (
              <>
                {tr('admin.home.weekly.tip', { count: p.value, n: <strong>{num(p.value)}</strong> })}
                <span>{p.blank ? '' : t('admin.home.weekly.weekOf', { date: weekLabel(p.week) })}</span>
              </>
            )}
            emptyText={t('admin.home.weekly.empty')}
            tableCaption={t('admin.home.weekly.title')}
            labels={{ aria: t('admin.home.weekly.aria') }}
          />
        </Card>
        <Card title={t('admin.home.byPlan.title')} lead={t('admin.home.byPlan.lead')}>
          <Donut
            slices={plans}
            totalLabel={t('admin.home.byPlan.total', { count: planTotal })}
            emptyText={t('admin.home.noStudents')}
            formatPercent={(p) => `${p}%`}
          />
        </Card>
      </div>

      <div className="an-row">
        <Card title={t('admin.home.funnel.title')} lead={t('admin.home.funnel.lead')}>
          <Bars
            max={signedUp || 1}
            emptyText={t('admin.home.noStudents')}
            rows={
              data.funnel.length
                ? FUNNEL.map((f) => {
                    const n = data.funnel.find((x) => x.step === f.step)?.count || 0
                    return { key: f.step, label: t(f.labelKey), value: n, note: `${signedUp ? Math.round((n / signedUp) * 100) : 0}%` }
                  })
                : []
            }
          />
        </Card>
        <Card title={t('admin.home.top.title')} lead={t('admin.home.top.lead')}>
          <Bars
            emptyText={t('admin.home.top.empty')}
            rows={data.top_lessons.map((l) => ({
              key: l.id,
              label: l.title,
              value: l.opens,
              sub: t('admin.home.top.sub', { course: l.course_title, count: l.students, n: num(l.students) }),
            }))}
          />
        </Card>
      </div>

      <Card
        title={t('admin.home.newest.title')}
        actions={
          <Link className="adm-textlink" to="/admin/students">
            {t('admin.home.newest.all')} <span className="arw" aria-hidden="true">&rarr;</span>
          </Link>
        }
      >
        {data.newest_students.length ? (
          <div className="an-table-wrap" tabIndex={0} role="region" aria-label={t('admin.home.newest.title')}>
            <table className="an-table">
              <thead>
                <tr>
                  <th scope="col">{t('admin.home.newest.colStudent')}</th>
                  <th scope="col">{t('admin.home.newest.colPlan')}</th>
                  <th scope="col">{t('admin.home.newest.colProgress')}</th>
                  <th scope="col">{t('admin.home.newest.colJoined')}</th>
                </tr>
              </thead>
              <tbody>
                {data.newest_students.map((s) => {
                  const shade = PLAN_ORDER.indexOf(s.plan_id || 'free')
                  return (
                    <tr key={s.id}>
                      <td>
                        <Link to={`/admin/students/${s.id}`} className="an-who">
                          <strong>{s.full_name || t('admin.noName')}</strong>
                          <span>{s.email}</span>
                        </Link>
                      </td>
                      <td>
                        <span className={`an-plan is-${shade < 0 ? 'other' : shade}`}>{s.plan_name || t('admin.free')}</span>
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
          <Empty>{t('admin.home.newest.empty')}</Empty>
        )}
      </Card>

      <Card
        title={t('admin.home.activity.title')}
        actions={
          <button type="button" className="adm-textlink an-refresh" onClick={onRefresh} disabled={refreshing}>
            <RefreshCw size={14} aria-hidden="true" className={refreshing ? 'is-spin' : ''} /> {t('admin.home.activity.refresh')}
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
                  <span className="an-act-text">{tr(kind.key(a), { who: <strong>{a.who}</strong>, what: a.what ?? '' })}</span>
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
          <Empty>{t('admin.home.activity.empty')}</Empty>
        )}
      </Card>
    </div>
  )
}

export default AdminHome
