/**
 * MESSAGES  —  /admin/messages   (?tab=students | ?tab=website)
 *
 * The inbox, in two tabs that are never mixed (part 10):
 *   Students           conversations from the Help page (support_threads,
 *                      update 011): the student, their plan, the attached
 *                      lesson with a link, the conversation and a reply box.
 *                      A reply goes through admin_reply_support(): the
 *                      student sees it signed "The Discoursia team"; which
 *                      admin wrote it is kept only in the audit log.
 *                      Close / open again, and delete (asks first).
 *   Website enquiries  the Contact page inbox (contact_messages): read,
 *                      archive, mark as new, delete, "Reply by email".
 * Topics from the Contact form are codes; topicLabel() shows them in words.
 * Archiving asks nothing (it can be undone); deleting asks first.
 */

import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { MESSAGES_CHANGED, dateTime, must, shortDate, topicLabel, useAdminQuery } from '../../lib/admin'
import { useInboxCounts } from '../../lib/inbox'
import { AdminPage, Card, Empty, Query, Status, useAdmin, useSave } from '../../components/admin/AdminUI'
import { useT } from '../../i18n/index.jsx'

const changed = () => window.dispatchEvent(new Event(MESSAGES_CHANGED))

/* ------------------------------------------------------------------ *
 * Website enquiries (the Contact page) — as before part 10
 * ------------------------------------------------------------------ */

const TABS = [
  ['new', 'admin.messages.tab.new'],
  ['read', 'admin.messages.tab.read'],
  ['archived', 'admin.messages.tab.archived'],
]

function WebsiteInbox() {
  const { t, num } = useT()
  const { confirm } = useAdmin()
  const [run, busy] = useSave()
  const [tab, setTab] = useState('new')
  const [openId, setOpenId] = useState(null)
  const query = useAdminQuery('messages', async () =>
    must(await supabase.from('contact_messages').select('*').order('created_at', { ascending: false }).limit(500))
  )

  const setStatus = async (message, status, okText) => {
    const done = await run(
      async () =>
        must(await supabase.from('contact_messages').update({ status }).eq('id', message.id).select('id').single()),
      okText
    )
    if (done) {
      query.setData((list) => list.map((m) => (m.id === message.id ? { ...m, status } : m)))
      changed()
      if (okText) setOpenId(null) // a deliberate move (archive etc.) closes it
    }
  }

  const open = (message) => {
    const next = openId === message.id ? null : message.id
    setOpenId(next)
    // opening a new message marks it read, quietly
    if (next && message.status === 'new') setStatus(message, 'read', null)
  }

  const remove = async (message) => {
    const ok = await confirm({
      title: t('admin.messages.deleteTitle'),
      body: t('admin.messages.deleteBody', { name: message.name }),
      action: t('admin.messages.delete'),
    })
    if (!ok) return
    const done = await run(
      async () => must(await supabase.from('contact_messages').delete().eq('id', message.id).select('id').single()),
      t('admin.messages.deletedOk')
    )
    if (done) {
      query.setData((list) => list.filter((m) => m.id !== message.id))
      changed()
    }
  }

  return (
    <Card>
      <p className="adm-muted adm-inbox-lead">{t('inbox.website.lead')}</p>
      <div className="adm-toolbar">
        <div className="adm-chips" role="group" aria-label={t('admin.messages.show')}>
          {TABS.map(([value, labelKey]) => {
            const count = (query.data || []).filter((m) => m.status === value).length
            return (
              <button
                key={value}
                type="button"
                className={tab === value ? 'adm-chip is-on' : 'adm-chip'}
                aria-pressed={tab === value}
                onClick={() => {
                  setTab(value)
                  setOpenId(null)
                }}
              >
                {t(labelKey)}
                {count ? ` (${num(count)})` : ''}
              </button>
            )
          })}
        </div>
      </div>

      <Query query={query} label={t('admin.messages.loading')}>
        {(list) => {
          // the open message stays in view even after opening marks it read
          const shown = list.filter((m) => m.status === tab || m.id === openId)
          if (shown.length === 0) {
            return <Empty>{list.length === 0 ? t('admin.messages.emptyAll') : t(`admin.messages.empty.${tab}`)}</Empty>
          }
          return (
            <ul className="adm-rows is-plain">
              {shown.map((m) => (
                <li key={m.id} className="adm-message">
                  <button type="button" className="adm-message-head" aria-expanded={openId === m.id} onClick={() => open(m)}>
                    <span className="main">
                      <strong>
                        {m.name}
                        {m.status === 'new' ? <Status value="new" /> : null}
                      </strong>
                      <span>{topicLabel(t, m.topic) || m.message.slice(0, 90)}</span>
                    </span>
                    <span className="meta">{dateTime(m.created_at)}</span>
                  </button>
                  {openId === m.id ? (
                    <div className="adm-message-body">
                      <p className="adm-muted">
                        <a href={`mailto:${m.email}`}>{m.email}</a>
                        {m.topic ? ` · ${topicLabel(t, m.topic)}` : ''}
                      </p>
                      <p className="adm-pre">{m.message}</p>
                      <div className="adm-form-actions">
                        <a
                          className="btn btn--solid btn--sm"
                          href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${topicLabel(t, m.topic) || t('admin.messages.replySubject')}`)}`}
                        >
                          {t('admin.messages.reply')}
                        </a>
                        {m.status !== 'archived' ? (
                          <button type="button" className="btn btn--ghost btn--sm" disabled={busy} onClick={() => setStatus(m, 'archived', t('admin.messages.archivedOk'))}>
                            {t('admin.messages.archive')}
                          </button>
                        ) : (
                          <button type="button" className="btn btn--ghost btn--sm" disabled={busy} onClick={() => setStatus(m, 'read', t('admin.messages.unarchivedOk'))}>
                            {t('admin.messages.unarchive')}
                          </button>
                        )}
                        {m.status === 'read' ? (
                          <button type="button" className="btn btn--ghost btn--sm" disabled={busy} onClick={() => setStatus(m, 'new', t('admin.messages.markedNewOk'))}>
                            {t('admin.messages.markNew')}
                          </button>
                        ) : null}
                        <button type="button" className="adm-textlink is-danger" disabled={busy} onClick={() => remove(m)}>
                          {t('admin.messages.delete')}
                        </button>
                      </div>
                    </div>
                  ) : null}
                </li>
              ))}
            </ul>
          )
        }}
      </Query>
    </Card>
  )
}

/* ------------------------------------------------------------------ *
 * Students (the Help page)
 * ------------------------------------------------------------------ */

const THREAD_TABS = ['sent', 'answered', 'closed']

/** Threads with the student, their active plan and the attached lesson. */
async function loadThreads() {
  const threads = must(
    await supabase
      .from('support_threads')
      .select('id, user_id, topic, lesson_id, subject, status, last_message_at, created_at, profiles(full_name, email), support_messages(id, author, body, created_at, read_at)')
      .order('last_message_at', { ascending: false })
      .limit(300)
  )
  const users = [...new Set(threads.map((th) => th.user_id))]
  const lessonIds = [...new Set(threads.map((th) => th.lesson_id).filter(Boolean))]
  const [subs, plans, lessons, courses] = await Promise.all([
    users.length
      ? supabase.from('subscriptions').select('user_id, plan_id, ends_at').eq('status', 'active').in('user_id', users)
      : { data: [] },
    supabase.from('plans').select('id, name'),
    lessonIds.length ? supabase.from('lessons').select('id, key, title, course_id').in('id', lessonIds) : { data: [] },
    supabase.from('courses').select('id, slug, title'),
  ])
  // the extras are optional: without them the conversation still shows
  const planName = new Map((plans.data || []).map((p) => [p.id, p.name]))
  const planOf = new Map((subs.data || []).map((s) => [s.user_id, { name: planName.get(s.plan_id) || s.plan_id, ends: s.ends_at }]))
  const courseById = new Map((courses.data || []).map((c) => [c.id, c]))
  const lessonById = new Map(
    (lessons.data || []).map((l) => [l.id, { ...l, course: courseById.get(l.course_id) || null }])
  )
  return threads.map((th) => ({
    ...th,
    messages: [...(th.support_messages || [])].sort((a, b) => a.created_at.localeCompare(b.created_at)),
    plan: planOf.get(th.user_id) || null,
    lesson: th.lesson_id ? lessonById.get(th.lesson_id) || { missing: true } : null,
  }))
}

function ThreadBody({ thread, busy, onReply, onStatus, onDelete }) {
  const { t } = useT()
  const [text, setText] = useState('')
  const [error, setError] = useState('')
  const name = thread.profiles?.full_name || t('inbox.st.unnamed')
  const lesson = thread.lesson

  const send = async () => {
    if (!text.trim()) {
      setError(t('inbox.st.empty'))
      return
    }
    setError('')
    if (await onReply(thread, text.trim())) setText('')
  }

  return (
    <div className="adm-message-body">
      <dl className="adm-thread-meta">
        <div>
          <dt>{t('inbox.st.student')}</dt>
          <dd>
            <Link to={`/admin/students/${thread.user_id}`}>{name}</Link>
            {thread.profiles?.email ? (
              <>
                <br />
                <span className="adm-muted" dir="ltr">{thread.profiles.email}</span>
              </>
            ) : null}
          </dd>
        </div>
        <div>
          <dt>{t('inbox.st.plan')}</dt>
          <dd>
            {thread.plan
              ? thread.plan.ends
                ? t('inbox.st.planUntil', { plan: thread.plan.name, date: shortDate(thread.plan.ends) })
                : thread.plan.name
              : t('inbox.st.noPlan')}
          </dd>
        </div>
        <div>
          <dt>{t('inbox.st.lesson')}</dt>
          <dd>
            {!lesson ? (
              t('inbox.st.noLesson')
            ) : lesson.missing || !lesson.course ? (
              t('inbox.st.lessonRemoved')
            ) : (
              <>
                {lesson.title}
                <span className="adm-muted"> · {lesson.course.title}</span>
                <br />
                <Link to={`/courses/${lesson.course.slug}/lessons/${lesson.key}`}>{t('inbox.st.openLesson')}</Link>
                {' · '}
                <Link to={`/admin/courses/${lesson.course_id}/lessons/${lesson.id}`}>{t('inbox.st.editLesson')}</Link>
              </>
            )}
          </dd>
        </div>
      </dl>

      <ol className="adm-convo">
        {thread.messages.map((m) => (
          <li key={m.id} className={m.author === 'team' ? 'is-team' : undefined}>
            <p className="who">
              <strong>{m.author === 'team' ? t('inbox.st.team') : name}</strong> · {dateTime(m.created_at)}
            </p>
            <p className="adm-pre" dir="auto">{m.body}</p>
          </li>
        ))}
      </ol>

      <div className="adm-field adm-reply-box">
        <label htmlFor={`reply-${thread.id}`}>
          <span>{t('inbox.st.replyLabel')}</span>
        </label>
        <textarea id={`reply-${thread.id}`} rows={4} maxLength={4000} value={text} onChange={(e) => setText(e.target.value)} />
        <small>{error || t('inbox.st.replyHint')}</small>
      </div>
      <div className="adm-form-actions">
        <button type="button" className="btn btn--solid btn--sm" disabled={busy} onClick={send}>
          {busy ? t('inbox.st.sending') : t('inbox.st.send')}
        </button>
        {thread.status !== 'closed' ? (
          <button type="button" className="btn btn--ghost btn--sm" disabled={busy} onClick={() => onStatus(thread, 'closed', t('inbox.st.closedOk'))}>
            {t('inbox.st.close')}
          </button>
        ) : (
          <button type="button" className="btn btn--ghost btn--sm" disabled={busy} onClick={() => onStatus(thread, 'sent', t('inbox.st.reopenedOk'))}>
            {t('inbox.st.reopen')}
          </button>
        )}
        <button type="button" className="adm-textlink is-danger" disabled={busy} onClick={() => onDelete(thread)}>
          {t('inbox.st.delete')}
        </button>
      </div>
    </div>
  )
}

function StudentInbox() {
  const { t, num } = useT()
  const { confirm } = useAdmin()
  const [run, busy] = useSave()
  const [tab, setTab] = useState('sent')
  const [openId, setOpenId] = useState(null)
  const query = useAdminQuery('support', loadThreads)

  const patch = (id, change) => query.setData((list) => list.map((th) => (th.id === id ? { ...th, ...change(th) } : th)))

  const reply = async (thread, body) => {
    let messageId = null
    const done = await run(async () => {
      messageId = must(await supabase.rpc('admin_reply_support', { p_thread_id: thread.id, p_body: body }))
    }, t('inbox.st.sentOk'))
    if (done) {
      const now = new Date().toISOString()
      patch(thread.id, (th) => ({
        status: 'answered',
        last_message_at: now,
        messages: [...th.messages, { id: messageId || `local-${now}`, author: 'team', body, created_at: now, read_at: null }],
      }))
      changed()
    }
    return done
  }

  const setStatus = async (thread, status, okText) => {
    const done = await run(
      async () => must(await supabase.rpc('admin_set_support_status', { p_thread_id: thread.id, p_status: status })),
      okText
    )
    if (done) {
      patch(thread.id, () => ({ status }))
      changed()
    }
  }

  const remove = async (thread) => {
    const ok = await confirm({
      title: t('inbox.st.deleteTitle'),
      body: t('inbox.st.deleteBody', { name: thread.profiles?.full_name || t('inbox.st.unnamed') }),
      action: t('inbox.st.delete'),
    })
    if (!ok) return
    const done = await run(
      async () => must(await supabase.from('support_threads').delete().eq('id', thread.id).select('id').single()),
      t('inbox.st.deletedOk')
    )
    if (done) {
      query.setData((list) => list.filter((th) => th.id !== thread.id))
      setOpenId(null)
      changed()
    }
  }

  return (
    <Card>
      <div className="adm-toolbar">
        <div className="adm-chips" role="group" aria-label={t('inbox.st.show')}>
          {THREAD_TABS.map((value) => {
            const count = (query.data || []).filter((th) => th.status === value).length
            return (
              <button
                key={value}
                type="button"
                className={tab === value ? 'adm-chip is-on' : 'adm-chip'}
                aria-pressed={tab === value}
                onClick={() => {
                  setTab(value)
                  setOpenId(null)
                }}
              >
                {t(`inbox.st.tab.${value}`)}
                {count ? ` (${num(count)})` : ''}
              </button>
            )
          })}
        </div>
      </div>

      <Query query={query} label={t('inbox.st.loading')}>
        {(list) => {
          // the open conversation stays in view after a reply moves it
          const shown = list.filter((th) => th.status === tab || th.id === openId)
          if (shown.length === 0) {
            return <Empty>{list.length === 0 ? t('inbox.st.emptyAll') : t(`inbox.st.empty.${tab}`)}</Empty>
          }
          return (
            <ul className="adm-rows is-plain">
              {shown.map((th) => (
                <li key={th.id} className="adm-message">
                  <button type="button" className="adm-message-head" aria-expanded={openId === th.id} onClick={() => setOpenId(openId === th.id ? null : th.id)}>
                    <span className="main">
                      <strong>
                        {th.profiles?.full_name || t('inbox.st.unnamed')}
                        {th.status === 'sent' ? <Status value="new">{t('inbox.st.status.sent')}</Status> : null}
                      </strong>
                      <span>
                        {t(`inbox.topic.${th.topic}`)}
                        {th.subject ? ` · ${th.subject.slice(0, 90)}` : ''}
                      </span>
                    </span>
                    <span className="meta">{dateTime(th.last_message_at)}</span>
                  </button>
                  {openId === th.id ? (
                    <ThreadBody thread={th} busy={busy} onReply={reply} onStatus={setStatus} onDelete={remove} />
                  ) : null}
                </li>
              ))}
            </ul>
          )
        }}
      </Query>
    </Card>
  )
}

/* ------------------------------------------------------------------ *
 * The page: two tabs
 * ------------------------------------------------------------------ */

function Messages() {
  const { t, num } = useT()
  const [params, setParams] = useSearchParams()
  const counts = useInboxCounts(params.toString())
  const tab = params.get('tab') === 'website' ? 'website' : 'students'
  const tabs = [
    { id: 'students', count: counts.students },
    { id: 'website', count: counts.website },
  ]

  return (
    <AdminPage title={t('admin.nav.messages')} lead={t('inbox.lead')}>
      <div className="adm-inbox-tabs" role="tablist" aria-label={t('inbox.tabs')}>
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            id={`inbox-tab-${item.id}`}
            aria-selected={tab === item.id}
            aria-controls="inbox-panel"
            className={tab === item.id ? 'is-on' : undefined}
            onClick={() => setParams(item.id === 'students' ? {} : { tab: item.id }, { replace: true })}
          >
            {t(`inbox.tab.${item.id}`)}
            {item.count ? <span className="adm-nav-count">{num(item.count)}</span> : null}
          </button>
        ))}
      </div>
      <div id="inbox-panel" role="tabpanel" aria-labelledby={`inbox-tab-${tab}`}>
        {tab === 'students' ? <StudentInbox /> : <WebsiteInbox />}
      </div>
    </AdminPage>
  )
}

export default Messages
