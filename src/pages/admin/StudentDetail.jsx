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
import { useT } from '../../i18n/index.jsx'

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
  const { t } = useT()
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
        title: t('admin.student.plan.replaceTitle', { plan: planName(live.plan_id) }),
        body: t('admin.student.plan.replaceBody', { plan: planName(planId) }),
        action: t('admin.student.plan.replaceAction'),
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
      t('admin.student.plan.givenOk', { plan: planName(planId) })
    )
    if (done) onChanged()
  }

  const end = async () => {
    const ok = await confirm({
      title: t('admin.student.plan.endTitle', { plan: planName(live.plan_id) }),
      body: t('admin.student.plan.endBody'),
      action: t('admin.student.plan.endAction'),
    })
    if (!ok) return
    const done = await run(
      async () => must(await supabase.rpc('admin_revoke_plan', { p_subscription_id: live.id })),
      t('admin.student.plan.endedOk')
    )
    if (done) onChanged()
  }

  return (
    <Card title={t('admin.student.plan.title')}>
      {live ? (
        <dl className="adm-facts">
          <div>
            <dt>{t('admin.student.plan.current')}</dt>
            <dd>
              <Status value="active">{planName(live.plan_id)}</Status>
            </dd>
          </div>
          <div>
            <dt>{t('admin.student.plan.started')}</dt>
            <dd>{shortDate(live.starts_at)}</dd>
          </div>
          <div>
            <dt>{t('admin.student.plan.ends')}</dt>
            <dd>{live.ends_at ? shortDate(live.ends_at) : t('admin.student.plan.noEndDate')}</dd>
          </div>
          <div>
            <dt>{t('admin.student.plan.given')}</dt>
            <dd>{live.source === 'payment' ? t('admin.student.plan.byPayment') : t('admin.student.plan.byAdmin')}</dd>
          </div>
        </dl>
      ) : (
        <p className="adm-muted">{t('admin.student.plan.none')}</p>
      )}

      <form className="adm-form adm-inline-form" onSubmit={grant}>
        <Select
          label={live ? t('admin.student.plan.changeTo') : t('admin.student.plan.give')}
          value={planId}
          onChange={setPlanId}
          options={choices.map((p) => ({
            value: p.id,
            label:
              p.course_limit == null
                ? t('admin.student.plan.optionAll', { name: p.name })
                : t('admin.student.plan.option', { name: p.name, count: p.course_limit, n: p.course_limit }),
          }))}
        />
        <Field label={t('admin.student.plan.endsOn')} hint={noEnd ? t('admin.student.plan.noEndHint') : t('admin.student.plan.endsHint')}>
          <input type="date" value={ends} min={new Date().toISOString().slice(0, 10)} onChange={(e) => setEnds(e.target.value)} disabled={noEnd} required={!noEnd} />
        </Field>
        <label className="adm-check">
          <input type="checkbox" checked={noEnd} onChange={(e) => setNoEnd(e.target.checked)} /> {t('admin.student.plan.noEndDate')}
        </label>
        <div className="adm-form-actions">
          <button type="submit" className="btn btn--solid btn--sm" disabled={busy || !planId}>
            {busy ? t('admin.ui.saving') : live ? t('admin.student.plan.changeBtn') : t('admin.student.plan.giveBtn')}
          </button>
          {live ? (
            <button type="button" className="btn btn--ghost btn--sm" onClick={end} disabled={busy}>
              {t('admin.student.plan.endNow')}
            </button>
          ) : null}
        </div>
      </form>

      {data.subs.length > (live ? 1 : 0) ? (
        <details className="adm-details">
          <summary>{t('admin.student.plan.history')}</summary>
          <ul className="adm-rows is-plain">
            {data.subs
              .filter((s) => s !== live)
              .map((s) => (
                <li key={s.id}>
                  <span className="main">
                    <strong>{planName(s.plan_id)}</strong>
                  </span>
                  <span className="meta">
                    {shortDate(s.starts_at)} – {s.ends_at ? shortDate(s.ends_at) : t('admin.student.plan.noEnd')} · <Status value={isLive(s) ? 'active' : 'expired'} />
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
  const { t } = useT()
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
        title: t('admin.student.courses.closeTitle', { course: course.title }),
        body: t('admin.student.courses.closeBody'),
        action: t('admin.student.courses.closeAction'),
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
      open ? t('admin.student.courses.openedOk') : t('admin.student.courses.closedOk')
    )
    if (done) onChanged()
  }

  const courses = data.courses.filter((c) => c.status !== 'archived' || enrolment.has(c.id))

  return (
    <Card title={t('admin.student.courses.title')} lead={t('admin.student.courses.lead')}>
      {courses.length === 0 ? (
        <Empty>{t('admin.student.courses.empty')}</Empty>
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
                    {e
                      ? t('admin.student.courses.progress', { date: shortDate(e.enrolled_at), done, count: total, n: total, pct })
                      : t('admin.student.courses.notStarted')}
                    {finalPassed.has(course.id) ? t('admin.student.courses.finalPassed') : ''}
                  </span>
                  {e ? (
                    <span className="adm-bar" aria-hidden="true">
                      <span style={{ width: `${pct}%` }} />
                    </span>
                  ) : null}
                </span>
                <span className="meta">
                  {e?.full_access ? (
                    <Status value="active">{t('admin.student.courses.unlocked')}</Status>
                  ) : (
                    <Status value="draft">{t('admin.student.courses.locked')}</Status>
                  )}
                  <button
                    type="button"
                    className="adm-textlink"
                    disabled={busy}
                    onClick={() => setAccess(course, !e?.full_access)}
                  >
                    {e?.full_access ? t('admin.student.courses.close') : t('admin.student.courses.open')}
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
  const { t } = useT()
  const { confirm } = useAdmin()
  const [run, busy] = useSave()

  const toggle = async (cert) => {
    const revoking = !cert.revoked_at
    if (revoking) {
      const ok = await confirm({
        title: t('admin.student.certs.withdrawTitle', { serial: cert.serial }),
        body: t('admin.student.certs.withdrawBody'),
        action: t('admin.student.certs.withdraw'),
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
      revoking ? t('admin.student.certs.withdrawnOk') : t('admin.student.certs.restoredOk')
    )
    if (done) onChanged()
  }

  return (
    <Card title={t('admin.student.certs.title')}>
      {data.certificates.length === 0 ? (
        <Empty>{t('admin.student.certs.empty')}</Empty>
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
                  · {t('admin.student.certs.issued', { date: shortDate(cert.issued_at), name: cert.learner_name })}
                </span>
              </span>
              <span className="meta">
                {cert.revoked_at ? (
                  <Status value="failed">{t('admin.student.certs.withdrawn')}</Status>
                ) : (
                  <Status value="active">{t('admin.student.certs.valid')}</Status>
                )}
                <button type="button" className="adm-textlink" disabled={busy} onClick={() => toggle(cert)}>
                  {cert.revoked_at ? t('admin.student.certs.restore') : t('admin.student.certs.withdraw')}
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
  const { t } = useT()
  const query = useAdminQuery(`student:${id}`, () => loadStudent(id))
  const back = { to: '/admin/students', label: t('admin.nav.students') }

  // "email · Student · joined 3 Dec 2026 · admin · this is you"
  const leadFor = (p) =>
    [
      p.email,
      p.track === 'professional' ? t('admin.student.professional') : t('admin.student.student'),
      t('admin.student.joinedLower', { date: shortDate(p.created_at) }),
      p.role === 'admin' ? t('admin.student.isAdmin') : null,
      p.id === user?.id ? t('admin.student.isYou') : null,
    ]
      .filter(Boolean)
      .join(' · ')

  return (
    <Query query={query} label={t('admin.student.loading')}>
      {(data) =>
        !data.profile ? (
          <AdminPage title={t('admin.student.notFound')} back={back}>
            <Empty>{t('admin.student.gone')}</Empty>
          </AdminPage>
        ) : (
          <AdminPage title={data.profile.full_name || t('admin.noName')} lead={leadFor(data.profile)} back={back}>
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
