/**
 * ADMIN HOME  —  /admin
 *
 * 1. "What would you like to do?": four large buttons for the usual jobs.
 * 2. "Needs your attention": new messages, lessons with no content yet,
 *    knowledge checks with no questions, exercises with no task written,
 *    files listed but not uploaded, final assessments with no questions,
 *    missing Arabic, and courses students cannot see yet. Read straight from
 *    the tables (admins can read them all); each part that fails to load is
 *    simply left out, so this never blocks the page.
 * 3. The numbers, from admin_analytics(range) in the database (admins only).
 *    Before update 004 is run the function does not exist yet: that part
 *    then shows dashes and empty states instead of an error.
 */

import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Award,
  CircleCheck,
  Eye,
  FilePlus2,
  FileUp,
  FolderPlus,
  GraduationCap,
  Languages,
  ListChecks,
  Mail,
  MessageSquare,
  PenLine,
  PlayCircle,
  RefreshCw,
  UserCheck,
  UserPlus,
} from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../context/AuthContext'
import { shortDate, topicLabel, useAdminQuery } from '../../lib/admin'
import { AdminPage, Card, Empty, Loading } from '../../components/admin/AdminUI'
import { Bars, Donut, LineChart, Sparkline } from '../../components/admin/Charts'
import CountUp from '../../components/academy/CountUp'
import { useT } from '../../i18n/index.jsx'

// Each range's words live in the dictionary under admin.home.*.<id>.
const RANGES = ['7d', '30d', '12m']

const TASKS = [
  { to: '/admin/courses?new=lesson', Icon: FilePlus2, key: 'addLesson' },
  { to: '/admin/courses?new=course', Icon: FolderPlus, key: 'addCourse' },
  { to: '/admin/students?task=access', Icon: UserCheck, key: 'giveAccess' },
  { to: '/admin/messages', Icon: MessageSquare, key: 'messages' },
]

// how many lesson links to list before "and N more"
const SHOW = 5

const TILES = [
  { key: 'students', labelKey: 'admin.home.tile.students', to: '/admin/students' },
  { key: 'paid_plans', labelKey: 'admin.home.tile.paidPlans', to: '/admin/students?filter=plan' },
  { key: 'lessons_completed', labelKey: 'admin.home.tile.lessons' },
  { key: 'certificates', labelKey: 'admin.home.tile.certificates', to: '/admin/students/certificates' },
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
  message: { Icon: Mail, key: (a) => (String(a.what ?? '').trim() ? 'admin.home.act.message' : 'admin.home.act.messageBare') },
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

/* ------------------------------------------------------------------ *
 * Needs your attention
 * ------------------------------------------------------------------ */

const blank = (v) => !String(v ?? '').trim()

/** Every part is optional: one that fails to load is left out. */
async function loadAttention() {
  const [messages, waiting, courses, modules, lessons, content, quizzes, questions, exercises, resources] = await Promise.all([
    supabase.from('contact_messages').select('id', { count: 'exact', head: true }).eq('status', 'new'),
    // students waiting for a reply (part 10; unknown before update 011)
    supabase.from('support_threads').select('id', { count: 'exact', head: true }).eq('status', 'sent'),
    supabase.from('courses').select('*').order('sort_order'),
    supabase.from('modules').select('*'),
    supabase.from('lessons').select('*'),
    supabase.from('lesson_content').select('*'),
    supabase.from('quizzes').select('id, course_id, lesson_id, kind'),
    supabase.from('quiz_questions').select('quiz_id'),
    supabase.from('exercises').select('id, lesson_id, task'),
    supabase.from('resources').select('id, course_id, lesson_id, title, file_path, position'),
  ])
  const out = {
    newMessages: messages.error ? null : messages.count ?? 0,
    studentsWaiting: waiting.error ? null : waiting.count ?? 0,
    empty: [],
    arabic: [],
    hidden: [],
    noQuestions: [],
    noTask: [],
    noFile: [],
    finalEmpty: [],
  }
  if (courses.error) return out

  const liveCourses = courses.data.filter((c) => c.status !== 'archived')
  const courseById = new Map(liveCourses.map((c) => [c.id, c]))
  const courseOrder = new Map(liveCourses.map((c, i) => [c.id, i]))
  const modulePos = new Map((modules.data || []).map((m) => [m.id, m.position ?? 0]))

  out.hidden = liveCourses.filter((c) => c.status !== 'published')

  const allLessons = (lessons.error ? [] : lessons.data)
    .filter((l) => l.status !== 'archived' && courseById.has(l.course_id))
    .sort(
      (a, b) =>
        courseOrder.get(a.course_id) - courseOrder.get(b.course_id) ||
        (modulePos.get(a.module_id) ?? 0) - (modulePos.get(b.module_id) ?? 0) ||
        (a.position ?? 0) - (b.position ?? 0)
    )

  // "no content" = no video and no introduction (or no content saved at all)
  if (!lessons.error && !content.error) {
    const byLesson = new Map(content.data.map((c) => [c.lesson_id, c]))
    out.empty = allLessons
      .filter((l) => {
        const c = byLesson.get(l.id)
        return !c || (blank(c.video_url) && blank(c.intro))
      })
      .map((l) => ({ ...l, courseTitle: courseById.get(l.course_id)?.title || '' }))
  }

  // missing Arabic, one line per course; only once the Arabic columns exist
  const courseHasAr = liveCourses.length > 0 && Object.hasOwn(liveCourses[0], 'title_ar')
  const lessonHasAr = allLessons.length > 0 && Object.hasOwn(allLessons[0], 'title_ar')
  if (courseHasAr || lessonHasAr) {
    out.arabic = liveCourses
      .map((c) => ({
        course: c,
        courseMissing: courseHasAr && blank(c.title_ar),
        lessons: lessonHasAr ? allLessons.filter((l) => l.course_id === c.id && blank(l.title_ar)).length : 0,
      }))
      .filter((row) => row.courseMissing || row.lessons > 0)
  }

  const withCourse = (l) => ({ ...l, courseTitle: courseById.get(l.course_id)?.title || '' })
  const lessonById = new Map(allLessons.map((l) => [l.id, l]))

  // knowledge checks with no questions yet, and final assessments with none
  if (!quizzes.error && !questions.error) {
    const asked = new Set(questions.data.map((q) => q.quiz_id))
    const empties = quizzes.data.filter((q) => !asked.has(q.id) && courseById.has(q.course_id))
    out.noQuestions = allLessons
      .filter((l) => empties.some((q) => q.kind === 'knowledge_check' && q.lesson_id === l.id))
      .map(withCourse)
    out.finalEmpty = liveCourses.filter((c) => empties.some((q) => q.kind === 'final_assessment' && q.course_id === c.id))
  }

  // exercises whose task is not written yet
  if (!exercises.error) {
    const waiting = new Set(exercises.data.filter((e) => blank(e.task)).map((e) => e.lesson_id))
    out.noTask = allLessons.filter((l) => waiting.has(l.id)).map(withCourse)
  }

  // files listed for students but not uploaded yet (students see "Coming soon")
  if (!resources.error) {
    out.noFile = resources.data
      .filter((r) => blank(r.file_path) && courseById.has(r.course_id) && (!r.lesson_id || lessonById.has(r.lesson_id)))
      .sort((a, b) => courseOrder.get(a.course_id) - courseOrder.get(b.course_id) || (a.position ?? 0) - (b.position ?? 0))
      .map((r) => ({
        ...r,
        courseTitle: courseById.get(r.course_id)?.title || '',
        lessonTitle: r.lesson_id ? lessonById.get(r.lesson_id)?.title || '' : '',
      }))
  }
  return out
}

/** One "Needs your attention" line with a short list of links and "and N more". */
function AttentionGroup({ Icon, text, rows, show = 3 }) {
  const { t, num } = useT()
  return (
    <li className="is-group">
      <Icon size={16} aria-hidden="true" />
      <div>
        <p>{text}</p>
        <ul>
          {rows.slice(0, show).map((row) => (
            <li key={row.key}>
              <Link to={row.to}>
                {row.title} {row.sub ? <span className="adm-attn-sub">· {row.sub}</span> : null}
              </Link>
            </li>
          ))}
        </ul>
        {rows.length > show ? <p className="adm-attn-more">{t('admin.home.attn.more', { n: num(rows.length - show) })}</p> : null}
      </div>
    </li>
  )
}

function Attention() {
  const { t, num } = useT()
  const query = useAdminQuery('attention', loadAttention)

  if (query.status === 'loading') return <Loading />
  // if even this fails, the rest of the page still works
  if (query.status === 'error' || !query.data) return null

  const { newMessages, studentsWaiting, empty, arabic, hidden, noQuestions, noTask, noFile, finalEmpty } = query.data
  const items = []
  const lessonRows = (list, anchor) =>
    list.map((l) => ({ key: l.id, to: `/admin/courses/${l.course_id}/lessons/${l.id}#${anchor}`, title: l.title, sub: l.courseTitle }))

  // students and website enquiries are counted apart, each to its own tab (part 10)
  if (studentsWaiting > 0) {
    items.push(
      <li key="students-waiting">
        <MessageSquare size={16} aria-hidden="true" />
        <Link to="/admin/messages">{t('inbox.attn.students', { count: studentsWaiting, n: num(studentsWaiting) })}</Link>
      </li>
    )
  }
  if (newMessages > 0) {
    items.push(
      <li key="messages">
        <Mail size={16} aria-hidden="true" />
        <Link to="/admin/messages?tab=website">{t('inbox.attn.website', { count: newMessages, n: num(newMessages) })}</Link>
      </li>
    )
  }
  if (empty.length > 0) {
    items.push(
      <li key="empty" className="is-group">
        <PlayCircle size={16} aria-hidden="true" />
        <div>
          <p>{t('admin.home.attn.empty', { count: empty.length, n: num(empty.length) })}</p>
          <ul>
            {empty.slice(0, SHOW).map((l) => (
              <li key={l.id}>
                <Link to={`/admin/courses/${l.course_id}/lessons/${l.id}`}>
                  {l.title} <span className="adm-attn-sub">· {l.courseTitle}</span>
                </Link>
              </li>
            ))}
          </ul>
          {empty.length > SHOW ? <p className="adm-attn-more">{t('admin.home.attn.more', { n: num(empty.length - SHOW) })}</p> : null}
        </div>
      </li>
    )
  }
  if (noQuestions.length > 0) {
    items.push(
      <AttentionGroup
        key="noQuestions"
        Icon={ListChecks}
        text={t('admin.home.attn.noQuestions', { count: noQuestions.length, n: num(noQuestions.length) })}
        rows={lessonRows(noQuestions, 'knowledge-check')}
      />
    )
  }
  if (noTask.length > 0) {
    items.push(
      <AttentionGroup
        key="noTask"
        Icon={PenLine}
        text={t('admin.home.attn.noTask', { count: noTask.length, n: num(noTask.length) })}
        rows={lessonRows(noTask, 'exercise')}
      />
    )
  }
  if (noFile.length > 0) {
    items.push(
      <AttentionGroup
        key="noFile"
        Icon={FileUp}
        text={t('admin.home.attn.noFile', { count: noFile.length, n: num(noFile.length) })}
        rows={noFile.map((r) => ({
          key: r.id,
          to: r.lesson_id ? `/admin/courses/${r.course_id}/lessons/${r.lesson_id}#files` : `/admin/courses/${r.course_id}?step=2`,
          title: r.title,
          sub: r.lessonTitle ? `${r.lessonTitle} · ${r.courseTitle}` : t('admin.home.attn.courseFile', { course: r.courseTitle }),
        }))}
      />
    )
  }
  if (finalEmpty.length > 0) {
    items.push(
      <AttentionGroup
        key="finalEmpty"
        Icon={GraduationCap}
        text={t('admin.home.attn.finalEmpty', { count: finalEmpty.length, n: num(finalEmpty.length) })}
        rows={finalEmpty.map((c) => ({ key: c.id, to: `/admin/courses/${c.id}/assessment`, title: c.title }))}
      />
    )
  }
  for (const row of arabic) {
    items.push(
      <li key={`ar-${row.course.id}`}>
        <Languages size={16} aria-hidden="true" />
        <Link to={`/admin/courses/${row.course.id}`}>
          {row.courseMissing && row.lessons > 0
            ? t('admin.home.attn.arabicBoth', { course: row.course.title, count: row.lessons, n: num(row.lessons) })
            : row.courseMissing
              ? t('admin.home.attn.arabicCourse', { course: row.course.title })
              : t('admin.home.attn.arabicLessons', { course: row.course.title, count: row.lessons, n: num(row.lessons) })}
        </Link>
      </li>
    )
  }
  for (const course of hidden) {
    items.push(
      <li key={`hidden-${course.id}`}>
        <Eye size={16} aria-hidden="true" />
        <Link to={`/admin/courses/${course.id}?step=3`}>{t('admin.home.attn.hidden', { course: course.title })}</Link>
      </li>
    )
  }

  return (
    <Card title={t('admin.home.attn.title')}>
      {items.length ? (
        <ul className="adm-attn">{items}</ul>
      ) : (
        <p className="adm-allgood">
          <CircleCheck size={18} aria-hidden="true" /> {t('admin.home.attn.allGood')}
        </p>
      )}
    </Card>
  )
}

/* ------------------------------------------------------------------ *
 * The page
 * ------------------------------------------------------------------ */

function AdminHome() {
  const { profile } = useAuth()
  const { t } = useT()
  const [range, setRange] = useState('30d')
  const query = useAdminQuery(`analytics-${range}`, () => loadAnalytics(range))
  const first = (profile?.full_name || '').trim().split(/\s+/)[0]
  const greet = greetingKey()

  return (
    <AdminPage title={first ? t(`admin.home.greet.${greet}Name`, { name: first }) : t(`admin.home.greet.${greet}`)}>
      <section className="adm-home-block" aria-labelledby="adm-do-title">
        <h2 id="adm-do-title" className="adm-home-title">{t('admin.home.do.title')}</h2>
        <div className="adm-do">
          {TASKS.map(({ to, Icon, key }) => (
            <Link key={key} to={to} className="adm-do-card">
              <span className="ic" aria-hidden="true">
                <Icon size={20} />
              </span>
              <span className="adm-do-text">
                <strong>{t(`admin.home.do.${key}`)}</strong>
                <span>{t(`admin.home.do.${key}Lead`)}</span>
              </span>
              <span className="orb" aria-hidden="true">
                <span className="arw">&rarr;</span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      <Attention />

      <section className="adm-home-block" aria-labelledby="adm-numbers-title">
        <div className="adm-head adm-home-numbers">
          <div>
            <h2 id="adm-numbers-title" className="adm-home-title">{t('admin.home.numbers.title')}</h2>
            <p>{t(`admin.home.lead.${range}`)}</p>
          </div>
          <div className="adm-head-actions">
            <div className="an-range" role="group" aria-label={t('admin.home.period')}>
              {RANGES.map((id) => (
                <button key={id} type="button" aria-pressed={range === id} onClick={() => setRange(id)}>
                  {t(`admin.home.range.${id}`)}
                </button>
              ))}
            </div>
          </div>
        </div>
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
      </section>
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
              const to = a.kind === 'message' ? '/admin/messages?tab=website' : a.user_id ? `/admin/students/${a.user_id}` : null
              const inner = (
                <>
                  <span className={`an-act-icon is-${a.kind}`} aria-hidden="true">
                    <kind.Icon size={15} />
                  </span>
                  <span className="an-act-text">{tr(kind.key(a), { who: <strong>{a.who}</strong>, what: a.kind === 'message' ? topicLabel(t, a.what) : a.what ?? '' })}</span>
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
