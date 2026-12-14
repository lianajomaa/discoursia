/**
 * ONE STUDENT  —  /admin/students/:id
 *
 * Their access ("Give access" in three steps: plan, how long, confirm; or
 * end it), their courses and progress,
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
  Status,
  useAdmin,
  useSave,
  useUnsavedWarning,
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

/** A local date as "YYYY-MM-DD". */
function dayString(d) {
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

/** Today plus n months, as "YYYY-MM-DD" (31 Jan + 1 month = 28/29 Feb). */
function monthsFromToday(n) {
  const today = new Date()
  const target = new Date(today.getFullYear(), today.getMonth() + n, 1)
  const lastDay = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate()
  target.setDate(Math.min(today.getDate(), lastDay))
  return dayString(target)
}

const LENGTHS = [
  { id: '1m', months: 1 },
  { id: '3m', months: 3 },
  { id: '1y', months: 12 },
  { id: 'date', months: null },
  // as before part 5: access with no end date (until an admin ends it)
  { id: 'none', months: null },
]

/** The name used in sentences: the first name, else the email. */
function callName(profile, fallback) {
  return (profile.full_name || '').trim().split(/\s+/)[0] || profile.email || fallback
}

/** Give access in three small steps: plan, how long, confirm. */
function GiveAccess({ data, userId, live, name, planName, onDone, onCancel }) {
  const { t, date } = useT()
  const [run, busy] = useSave()
  const choices = data.plans.filter((p) => p.is_active && p.id !== 'free')
  const [step, setStep] = useState(1)
  const [planId, setPlanId] = useState(choices.length === 1 ? choices[0].id : '')
  const [length, setLength] = useState('1y')
  const [picked, setPicked] = useState(monthsFromToday(1))
  const today = dayString(new Date())
  useUnsavedWarning(true, t('admin.student.access.leaveBody'))

  const noEnd = length === 'none'
  const endDay = noEnd ? null : length === 'date' ? picked : monthsFromToday(LENGTHS.find((l) => l.id === length).months)
  const dateOk = noEnd || (Boolean(endDay) && endDay >= today)
  const endLabel = !noEnd && dateOk ? date(endOfDay(endDay), 'long') : ''

  const give = async () => {
    const done = await run(
      async () =>
        must(
          await supabase.rpc('admin_grant_plan', {
            p_user_id: userId,
            p_plan_id: planId,
            p_ends_at: noEnd ? null : endOfDay(endDay),
          })
        ),
      noEnd
        ? t('admin.student.access.givenOkNoEnd', { name, plan: planName(planId) })
        : t('admin.student.access.givenOk', { name, plan: planName(planId), date: endLabel })
    )
    if (done) onDone()
  }

  const STEPS = ['admin.student.access.step.plan', 'admin.student.access.step.length', 'admin.student.access.step.confirm']

  return (
    <div className="adm-give" role="group" aria-label={t('admin.student.access.give')}>
      <ol className="adm-steps">
        {STEPS.map((key, i) => (
          <li key={key} className={i + 1 === step ? 'is-now' : i + 1 < step ? 'is-done' : ''} aria-current={i + 1 === step ? 'step' : undefined}>
            <span className="adm-step-no">{i + 1}</span> {t(key)}
          </li>
        ))}
      </ol>

      {step === 1 ? (
        choices.length === 0 ? (
          <p className="adm-muted">
            {t('admin.student.access.noPlans')}{' '}
            <Link className="adm-textlink" to="/admin/settings/plans">
              {t('admin.nav.plans')}
            </Link>
          </p>
        ) : (
          <fieldset className="adm-pick">
            <legend>{t('admin.student.access.whichPlan')}</legend>
            {choices.map((p) => (
              <label key={p.id} className={planId === p.id ? 'adm-pick-item is-on' : 'adm-pick-item'}>
                <input type="radio" name="plan" value={p.id} checked={planId === p.id} onChange={() => setPlanId(p.id)} />
                <span>
                  <strong>{p.name}</strong>
                  <small>
                    {p.course_limit == null
                      ? t('admin.student.access.allCourses')
                      : t('admin.student.access.courses', { count: p.course_limit, n: p.course_limit })}
                  </small>
                </span>
              </label>
            ))}
          </fieldset>
        )
      ) : null}

      {step === 2 ? (
        <fieldset className="adm-pick">
          <legend>{t('admin.student.access.howLong')}</legend>
          {LENGTHS.map((l) => (
            <label key={l.id} className={length === l.id ? 'adm-pick-item is-on' : 'adm-pick-item'}>
              <input type="radio" name="length" value={l.id} checked={length === l.id} onChange={() => setLength(l.id)} />
              <span>
                <strong>{t(`admin.student.access.len.${l.id}`)}</strong>
                {l.months ? (
                  <small>{t('admin.student.access.until', { date: date(endOfDay(monthsFromToday(l.months)), 'long') })}</small>
                ) : l.id === 'none' ? (
                  <small>{t('admin.student.access.noneHint')}</small>
                ) : null}
              </span>
            </label>
          ))}
          {length === 'date' ? (
            <Field label={t('admin.student.access.lastDay')} hint={t('admin.student.access.lastDayHint')}>
              <input type="date" value={picked} min={today} onChange={(e) => setPicked(e.target.value)} required />
            </Field>
          ) : null}
        </fieldset>
      ) : null}

      {step === 3 ? (
        <div className="adm-give-confirm">
          <p className="adm-give-sentence">
            {noEnd
              ? t('admin.student.access.sentenceNoEnd', { name, plan: planName(planId) })
              : t('admin.student.access.sentence', { name, plan: planName(planId), date: endLabel })}
          </p>
          {live ? (
            <p className="adm-muted">{t('admin.student.access.replaces', { name, plan: planName(live.plan_id) })}</p>
          ) : null}
          <p className="adm-muted">{t('admin.student.access.afterwards')}</p>
        </div>
      ) : null}

      <div className="adm-form-actions">
        {step < 3 ? (
          <button
            type="button"
            className="btn btn--solid btn--sm"
            disabled={step === 1 ? !planId : !dateOk}
            onClick={() => setStep(step + 1)}
          >
            {t('admin.student.access.next')} <span className="arw" aria-hidden="true">&rarr;</span>
          </button>
        ) : (
          <button type="button" className="btn btn--solid btn--sm" disabled={busy} onClick={give}>
            {busy ? t('admin.ui.saving') : t('admin.student.access.give')}
          </button>
        )}
        {step > 1 ? (
          <button type="button" className="btn btn--ghost btn--sm" disabled={busy} onClick={() => setStep(step - 1)}>
            {t('admin.student.access.back')}
          </button>
        ) : null}
        <button type="button" className="adm-textlink" disabled={busy} onClick={onCancel}>
          {t('common.cancel')}
        </button>
      </div>
    </div>
  )
}

function AccessCard({ data, userId, onChanged }) {
  const { t, date } = useT()
  const { confirm } = useAdmin()
  const [run, busy] = useSave()
  const [giving, setGiving] = useState(false)
  const planName = (id) => data.plans.find((p) => p.id === id)?.name || id
  const live = data.subs.find(isLive)
  const name = callName(data.profile, t('admin.noName'))

  const end = async () => {
    const ok = await confirm({
      title: t('admin.student.access.endTitle', { name, plan: planName(live.plan_id) }),
      body: t('admin.student.access.endBody', { name }),
      action: t('admin.student.access.endAction'),
    })
    if (!ok) return
    const done = await run(
      async () => must(await supabase.rpc('admin_revoke_plan', { p_subscription_id: live.id })),
      t('admin.student.access.endedOk', { name })
    )
    if (done) onChanged()
  }

  return (
    <Card title={t('admin.student.access.title')}>
      <p className="adm-access-now">
        {live
          ? live.ends_at
            ? t('admin.student.access.has', { name, plan: planName(live.plan_id), date: date(live.ends_at, 'long') })
            : t('admin.student.access.hasNoEnd', { name, plan: planName(live.plan_id) })
          : t('admin.student.access.none', { name })}
      </p>
      {live ? (
        <p className="adm-muted">
          {t('admin.student.access.since', { date: date(live.starts_at, 'long') })} ·{' '}
          {live.source === 'payment' ? t('admin.student.plan.byPayment') : t('admin.student.plan.byAdmin')}
        </p>
      ) : null}

      {giving ? (
        <GiveAccess
          data={data}
          userId={userId}
          live={live}
          name={name}
          planName={planName}
          onCancel={() => setGiving(false)}
          onDone={() => {
            setGiving(false)
            onChanged()
          }}
        />
      ) : (
        <div className="adm-form-actions adm-access-actions">
          <button type="button" className="btn btn--solid" onClick={() => setGiving(true)} disabled={busy}>
            {t('admin.student.access.give')}
          </button>
          {live ? (
            <button type="button" className="adm-textlink is-danger" onClick={end} disabled={busy}>
              {t('admin.student.access.end')}
            </button>
          ) : null}
        </div>
      )}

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

function CertificatesCard({ data, name, onChanged }) {
  const { t } = useT()
  const { confirm } = useAdmin()
  const [run, busy] = useSave()

  const toggle = async (cert) => {
    const revoking = !cert.revoked_at
    if (revoking) {
      const ok = await confirm({
        title: t('admin.student.certs.withdrawTitle', { name, course: cert.course_title }),
        body: t('admin.student.certs.withdrawBody', { name }),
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
            <AccessCard key={data.subs.map((s) => s.id + s.status).join()} data={data} userId={id} onChanged={query.reload} />
            <CoursesCard data={data} userId={id} onChanged={query.reload} />
            <CertificatesCard data={data} name={callName(data.profile, t('admin.noName'))} onChanged={query.reload} />
          </AdminPage>
        )
      }
    </Query>
  )
}

export default StudentDetail
