/**
 * GROUPS  —  /admin/courses/groups  (a tab of Courses; part 12)
 *
 * Every group, by course: its name, when week 1 starts, how students join
 * (open to everyone or with an invite code), whether it still takes new
 * students, and how many are in it. "Add a group" asks for the course, a
 * name, the start Sunday and how students join, then opens the group's
 * page to add the weekly milestones (src/pages/admin/GroupEdit.jsx).
 * Groups sit under Courses, as a tab, so the sidebar keeps its five items.
 */

import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AdminTabs } from './SettingsHub'
import { supabase } from '../../lib/supabase'
import { must, useAdminQuery } from '../../lib/admin'
import { kuwaitToday } from '../../lib/studyPlan'
import { plusDays, sundayOf, weekWords } from '../../lib/groups'
import { AdminPage, Card, Empty, Query, Select, TextInput, useSave } from '../../components/admin/AdminUI'
import { useT } from '../../i18n/index.jsx'

const TABS = [
  { to: '/admin/courses', labelKey: 'admin.nav.courses', end: true },
  { to: '/admin/courses/groups', labelKey: 'groups.admin.tab' },
]

/** Courses | Groups, shared with Courses.jsx. */
export function CoursesTabs() {
  const { t } = useT()
  return <AdminTabs tabs={TABS} label={t('admin.nav.courses')} />
}

async function loadGroups() {
  const [groups, courses, members] = await Promise.all([
    supabase.from('course_groups').select('*').order('starts_on', { ascending: false }),
    supabase.from('courses').select('id, title, status, sort_order').order('sort_order'),
    supabase.from('group_members').select('group_id'),
  ])
  const counts = new Map()
  for (const m of must(members)) counts.set(m.group_id, (counts.get(m.group_id) || 0) + 1)
  return {
    courses: must(courses),
    groups: must(groups).map((g) => ({ ...g, members: counts.get(g.id) || 0 })),
  }
}

/** Week 1 starts on a Sunday: any day picked becomes the Sunday of its week. */
export function StartField({ value, onChange }) {
  const { t, date } = useT()
  return (
    <TextInput
      label={t('groups.admin.f.start')}
      type="date"
      value={value}
      onChange={(v) => onChange(v ? sundayOf(v) : '')}
      required
      hint={value ? t('groups.admin.f.startHint', { date: date(value, 'long') }) : t('groups.admin.f.startEmpty')}
    />
  )
}

function NewGroup({ courses, onCancel }) {
  const { t } = useT()
  const navigate = useNavigate()
  const [run, busy] = useSave()
  const choices = courses.filter((c) => c.status !== 'archived')
  const [courseId, setCourseId] = useState(choices[0]?.id || '')
  const [name, setName] = useState('')
  const [nameAr, setNameAr] = useState('')
  const [start, setStart] = useState(() => plusDays(sundayOf(kuwaitToday()), 7))
  const [mode, setMode] = useState('open')

  const create = async (event) => {
    event.preventDefault()
    let created = null
    const done = await run(async () => {
      created = must(
        await supabase
          .from('course_groups')
          .insert({ course_id: courseId, name: name.trim(), name_ar: nameAr.trim(), starts_on: start, join_mode: mode })
          .select('id')
          .single()
      )
      if (mode === 'code') must(await supabase.rpc('admin_new_group_code', { p_group: created.id }))
    }, t('groups.admin.created'))
    if (done) navigate(`/admin/courses/groups/${created.id}?new=1`)
  }

  if (choices.length === 0) {
    return (
      <Card title={t('groups.admin.new.title')}>
        <Empty>
          {t('groups.admin.new.noCourse')}{' '}
          <Link to="/admin/courses?new=course" className="adm-textlink">
            {t('ac.list.add')}
          </Link>
        </Empty>
      </Card>
    )
  }

  return (
    <Card title={t('groups.admin.new.title')} lead={t('groups.admin.new.lead')} className="acs-new">
      <form className="adm-form" onSubmit={create}>
        <Select
          label={t('groups.admin.f.course')}
          value={courseId}
          onChange={setCourseId}
          options={choices.map((c) => ({ value: c.id, label: c.title }))}
        />
        <div className="adm-two">
          <TextInput label={t('groups.admin.f.name')} hint={t('groups.admin.f.nameHint')} value={name} onChange={setName} required maxLength={120} autoFocus />
          <TextInput label={t('groups.admin.f.nameAr')} optional value={nameAr} onChange={setNameAr} maxLength={120} dir="rtl" lang="ar" />
        </div>
        <StartField value={start} onChange={setStart} />
        <Select
          label={t('groups.admin.f.mode')}
          hint={mode === 'code' ? t('groups.admin.mode.codeHint') : t('groups.admin.mode.openHint')}
          value={mode}
          onChange={setMode}
          options={[
            { value: 'open', label: t('groups.admin.mode.open') },
            { value: 'code', label: t('groups.admin.mode.code') },
          ]}
        />
        <div className="adm-form-actions">
          <button type="submit" className="btn btn--solid btn--sm" disabled={busy || !name.trim() || !courseId || !start}>
            {busy ? t('ac.creating') : t('groups.admin.new.create')}
          </button>
          <button type="button" className="btn btn--ghost btn--sm" onClick={onCancel}>
            {t('common.cancel')}
          </button>
        </div>
      </form>
    </Card>
  )
}

function AdminGroups() {
  const { t, num, date } = useT()
  const [adding, setAdding] = useState(false)
  const query = useAdminQuery('groups', loadGroups)

  return (
    <AdminPage
      title={t('admin.nav.courses')}
      lead={t('groups.admin.lead')}
      actions={
        !adding ? (
          <button type="button" className="btn btn--solid btn--sm" onClick={() => setAdding(true)}>
            {t('groups.admin.add')}
          </button>
        ) : null
      }
    >
      <CoursesTabs />
      <Query query={query} label={t('groups.admin.loading')}>
        {({ courses, groups }) => (
          <>
            {adding ? <NewGroup courses={courses} onCancel={() => setAdding(false)} /> : null}
            {groups.length === 0 ? (
              <Card>
                <Empty>{t('groups.admin.empty')}</Empty>
              </Card>
            ) : (
              courses
                .filter((c) => groups.some((g) => g.course_id === c.id))
                .map((course) => (
                  <Card key={course.id} title={course.title}>
                    <ul className="adm-rows is-plain">
                      {groups
                        .filter((g) => g.course_id === course.id)
                        .map((g) => (
                          <li key={g.id}>
                            <span className="main">
                              <Link to={`/admin/courses/groups/${g.id}`} className="adm-title-link">
                                {g.name}
                              </Link>
                              <span>
                                {t('groups.admin.starts', { date: date(g.starts_on, 'long') })} · {weekWords(g, t, num)}
                              </span>
                              <span>
                                {g.join_mode === 'code' ? t('groups.admin.mode.code') : t('groups.admin.mode.open')} ·{' '}
                                {t('groups.admin.members', { count: g.members, n: num(g.members) })}
                              </span>
                              <span className={`acs-vis is-${g.status === 'open' ? 'on' : 'off'}`}>
                                {t('groups.admin.joining')}: <strong>{g.status === 'open' ? t('ac.vis.yes') : t('groups.admin.closedWord')}</strong>
                              </span>
                            </span>
                            <span className="meta adm-actions">
                              <Link to={`/admin/courses/groups/${g.id}#progress`} className="adm-textlink">
                                {t('groups.admin.seeProgress')}
                              </Link>
                              <Link to={`/admin/courses/groups/${g.id}`} className="adm-textlink">
                                {t('ac.edit')}
                              </Link>
                            </span>
                          </li>
                        ))}
                    </ul>
                  </Card>
                ))
            )}
          </>
        )}
      </Query>
    </AdminPage>
  )
}

export default AdminGroups
