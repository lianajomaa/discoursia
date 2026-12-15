/**
 * ONE GROUP  —  /admin/courses/groups/:groupId  (part 12)
 *
 * 1 Group details: name (English, Arabic), the start Sunday, how students
 *   join (open to everyone or with an invite code). The course is fixed
 *   once the group exists (members belong to that course).
 * 2 Invite code (code groups): shown large, Copy, Make a new code (asks
 *   first: the old code stops working, members stay).
 * 3 Weekly milestones: one per week, English and Arabic titles, an optional
 *   module. "Suggest one module per week" fills them from the course's
 *   modules (asks first when it would replace milestones); every row stays
 *   editable. Details and milestones share one Save bar (StickySave) and
 *   warn before leaving with unsaved changes.
 * 4 Progress (#progress): members, steps this week, how many reached this
 *   week's milestone, and each member's progress (admins only; names and
 *   emails are never shown to students). Take a member out (asks first).
 * 5 Close the group (asks first, says what happens to students) or open it
 *   again.
 */

import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useParams, useSearchParams } from 'react-router-dom'
import { Check, Copy, EyeOff } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { dateTime, must, useAdminQuery } from '../../lib/admin'
import { weekWords } from '../../lib/groups'
import { StartField } from './Groups'
import {
  AdminPage,
  Card,
  Empty,
  Query,
  Select,
  StickySave,
  TextInput,
  useAdmin,
  useSave,
  useUnsavedWarning,
} from '../../components/admin/AdminUI'
import { useT } from '../../i18n/index.jsx'

async function loadGroup(id) {
  const group = must(await supabase.from('course_groups').select('*').eq('id', id).single())
  const [course, modules, milestones, code] = await Promise.all([
    supabase.from('courses').select('id, title, status').eq('id', group.course_id).single(),
    supabase.from('modules').select('id, title, title_ar, position').eq('course_id', group.course_id).order('position'),
    supabase.from('group_milestones').select('*').eq('group_id', id).order('week'),
    supabase.from('group_invite_codes').select('code').eq('group_id', id).maybeSingle(),
  ])
  return {
    group,
    course: must(course),
    modules: must(modules),
    milestones: must(milestones),
    code: must(code)?.code || null,
  }
}

const formFrom = (data) => ({
  name: data.group.name,
  name_ar: data.group.name_ar || '',
  starts_on: data.group.starts_on,
  join_mode: data.group.join_mode,
  milestones: data.milestones.map((m) => ({
    week: m.week,
    title: m.title,
    title_ar: m.title_ar || '',
    module_id: m.module_id || '',
  })),
})

/** "ABCD-EFGH": easier to read aloud and type. */
const showCode = (code) => (code ? `${code.slice(0, 4)}-${code.slice(4)}` : '')

function InviteCode({ groupId, code, onChange }) {
  const { t } = useT()
  const { confirm, notify } = useAdmin()
  const [run, busy] = useSave()
  const [copied, setCopied] = useState(false)

  const make = async () => {
    if (code) {
      const ok = await confirm({
        title: t('groups.admin.code.newTitle'),
        body: t('groups.admin.code.newBody'),
        action: t('groups.admin.code.newAction'),
      })
      if (!ok) return
    }
    let next = null
    const done = await run(async () => {
      next = must(await supabase.rpc('admin_new_group_code', { p_group: groupId }))
    }, t('groups.admin.code.made'))
    if (done) onChange(next)
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(showCode(code))
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2500)
    } catch {
      notify.error(t('groups.admin.code.copyFailed'))
    }
  }

  return (
    <Card title={t('groups.admin.code.title')} lead={t('groups.admin.code.lead')}>
      {code ? (
        <div className="gra-code">
          <span className="gra-code-v" dir="ltr">
            {showCode(code)}
          </span>
          <button type="button" className="btn btn--ghost btn--sm" onClick={copy}>
            {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}{' '}
            {copied ? t('groups.admin.code.copied') : t('groups.admin.code.copy')}
          </button>
          <button type="button" className="adm-textlink" disabled={busy} onClick={make}>
            {t('groups.admin.code.new')}
          </button>
        </div>
      ) : (
        <div className="gra-code">
          <p>{t('groups.admin.code.none')}</p>
          <button type="button" className="btn btn--ghost btn--sm" disabled={busy} onClick={make}>
            {t('groups.admin.code.make')}
          </button>
        </div>
      )}
    </Card>
  )
}

function Progress({ groupId, version, onRemoved }) {
  const { t, num } = useT()
  const { confirm } = useAdmin()
  const [run, busy] = useSave()
  const query = useAdminQuery(`group-progress:${groupId}:${version}`, async () =>
    must(await supabase.rpc('admin_group_progress', { p_group: groupId }))
  )

  const remove = async (row) => {
    const ok = await confirm({
      title: t('groups.admin.remove.title', { name: row.name || row.email }),
      body: t('groups.admin.remove.body'),
      action: t('groups.admin.remove.action'),
    })
    if (!ok) return
    const done = await run(
      async () => must(await supabase.from('group_members').delete().eq('group_id', groupId).eq('user_id', row.user_id).select('user_id')),
      t('groups.admin.remove.done')
    )
    if (done) onRemoved()
  }

  return (
    <Card id="progress" title={t('groups.admin.progress.title')} lead={t('groups.admin.progress.lead')}>
      <Query query={query} label={t('groups.admin.progress.loading')}>
        {(p) => (
          <>
            <div className="adm-tiles">
              <div className="adm-tile">
                <span className="n">{num(p.members)}</span>
                <span className="l">{t('groups.admin.progress.members')}</span>
              </div>
              <div className="adm-tile">
                <span className="n">{num(p.steps_week)}</span>
                <span className="l">{t('groups.admin.progress.steps')}</span>
              </div>
              <div className="adm-tile">
                <span className="n">{p.has_module ? `${num(p.reached)}/${num(p.members)}` : '–'}</span>
                <span className="l">
                  {p.week < 1
                    ? t('groups.admin.progress.notStarted')
                    : p.has_module
                      ? t('groups.admin.progress.reached', { n: num(p.week) })
                      : t('groups.admin.progress.noModule')}
                </span>
              </div>
            </div>
            {p.rows.length === 0 ? (
              <Empty>{t('groups.admin.progress.empty')}</Empty>
            ) : (
              <ul className="adm-rows is-plain">
                {p.rows.map((row) => (
                  <li key={row.user_id}>
                    <span className="main">
                      <Link to={`/admin/students/${row.user_id}`} className="adm-title-link">
                        {row.name || row.email}
                      </Link>
                      <span dir="ltr" className="gra-email">{row.email}</span>
                      <span>
                        {t('groups.admin.progress.row', {
                          week: num(row.steps_week),
                          done: num(row.steps_done),
                          total: num(p.steps_total),
                        })}
                      </span>
                      <span>
                        {t('groups.admin.progress.joined', { date: dateTime(row.joined_at) })}
                        {row.hidden ? (
                          <>
                            {' · '}
                            <EyeOff size={12} aria-hidden="true" /> {t('groups.admin.progress.hidden')}
                          </>
                        ) : null}
                      </span>
                    </span>
                    <span className="meta adm-actions">
                      {row.reached === true ? (
                        <span className="gra-ok">
                          <Check size={13} aria-hidden="true" /> {t('groups.admin.progress.reachedRow')}
                        </span>
                      ) : row.reached === false ? (
                        <span>{t('groups.admin.progress.notYet')}</span>
                      ) : null}
                      <button type="button" className="adm-textlink" disabled={busy} onClick={() => remove(row)}>
                        {t('groups.admin.remove.button')}
                      </button>
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </Query>
    </Card>
  )
}

function Editor({ data, onSaved, reload }) {
  const { t, num, date } = useT()
  const { confirm } = useAdmin()
  const [run, busy] = useSave()
  const [params] = useSearchParams()
  const { hash } = useLocation()
  const [form, setForm] = useState(() => formFrom(data))
  const [code, setCode] = useState(data.code)
  const [version, setVersion] = useState(0)
  const saved = useMemo(() => JSON.stringify(formFrom(data)), [data])
  const dirty = JSON.stringify(form) !== saved
  useUnsavedWarning(dirty)

  useEffect(() => {
    if (hash !== '#progress') return undefined
    const id = window.setTimeout(() => document.getElementById('progress')?.scrollIntoView({ block: 'start' }), 200)
    return () => window.clearTimeout(id)
  }, [hash])

  const set = (field) => (value) => setForm((f) => ({ ...f, [field]: value }))
  const setMs = (index, field, value) =>
    setForm((f) => ({ ...f, milestones: f.milestones.map((m, i) => (i === index ? { ...m, [field]: value } : m)) }))
  const addWeek = () =>
    setForm((f) => ({ ...f, milestones: [...f.milestones, { week: f.milestones.length + 1, title: '', title_ar: '', module_id: '' }] }))
  const removeLast = () => setForm((f) => ({ ...f, milestones: f.milestones.slice(0, -1) }))

  const suggest = async () => {
    if (form.milestones.some((m) => m.title.trim())) {
      const ok = await confirm({
        title: t('groups.admin.ms.suggestTitle'),
        body: t('groups.admin.ms.suggestBody'),
        action: t('groups.admin.ms.suggestAction'),
        danger: false,
      })
      if (!ok) return
    }
    setForm((f) => ({
      ...f,
      milestones: data.modules.map((m, i) => ({
        week: i + 1,
        title: m.title,
        title_ar: m.title_ar || '',
        module_id: m.id,
      })),
    }))
  }

  const save = async () => {
    const list = form.milestones.map((m, i) => ({ ...m, week: i + 1, title: m.title.trim(), title_ar: m.title_ar.trim() }))
    const done = await run(async () => {
      if (list.some((m) => !m.title)) throw Object.assign(new Error('missing title'), { code: '23502' })
      must(
        await supabase
          .from('course_groups')
          .update({ name: form.name.trim(), name_ar: form.name_ar.trim(), starts_on: form.starts_on, join_mode: form.join_mode })
          .eq('id', data.group.id)
          .select('id')
          .single()
      )
      must(await supabase.from('group_milestones').delete().eq('group_id', data.group.id).gt('week', list.length))
      if (list.length) {
        must(
          await supabase.from('group_milestones').upsert(
            list.map((m) => ({
              group_id: data.group.id,
              week: m.week,
              title: m.title,
              title_ar: m.title_ar,
              module_id: m.module_id || null,
            })),
            { onConflict: 'group_id,week' }
          )
        )
      }
      if (form.join_mode === 'code' && !code) setCode(must(await supabase.rpc('admin_new_group_code', { p_group: data.group.id })))
    })
    if (done) onSaved()
  }

  const setOpen = async (open) => {
    if (!open) {
      const ok = await confirm({
        title: t('groups.admin.close.title', { name: data.group.name }),
        body: t('groups.admin.close.body'),
        action: t('groups.admin.close.action'),
      })
      if (!ok) return
    }
    const status = open ? 'open' : 'closed'
    const done = await run(
      async () => must(await supabase.from('course_groups').update({ status }).eq('id', data.group.id).select('id').single()),
      open ? t('groups.admin.close.reopened') : t('groups.admin.close.done')
    )
    if (done) reload()
  }

  const moduleOptions = [
    { value: '', label: t('groups.admin.ms.noModule') },
    ...data.modules.map((m, i) => ({ value: m.id, label: t('groups.admin.ms.module', { n: num(i + 1), title: m.title }) })),
  ]

  return (
    <>
      {params.get('new') ? <p className="adm-notice">{t('groups.admin.newNote')}</p> : null}

      <Card title={t('groups.admin.details')}>
        <div className="adm-form">
          <p className="gra-course">
            {t('groups.admin.f.course')}: <strong>{data.course.title}</strong>
          </p>
          <div className="adm-two">
            <TextInput label={t('groups.admin.f.name')} value={form.name} onChange={set('name')} required maxLength={120} />
            <TextInput label={t('groups.admin.f.nameAr')} optional value={form.name_ar} onChange={set('name_ar')} maxLength={120} dir="rtl" lang="ar" />
          </div>
          <StartField value={form.starts_on} onChange={set('starts_on')} />
          <Select
            label={t('groups.admin.f.mode')}
            hint={form.join_mode === 'code' ? t('groups.admin.mode.codeHint') : t('groups.admin.mode.openHint')}
            value={form.join_mode}
            onChange={set('join_mode')}
            options={[
              { value: 'open', label: t('groups.admin.mode.open') },
              { value: 'code', label: t('groups.admin.mode.code') },
            ]}
          />
        </div>
      </Card>

      {data.group.join_mode === 'code' || form.join_mode === 'code' ? (
        <InviteCode groupId={data.group.id} code={code} onChange={setCode} />
      ) : null}

      <Card
        title={t('groups.admin.ms.title')}
        lead={t('groups.admin.ms.lead')}
        actions={
          <button type="button" className="btn btn--ghost btn--sm" onClick={suggest} disabled={data.modules.length === 0}>
            {t('groups.admin.ms.suggest')}
          </button>
        }
      >
        {form.milestones.length === 0 ? (
          <Empty>{data.modules.length ? t('groups.admin.ms.empty') : t('groups.admin.ms.emptyNoModules')}</Empty>
        ) : (
          <ol className="gra-ms">
            {form.milestones.map((m, i) => (
              <li key={i} className="gra-ms-row">
                <p className="gra-ms-week">
                  {t('groups.now.week', { n: num(i + 1) })}
                  {form.starts_on ? (
                    <span>
                      {' · '}
                      {date(new Date(new Date(`${form.starts_on}T12:00:00Z`).getTime() + i * 7 * 86400000), 'short')}
                    </span>
                  ) : null}
                </p>
                <div className="adm-two">
                  <TextInput label={t('groups.admin.ms.titleEn')} value={m.title} onChange={(v) => setMs(i, 'title', v)} required maxLength={200} />
                  <TextInput label={t('groups.admin.ms.titleAr')} optional value={m.title_ar} onChange={(v) => setMs(i, 'title_ar', v)} maxLength={200} dir="rtl" lang="ar" />
                </div>
                <Select
                  label={t('groups.admin.ms.moduleLabel')}
                  hint={t('groups.admin.ms.moduleHint')}
                  value={m.module_id}
                  onChange={(v) => setMs(i, 'module_id', v)}
                  options={moduleOptions}
                />
              </li>
            ))}
          </ol>
        )}
        <div className="adm-form-actions acs-gap">
          <button type="button" className="btn btn--ghost btn--sm" onClick={addWeek} disabled={form.milestones.length >= 52}>
            {t('groups.admin.ms.add')}
          </button>
          {form.milestones.length ? (
            <button type="button" className="adm-textlink" onClick={removeLast}>
              {t('groups.admin.ms.removeLast')}
            </button>
          ) : null}
        </div>
      </Card>

      <StickySave dirty={dirty} busy={busy} onSave={save} />

      <Progress groupId={data.group.id} version={version} onRemoved={() => setVersion((v) => v + 1)} />

      <Card title={t('groups.admin.close.cardTitle')} lead={data.group.status === 'open' ? t('groups.admin.close.lead') : t('groups.admin.close.closedLead')}>
        <p className="gra-status">
          {t('groups.admin.joining')}: <strong>{data.group.status === 'open' ? t('ac.vis.yes') : t('groups.admin.closedWord')}</strong>
          {' · '}
          {weekWords(data.group, t, num)}
        </p>
        <div className="adm-form-actions">
          {data.group.status === 'open' ? (
            <button type="button" className="btn btn--ghost btn--sm" disabled={busy} onClick={() => setOpen(false)}>
              {t('groups.admin.close.button')}
            </button>
          ) : (
            <button type="button" className="btn btn--ghost btn--sm" disabled={busy} onClick={() => setOpen(true)}>
              {t('groups.admin.close.reopen')}
            </button>
          )}
        </div>
      </Card>
    </>
  )
}

function GroupEdit() {
  const { groupId } = useParams()
  const { t } = useT()
  const [version, setVersion] = useState(0)
  const query = useAdminQuery(`group:${groupId}:${version}`, () => loadGroup(groupId))
  const reload = () => setVersion((v) => v + 1)
  const title = query.data?.group?.name || t('groups.admin.tab')
  return (
    <AdminPage
      title={title}
      lead={query.data ? t('groups.admin.editLead', { course: query.data.course.title }) : null}
      back={{ to: '/admin/courses/groups', label: t('groups.admin.back') }}
    >
      <Query query={query} label={t('groups.admin.loading')}>
        {(data) => <Editor key={`${data.group.id}:${data.group.updated_at}:${version}`} data={data} onSaved={reload} reload={reload} />}
      </Query>
    </AdminPage>
  )
}

export default GroupEdit
