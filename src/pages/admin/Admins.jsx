/**
 * ADMINS  —  /admin/settings/admins (a tab of Settings)
 * Who can open this dashboard. Admin rights change only through admin_set_role in
 * the database, which refuses to remove the last admin and logs each change.
 */

import { useState } from 'react'
import { supabase } from '../../lib/supabase'
import { dateTime, must, shortDate, useAdminQuery } from '../../lib/admin'
import { looksLikeEmail } from '../../lib/authMessages'
import { useAuth } from '../../context/AuthContext'
import { Card, Empty, Query, TextInput, useAdmin, useSave } from '../../components/admin/AdminUI'
import { SettingsSection } from './SettingsHub'
import { useT } from '../../i18n/index.jsx'

/**
 * The dictionary key for one audit log row. Each sentence names {actor},
 * and {target} unless an admin changed their own role.
 */
function actionKey(row) {
  const d = row.details || {}
  const self = row.action === 'set_role' && row.row_id === row.actor_id
  switch (row.action) {
    case 'set_role':
      if (d.to === 'admin') return self ? 'admin.admins.log.madeAdminSelf' : 'admin.admins.log.madeAdmin'
      return self ? 'admin.admins.log.removedAdminSelf' : 'admin.admins.log.removedAdmin'
    case 'grant_plan':
      return 'admin.admins.log.grantPlan'
    case 'revoke_plan':
      return 'admin.admins.log.revokePlan'
    case 'set_course_access':
      return d.full_access ? 'admin.admins.log.openedCourse' : 'admin.admins.log.closedCourse'
    default:
      return row.target ? 'admin.admins.log.other' : 'admin.admins.log.otherSelf'
  }
}

async function loadAdmins() {
  const [admins, log, plans] = await Promise.all([
    supabase.from('profiles').select('id, full_name, email, created_at').eq('role', 'admin').order('created_at'),
    supabase.from('admin_audit_log').select('id, actor_id, action, row_id, details, created_at').order('created_at', { ascending: false }).limit(30),
    supabase.from('plans').select('id, name'),
  ])
  const planName = new Map((plans.data || []).map((p) => [p.id, p.name]))
  const logRows = must(log)
  const ids = [...new Set(logRows.flatMap((r) => [r.actor_id, r.details?.user_id, r.action === 'set_role' ? r.row_id : null]).filter(Boolean))]
  const people = ids.length ? must(await supabase.from('profiles').select('id, full_name, email').in('id', ids)) : []
  const name = new Map(people.map((p) => [p.id, p.full_name || p.email]))
  return {
    admins: must(admins),
    // null names are filled in at render time ("Someone", "a deleted account")
    log: logRows.map((r) => ({
      ...r,
      actor: name.get(r.actor_id) || null,
      target: name.get(r.details?.user_id || r.row_id) || null,
      plan: planName.get(r.details?.plan_id) || r.details?.plan_id || '',
    })),
  }
}

function Admins() {
  const { user, refreshProfile } = useAuth()
  const { t, tr } = useT()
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
      setProblem(t('admin.admins.add.needEmail'))
      return
    }
    const { data: person, error } = await supabase
      .from('profiles')
      .select('id, full_name, email, role')
      .ilike('email', wanted.replace(/[\\%_]/g, (c) => `\\${c}`))
      .maybeSingle()
    if (error) {
      setProblem(t('admin.admins.add.lookupFailed'))
      return
    }
    if (!person) {
      setProblem(t('admin.admins.add.noAccount'))
      return
    }
    const name = person.full_name || person.email
    if (person.role === 'admin') {
      setProblem(t('admin.admins.add.already', { name }))
      return
    }
    const ok = await confirm({
      title: t('admin.admins.add.confirmTitle', { name }),
      body: t('admin.admins.add.confirmBody'),
      action: t('admin.admins.add.confirmAction'),
      danger: false,
    })
    if (!ok) return
    const done = await run(
      async () => must(await supabase.rpc('admin_set_role', { p_user_id: person.id, p_role: 'admin' })),
      t('admin.admins.add.ok', { name })
    )
    if (done) {
      setEmail('')
      query.reload()
    }
  }

  const remove = async (person) => {
    const self = person.id === user?.id
    const ok = await confirm({
      title: self ? t('admin.admins.remove.selfTitle') : t('admin.admins.remove.title', { name: person.full_name || person.email }),
      body: self ? t('admin.admins.remove.selfBody') : t('admin.admins.remove.body'),
      action: t('admin.admins.remove.action'),
    })
    if (!ok) return
    const done = await run(
      async () => must(await supabase.rpc('admin_set_role', { p_user_id: person.id, p_role: 'student' })),
      self ? t('admin.admins.remove.selfOk') : t('admin.admins.remove.ok')
    )
    if (done) {
      if (self) await refreshProfile()
      else query.reload()
    }
  }

  return (
    <SettingsSection lead={t('admin.admins.lead')}>
      <Query query={query} label={t('admin.admins.loading')}>
        {({ admins, log }) => (
          <>
            <Card>
              <ul className="adm-rows is-plain">
                {admins.map((person) => (
                  <li key={person.id}>
                    <span className="main">
                      <strong>
                        {person.full_name || t('admin.noName')}
                        {person.id === user?.id ? t('admin.admins.you') : ''}
                      </strong>
                      <span>{person.email}</span>
                    </span>
                    <span className="meta adm-actions">
                      {t('admin.joined', { date: shortDate(person.created_at) })}
                      <button
                        type="button"
                        className="adm-textlink is-danger"
                        disabled={busy || admins.length <= 1}
                        title={admins.length <= 1 ? t('admin.admins.lastAdmin') : undefined}
                        onClick={() => remove(person)}
                      >
                        {t('admin.admins.remove')}
                      </button>
                    </span>
                  </li>
                ))}
              </ul>
              {admins.length <= 1 ? <p className="adm-foot-note">{t('admin.admins.lastAdminNote')}</p> : null}
            </Card>

            <Card title={t('admin.admins.add.title')} lead={t('admin.admins.add.lead')}>
              <form className="adm-form adm-inline-form" onSubmit={add} noValidate>
                <TextInput label={t('admin.admins.add.email')} type="email" dir="ltr" value={email} onChange={setEmail} maxLength={320} autoComplete="off" hint={problem || undefined} />
                <div className="adm-form-actions">
                  <button type="submit" className="btn btn--solid btn--sm" disabled={busy || !email.trim()}>
                    {t('admin.admins.add.button')}
                  </button>
                </div>
              </form>
            </Card>

            <Card title={t('admin.admins.log.title')} lead={t('admin.admins.log.lead')}>
              {log.length === 0 ? (
                <Empty>{t('admin.admins.log.empty')}</Empty>
              ) : (
                <ul className="adm-rows is-plain is-compact">
                  {log.map((row) => (
                    <li key={row.id}>
                      <span className="main">
                        <span>
                          {tr(actionKey(row), {
                            actor: <strong>{row.actor || t('admin.admins.log.someone')}</strong>,
                            target: row.target || t('admin.admins.log.deleted'),
                            plan: row.plan,
                          })}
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
    </SettingsSection>
  )
}

export default Admins
