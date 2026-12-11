/**
 * ONE STUDENT  —  /admin/students/:id
 *
 * Their plan (give one, change it, end it), their courses and progress,
 * opening or closing a course by hand, and their certificates.
 * Plans and course access go through the admin_* functions in the database,
 * which also write the audit log.
 */

import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { must, shortDate, useAdminQuery } from '../../lib/admin'
import { useAuth } from '../../context/AuthContext'
import {
  AdminPage,
  Card,
  Empty,
  Field,
  Query,
  Select,
  Status,
  useAdmin,
  useSave,
} from '../../components/admin/AdminUI'

async function loadStudent(id) {
  const results = await Promise.all([
    supabase.from('profiles').select('*').eq('id', id).maybeSingle(),
    supabase
      .from('subscriptions')
      .select('id, plan_id, status, starts_at, ends_at, source, created_at')
      .eq('user_id', id)
      .order('created_at', { ascending: false }),
    supabase.from('enrollments').select('course_id, enrolled_at, full_access, completed_at').eq('user_id', id),
    supabase.from('lesson_progress').select('lesson_id, lessons(course_id)').eq('user_id', id),
    supabase
      .from('quiz_attempts')
      .select('quiz_id, passed, percentage, created_at, quizzes(kind, course_id)')
      .eq('user_id', id),
    supabase.from('certificates').select('*').eq('user_id', id).order('issued_at', { ascending: false }),
    supabase.from('plans').select('id, name, course_limit, is_active').order('sort_order'),
    supabase.from('courses').select('id, slug, title, status').order('sort_order'),
    supabase.from('lessons').select('id, course_id, status'),
  ])
  const [profile, subs, enrollments, progress, attempts, certificates, plans, courses, lessons] = results.map(must)
  return { profile, subs, enrollments, progress, attempts, certificates, plans, courses, lessons }
}

function isLive(sub) {
  const now = Date.now()
  return (
    sub.status === 'active' &&
    new Date(sub.starts_at).getTime() <= now &&
    (!sub.ends_at || new Date(sub.ends_at).getTime() > now)
  )
}

/** "2027-01-31" -> end of that day, local time, as ISO. */
function endOfDay(value) {
  if (!value) return null
  const [y, m, d] = value.split('-').map(Number)
  return new Date(y, m - 1, d, 23, 59, 59).toISOString()
}

function oneYearFromToday() {
  const d = new Date()
  d.setFullYear(d.getFullYear() + 1)
  return d.toISOString().slice(0, 10)
}

function PlanCard({ data, userId, onChanged }) {
  const { confirm } = useAdmin()
  const [run, busy] = useSave()
  const planName = (id) => data.plans.find((p) => p.id === id)?.name || id
  const live = data.subs.find(isLive)
  const choices = data.plans.filter((p) => p.is_active && p.id !== 'free')
  const [planId, setPlanId] = useState(choices[0]?.id || '')
  const [ends, setEnds] = useState(oneYearFromToday())
  const [noEnd, setNoEnd] = useState(false)

  const grant = async (event) => {
    event.preventDefault()
    if (live) {
      const ok = await confirm({
        title: `Replace the ${planName(live.plan_id)} plan?`,
        body: `Their current plan ends now and ${planName(planId)} starts. Courses they already unlocked stay unlocked.`,
        action: 'Replace plan',
        danger: false,
      })
      if (!ok) return
    }
    const done = await run(
      async () =>
        must(
          await supabase.rpc('admin_grant_plan', {
            p_user_id: userId,
            p_plan_id: planId,
            p_ends_at: noEnd ? null : endOfDay(ends),
          })
        ),
      `${planName(planId)} plan given.`
    )
    if (done) onChanged()
  }

  const end = async () => {
    const ok = await confirm({
      title: `End the ${planName(live.plan_id)} plan now?`,
      body: 'They keep their progress and certificates, but lose access to paid lessons straight away.',
      action: 'End plan',
    })
    if (!ok) return
    const done = await run(
      async () => must(await supabase.rpc('admin_revoke_plan', { p_subscription_id: live.id })),
      'Plan ended.'
    )
    if (done) onChanged()
  }

  return (
    <Card title="Plan">
      {live ? (
        <dl className="adm-facts">
          <div>
            <dt>Current plan</dt>
            <dd>
              <Status value="active">{planName(live.plan_id)}</Status>
            </dd>
          </div>
          <div>
            <dt>Started</dt>
            <dd>{shortDate(live.starts_at)}</dd>
          </div>
          <div>
            <dt>Ends</dt>
            <dd>{live.ends_at ? shortDate(live.ends_at) : 'No end date'}</dd>
          </div>
          <div>
            <dt>Given</dt>
            <dd>{live.source === 'payment' ? 'By payment' : 'By an admin'}</dd>
          </div>
        </dl>
      ) : (
        <p className="adm-muted">No plan: free account (preview lessons only).</p>
      )}

      <form className="adm-form adm-inline-form" onSubmit={grant}>
        <Select
          label={live ? 'Change to' : 'Give a plan'}
          value={planId}
          onChange={setPlanId}
          options={choices.map((p) => ({
            value: p.id,
            label: `${p.name} (${p.course_limit == null ? 'all courses' : `${p.course_limit} course${p.course_limit === 1 ? '' : 's'}`})`,
          }))}
        />
        <Field label="Ends on" hint={noEnd ? 'No end date.' : 'Access stops at the end of this day.'}>
          <input type="date" value={ends} min={new Date().toISOString().slice(0, 10)} onChange={(e) => setEnds(e.target.value)} disabled={noEnd} required={!noEnd} />
        </Field>
        <label className="adm-check">
          <input type="checkbox" checked={noEnd} onChange={(e) => setNoEnd(e.target.checked)} /> No end date
        </label>
        <div className="adm-form-actions">
          <button type="submit" className="btn btn--solid btn--sm" disabled={busy || !planId}>
            {busy ? 'Saving…' : live ? 'Change plan' : 'Give plan'}
          </button>
          {live ? (
            <button type="button" className="btn btn--ghost btn--sm" onClick={end} disabled={busy}>
              End plan now
            </button>
          ) : null}
        </div>
      </form>

      {data.subs.length > (live ? 1 : 0) ? (
        <details className="adm-details">
          <summary>Plan history</summary>
          <ul className="adm-rows is-plain">
            {data.subs
              .filter((s) => s !== live)
              .map((s) => (
                <li key={s.id}>
                  <span className="main">
                    <strong>{planName(s.plan_id)}</strong>
                  </span>
                  <span className="meta">
                    {shortDate(s.starts_at)} – {s.ends_at ? shortDate(s.ends_at) : 'no end'} · <Status value={isLive(s) ? 'active' : 'expired'} />
                  </span>
                </li>
              ))}
          </ul>
        </details>
      ) : null}
    </Card>
  )
}

function CoursesCard({ data, userId, onChanged }) {
  const { confirm } = useAdmin()
  const [run, busy] = useSave()

  const doneByCourse = new Map()
  for (const row of data.progress) {
    const courseId = row.lessons?.course_id
    if (courseId) doneByCourse.set(courseId, (doneByCourse.get(courseId) || 0) + 1)
  }
  const totalByCourse = new Map()
  for (const lesson of data.lessons) {
    if (lesson.status === 'published') totalByCourse.set(lesson.course_id, (totalByCourse.get(lesson.course_id) || 0) + 1)
  }
  const finalPassed = new Set(
    data.attempts.filter((a) => a.passed && a.quizzes?.kind === 'final_assessment').map((a) => a.quizzes.course_id)
  )
  const enrolment = new Map(data.enrollments.map((e) => [e.course_id, e]))

  const setAccess = async (course, open) => {
    if (!open) {
      const ok = await confirm({
        title: `Close ${course.title} for this student?`,
        body: 'Their progress is kept. If their plan has a free course slot, they can unlock it again themselves.',
        action: 'Close course',
      })
      if (!ok) return
    }
    const done = await run(
      async () =>
        must(
          await supabase.rpc('admin_set_course_access', {
            p_user_id: userId,
            p_course_id: course.id,
            p_full_access: open,
          })
        ),
      open ? 'Course opened.' : 'Course closed.'
    )
    if (done) onChanged()
  }

  const courses = data.courses.filter((c) => c.status !== 'archived' || enrolment.has(c.id))

  return (
    <Card
      title="Courses"
      lead="Open a course by hand when a student needs it outside their plan. They also need an active plan to use it."
    >
      {courses.length === 0 ? (
        <Empty>No courses yet.</Empty>
      ) : (
        <ul className="adm-rows is-plain">
          {courses.map((course) => {
            const e = enrolment.get(course.id)
            const done = doneByCourse.get(course.id) || 0
            const total = totalByCourse.get(course.id) || 0
            const pct = total ? Math.round((Math.min(done, total) / total) * 100) : 0
            return (
              <li key={course.id}>
                <span className="main">
                  <strong>{course.title}</strong>
                  <span>
                    {e ? `Started ${shortDate(e.enrolled_at)} · ${done} of ${total} lessons (${pct}%)` : 'Not started'}
                    {finalPassed.has(course.id) ? ' · final assessment passed' : ''}
                  </span>
                  {e ? (
                    <span className="adm-bar" aria-hidden="true">
                      <span style={{ width: `${pct}%` }} />
                    </span>
                  ) : null}
                </span>
                <span className="meta">
                  {e?.full_access ? <Status value="active">Unlocked</Status> : <Status value="draft">Locked</Status>}
                  <button
                    type="button"
                    className="adm-textlink"
                    disabled={busy}
                    onClick={() => setAccess(course, !e?.full_access)}
                  >
                    {e?.full_access ? 'Close' : 'Open'}
                  </button>
                </span>
              </li>
            )
          })}
        </ul>
      )}
    </Card>
  )
}

function CertificatesCard({ data, onChanged }) {
  const { confirm } = useAdmin()
  const [run, busy] = useSave()

  const toggle = async (cert) => {
    const revoking = !cert.revoked_at
    if (revoking) {
      const ok = await confirm({
        title: `Withdraw certificate ${cert.serial}?`,
        body: 'The verification page will show it as withdrawn. You can restore it later.',
        action: 'Withdraw',
      })
      if (!ok) return
    }
    const done = await run(
      async () =>
        must(
          await supabase
            .from('certificates')
            .update({ revoked_at: revoking ? new Date().toISOString() : null })
            .eq('id', cert.id)
            .select('id')
            .single()
        ),
      revoking ? 'Certificate withdrawn.' : 'Certificate restored.'
    )
    if (done) onChanged()
  }

  return (
    <Card title="Certificates">
      {data.certificates.length === 0 ? (
        <Empty>No certificates yet.</Empty>
      ) : (
        <ul className="adm-rows is-plain">
          {data.certificates.map((cert) => (
            <li key={cert.id}>
              <span className="main">
                <strong>{cert.course_title}</strong>
                <span>
                  <Link to={`/verify/${cert.serial}`} target="_blank" rel="noreferrer" className="adm-mono">
                    {cert.serial}
                  </Link>{' '}
                  · issued {shortDate(cert.issued_at)} to {cert.learner_name}
                </span>
              </span>
              <span className="meta">
                {cert.revoked_at ? <Status value="failed">Withdrawn</Status> : <Status value="active">Valid</Status>}
                <button type="button" className="adm-textlink" disabled={busy} onClick={() => toggle(cert)}>
                  {cert.revoked_at ? 'Restore' : 'Withdraw'}
                </button>
              </span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}

function StudentDetail() {
  const { id } = useParams()
  const { user } = useAuth()
  const query = useAdminQuery(`student:${id}`, () => loadStudent(id))

  return (
    <Query query={query} label="Loading student…">
      {(data) =>
        !data.profile ? (
          <AdminPage title="Student not found" back={{ to: '/admin/students', label: 'Students' }}>
            <Empty>This account no longer exists.</Empty>
          </AdminPage>
        ) : (
          <AdminPage
            title={data.profile.full_name || 'No name yet'}
            lead={`${data.profile.email} · ${data.profile.track === 'professional' ? 'Professional' : 'Student'} · joined ${shortDate(data.profile.created_at)}${data.profile.role === 'admin' ? ' · admin' : ''}${data.profile.id === user?.id ? ' · this is you' : ''}`}
            back={{ to: '/admin/students', label: 'Students' }}
          >
            <PlanCard key={data.subs.map((s) => s.id + s.status).join()} data={data} userId={id} onChanged={query.reload} />
            <CoursesCard data={data} userId={id} onChanged={query.reload} />
            <CertificatesCard data={data} onChanged={query.reload} />
          </AdminPage>
        )
      }
    </Query>
  )
}

export default StudentDetail
