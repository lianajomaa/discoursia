/**
 * ADMINS  —  /admin/admins
 * Who can open this dashboard. Roles change only through admin_set_role in
 * the database, which refuses to remove the last admin and logs each change.
 */

import { useState } from 'react'
import { supabase } from '../../lib/supabase'
import { dateTime, must, shortDate, useAdminQuery } from '../../lib/admin'
import { looksLikeEmail } from '../../lib/authMessages'
import { useAuth } from '../../context/AuthContext'
import { AdminPage, Card, Empty, Query, TextInput, useAdmin, useSave } from '../../components/admin/AdminUI'

const ACTIONS = {
  set_role: (d) => (d.to === 'admin' ? 'made an admin' : 'removed as admin'),
  grant_plan: (d) => `gave the ${d.plan_id} plan`,
  revoke_plan: (d) => `ended the ${d.plan_id} plan`,
  set_course_access: (d) => (d.full_access ? 'opened a course' : 'closed a course'),
}

async function loadAdmins() {
  const [admins, log] = await Promise.all([
    supabase.from('profiles').select('id, full_name, email, created_at').eq('role', 'admin').order('created_at'),
    supabase.from('admin_audit_log').select('id, actor_id, action, row_id, details, created_at').order('created_at', { ascending: false }).limit(30),
  ])
  const logRows = must(log)
  const ids = [...new Set(logRows.flatMap((r) => [r.actor_id, r.details?.user_id, r.action === 'set_role' ? r.row_id : null]).filter(Boolean))]
  const people = ids.length ? must(await supabase.from('profiles').select('id, full_name, email').in('id', ids)) : []
  const name = new Map(people.map((p) => [p.id, p.full_name || p.email]))
  return {
    admins: must(admins),
    log: logRows.map((r) => ({
      ...r,
      actor: name.get(r.actor_id) || 'Someone',
      target: name.get(r.details?.user_id || r.row_id) || 'a deleted account',
    })),
  }
}

function Admins() {
  const { user, refreshProfile } = useAuth()
  const { confirm } = useAdmin()
  const [run, busy] = useSave()
  const [email, setEmail] = useState('')
  const [problem, setProblem] = useState('')
  const query = useAdminQuery('admins', loadAdmins)

  const add = async (event) => {
    event.preventDefault()
    setProblem('')
    const wanted = email.trim().toLowerCase()
    if (!looksLikeEmail(wanted)) {
      setProblem('Enter their email address.')
      return
    }
    const { data: person, error } = await supabase
      .from('profiles')
      .select('id, full_name, email, role')
      .ilike('email', wanted.replace(/[\\%_]/g, (c) => `\\${c}`))
      .maybeSingle()
    if (error) {
      setProblem('Could not look that account up. Try again.')
      return
    }
    if (!person) {
      setProblem('No account uses that email. Ask them to sign up and confirm their email first, then add them here.')
      return
    }
    if (person.role === 'admin') {
      setProblem(`${person.full_name || person.email} is already an admin.`)
      return
    }
    const ok = await confirm({
      title: `Make ${person.full_name || person.email} an admin?`,
      body: 'They will be able to see every student, give plans, change prices and edit or delete any course.',
      action: 'Make admin',
      danger: false,
    })
    if (!ok) return
    const done = await run(
      async () => must(await supabase.rpc('admin_set_role', { p_user_id: person.id, p_role: 'admin' })),
      `${person.full_name || person.email} is now an admin. They may need to sign out and in again.`
    )
    if (done) {
      setEmail('')
      query.reload()
    }
  }

  const remove = async (person) => {
    const self = person.id === user?.id
    const ok = await confirm({
      title: self ? 'Remove your own admin rights?' : `Remove ${person.full_name || person.email} as admin?`,
      body: self
        ? 'You will lose access to this dashboard straight away. Another admin would have to add you back.'
        : 'They keep their account and their learning, but can no longer open the admin dashboard.',
      action: 'Remove admin',
    })
    if (!ok) return
    const done = await run(
      async () => must(await supabase.rpc('admin_set_role', { p_user_id: person.id, p_role: 'student' })),
      self ? 'You are no longer an admin.' : 'Admin removed.'
    )
    if (done) {
      if (self) await refreshProfile()
      else query.reload()
    }
  }

  return (
    <AdminPage title="Admins" lead="People who can open this dashboard.">
      <Query query={query} label="Loading admins…">
        {({ admins, log }) => (
          <>
            <Card>
              <ul className="adm-rows is-plain">
                {admins.map((person) => (
                  <li key={person.id}>
                    <span className="main">
                      <strong>
                        {person.full_name || 'No name yet'}
                        {person.id === user?.id ? ' (you)' : ''}
                      </strong>
                      <span>{person.email}</span>
                    </span>
                    <span className="meta adm-actions">
                      Joined {shortDate(person.created_at)}
                      <button
                        type="button"
                        className="adm-textlink is-danger"
                        disabled={busy || admins.length <= 1}
                        title={admins.length <= 1 ? 'The last admin cannot be removed.' : undefined}
                        onClick={() => remove(person)}
                      >
                        Remove
                      </button>
                    </span>
                  </li>
                ))}
              </ul>
              {admins.length <= 1 ? <p className="adm-foot-note">The last admin cannot be removed. Add someone else first.</p> : null}
            </Card>

            <Card title="Add an admin" lead="They must already have an account with a confirmed email.">
              <form className="adm-form adm-inline-form" onSubmit={add} noValidate>
                <TextInput label="Their email" type="email" value={email} onChange={setEmail} maxLength={320} autoComplete="off" hint={problem || undefined} />
                <div className="adm-form-actions">
                  <button type="submit" className="btn btn--solid btn--sm" disabled={busy || !email.trim()}>
                    Add admin
                  </button>
                </div>
              </form>
            </Card>

            <Card title="Recent admin actions" lead="Plans, course access and admin changes, newest first.">
              {log.length === 0 ? (
                <Empty>Nothing yet.</Empty>
              ) : (
                <ul className="adm-rows is-plain is-compact">
                  {log.map((row) => (
                    <li key={row.id}>
                      <span className="main">
                        <span>
                          <strong>{row.actor}</strong> {(ACTIONS[row.action] || (() => row.action))(row.details || {})}
                          {row.action !== 'set_role' || row.row_id !== row.actor_id ? ` for ${row.target}` : ''}
                        </span>
                      </span>
                      <span className="meta">{dateTime(row.created_at)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </>
        )}
      </Query>
    </AdminPage>
  )
}

export default Admins
