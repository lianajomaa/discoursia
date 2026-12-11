/**
 * MESSAGES  —  /admin/messages
 * The contact inbox (contact_messages): read, archive, delete, reply by email.
 */

import { useState } from 'react'
import { supabase } from '../../lib/supabase'
import { dateTime, must, useAdminQuery } from '../../lib/admin'
import { AdminPage, Card, Empty, Query, Status, useAdmin, useSave } from '../../components/admin/AdminUI'

const TABS = [
  ['new', 'New'],
  ['read', 'Read'],
  ['archived', 'Archived'],
]

function Messages() {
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
      title: 'Delete this message?',
      body: `From ${message.name}. This cannot be undone.`,
      action: 'Delete',
    })
    if (!ok) return
    const done = await run(
      async () => must(await supabase.from('contact_messages').delete().eq('id', message.id).select('id').single()),
      'Message deleted.'
    )
    if (done) query.setData((list) => list.filter((m) => m.id !== message.id))
  }

  return (
    <AdminPage title="Messages" lead="What visitors have sent through the site.">
      <Card>
        <div className="adm-toolbar">
          <div className="adm-chips" role="group" aria-label="Show">
            {TABS.map(([value, label]) => {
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
                  {label}
                  {count ? ` (${count})` : ''}
                </button>
              )
            })}
          </div>
        </div>

        <Query query={query} label="Loading messages…">
          {(list) => {
            // the open message stays in view even after opening marks it read
            const shown = list.filter((m) => m.status === tab || m.id === openId)
            if (shown.length === 0) {
              return (
                <Empty>
                  {list.length === 0
                    ? 'No messages yet. The Contact page currently opens an email to you instead of a form, so messages arrive in your inbox, not here.'
                    : `No ${tab} messages.`}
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
                        <span>{m.topic || m.message.slice(0, 90)}</span>
                      </span>
                      <span className="meta">{dateTime(m.created_at)}</span>
                    </button>
                    {openId === m.id ? (
                      <div className="adm-message-body">
                        <p className="adm-muted">
                          <a href={`mailto:${m.email}`}>{m.email}</a>
                          {m.topic ? ` · ${m.topic}` : ''}
                        </p>
                        <p className="adm-pre">{m.message}</p>
                        <div className="adm-form-actions">
                          <a
                            className="btn btn--solid btn--sm"
                            href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.topic || 'Your message to Discoursia'}`)}`}
                          >
                            Reply by email
                          </a>
                          {m.status !== 'archived' ? (
                            <button type="button" className="btn btn--ghost btn--sm" disabled={busy} onClick={() => setStatus(m, 'archived', 'Archived.')}>
                              Archive
                            </button>
                          ) : (
                            <button type="button" className="btn btn--ghost btn--sm" disabled={busy} onClick={() => setStatus(m, 'read', 'Moved back to Read.')}>
                              Unarchive
                            </button>
                          )}
                          {m.status === 'read' ? (
                            <button type="button" className="btn btn--ghost btn--sm" disabled={busy} onClick={() => setStatus(m, 'new', 'Marked as new.')}>
                              Mark as new
                            </button>
                          ) : null}
                          <button type="button" className="adm-textlink is-danger" disabled={busy} onClick={() => remove(m)}>
                            Delete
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
