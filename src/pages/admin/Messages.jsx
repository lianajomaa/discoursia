/**
 * MESSAGES  —  /admin/messages
 * The contact inbox (contact_messages): read, archive, delete, reply by email.
 * Topics from the Contact form are codes; topicLabel() shows them in words.
 * Archiving asks nothing (it can be undone); deleting asks first.
 */

import { useState } from 'react'
import { supabase } from '../../lib/supabase'
import { MESSAGES_CHANGED, dateTime, must, topicLabel, useAdminQuery } from '../../lib/admin'
import { AdminPage, Card, Empty, Query, Status, useAdmin, useSave } from '../../components/admin/AdminUI'
import { useT } from '../../i18n/index.jsx'

const TABS = [
  ['new', 'admin.messages.tab.new'],
  ['read', 'admin.messages.tab.read'],
  ['archived', 'admin.messages.tab.archived'],
]

function Messages() {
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
      window.dispatchEvent(new Event(MESSAGES_CHANGED))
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
      window.dispatchEvent(new Event(MESSAGES_CHANGED))
    }
  }

  return (
    <AdminPage title={t('admin.nav.messages')} lead={t('admin.messages.lead')}>
      <Card>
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
              return (
                <Empty>
                  {list.length === 0
                    ? t('admin.messages.emptyAll')
                    : t(`admin.messages.empty.${tab}`)}
                </Empty>
              )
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
    </AdminPage>
  )
}

export default Messages
