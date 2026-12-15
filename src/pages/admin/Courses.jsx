/**
 * COURSES  —  /admin/courses
 * Every course, in the order the site shows them. Add a course (a name;
 * who it is for and the web address are optional, the address is made from
 * the name), reorder, show or hide, archive (asks first) or take it out of
 * the archive.
 *
 * From the admin Home buttons:
 *   ?new=course  opens "Add a course", then goes to the new course's step 1
 *   ?new=lesson  asks which course the lesson is for, then goes to that
 *                course's step 2 with the "add a lesson" box ready
 * Part 12: two tabs, Courses | Groups (src/pages/admin/Groups.jsx).
 */

import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { must, slugify, swapOrder, useAdminQuery } from '../../lib/admin'
import { uniqueSlug } from '../../lib/adminCourse'
import { useCatalog } from '../../context/CatalogContext'
import { useT } from '../../i18n/index.jsx'
import { AdminPage, Card, Empty, MoveButtons, Query, Select, TextInput, useAdmin, useSave } from '../../components/admin/AdminUI'
import { CoursesTabs } from './Groups'

async function loadCourses() {
  const [courses, lessons] = await Promise.all([
    supabase.from('courses').select('*').order('sort_order').order('created_at'),
    supabase.from('lessons').select('course_id, status'),
  ])
  const counts = new Map()
  for (const l of must(lessons)) {
    const c = counts.get(l.course_id) || { all: 0, visible: 0 }
    c.all += 1
    if (l.status === 'published') c.visible += 1
    counts.set(l.course_id, c)
  }
  return must(courses).map((c) => ({ ...c, lessons: counts.get(c.id) || { all: 0, visible: 0 } }))
}

/** "Visible to students: Yes / No" in plain words. */
export function VisibleLabel({ status }) {
  const { t } = useT()
  const word = status === 'published' ? t('ac.vis.yes') : status === 'archived' ? t('ac.vis.archived') : t('ac.vis.no')
  return (
    <span className={`acs-vis is-${status === 'published' ? 'on' : 'off'}`}>
      {t('ac.vis.label')}: <strong>{word}</strong>
    </span>
  )
}

function NewCourse({ list, onCancel }) {
  const { t } = useT()
  const navigate = useNavigate()
  const catalog = useCatalog()
  const [run, busy] = useSave()
  const [title, setTitle] = useState('')
  const [audience, setAudience] = useState('students')
  // the web address is made from the name unless the admin types their own
  const [address, setAddress] = useState('')
  const base = slugify(address) || title
  const preview = title.trim() ? uniqueSlug(base, list.map((c) => c.slug)) : ''

  const create = async (event) => {
    event.preventDefault()
    let created = null
    const done = await run(async () => {
      const taken = list.map((c) => c.slug)
      const sortOrder = Math.max(0, ...list.map((c) => c.sort_order ?? 0)) + 1
      // another admin may take the same address at the same moment: try the next one
      for (let attempt = 0; attempt < 4 && !created; attempt += 1) {
        const slug = uniqueSlug(base, taken)
        const { data, error } = await supabase
          .from('courses')
          .insert({ title: title.trim(), slug, audience, status: 'draft', sort_order: sortOrder })
          .select('id')
          .single()
        if (error?.code === '23505') taken.push(slug)
        else if (error) throw error
        else created = data
      }
      if (!created) throw new Error('duplicate')
    }, t('ac.list.created'))
    if (done) {
      catalog.reload()
      navigate(`/admin/courses/${created.id}?step=1`)
    }
  }

  return (
    <Card title={t('ac.new.title')} lead={t('ac.new.lead')} className="acs-new">
      <form className="adm-form" onSubmit={create}>
        <TextInput
          label={t('ac.new.name')}
          hint={t('ac.new.nameHint')}
          value={title}
          onChange={setTitle}
          required
          maxLength={200}
          autoFocus
        />
        <Select
          label={t('ac.f.audience')}
          value={audience}
          onChange={setAudience}
          options={[
            { value: 'students', label: t('ac.audience.students') },
            { value: 'professionals', label: t('ac.audience.professionals') },
          ]}
        />
        <TextInput
          label={t('ac.new.address')}
          optional
          dir="ltr"
          value={address}
          onChange={(v) => setAddress(v.toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+/, ''))}
          maxLength={72}
          placeholder={title.trim() ? slugify(title) : ''}
          hint={preview ? t('ac.new.addressHint', { path: `discoursia.ai/courses/${preview}` }) : t('ac.new.addressEmpty')}
        />
        <div className="adm-form-actions">
          <button type="submit" className="btn btn--solid btn--sm" disabled={busy || !title.trim()}>
            {busy ? t('ac.creating') : t('ac.new.create')}
          </button>
          <button type="button" className="btn btn--ghost btn--sm" onClick={onCancel}>
            {t('common.cancel')}
          </button>
        </div>
      </form>
    </Card>
  )
}

/** ?new=lesson: "Which course is the new lesson for?" */
function PickCourse({ list, onCancel, onNewCourse }) {
  const { t } = useT()
  const choices = [...list].sort((a, b) => (a.status === 'archived') - (b.status === 'archived'))
  return (
    <Card title={t('ac.pick.title')} lead={t('ac.pick.lead')} className="acs-new">
      {choices.length === 0 ? (
        <Empty>
          {t('ac.pick.none')}{' '}
          <button type="button" className="adm-textlink" onClick={onNewCourse}>
            {t('ac.list.add')}
          </button>
        </Empty>
      ) : (
        <ul className="acs-choices">
          {choices.map((course) => (
            <li key={course.id}>
              <Link to={`/admin/courses/${course.id}?step=2&new=lesson`} className="acs-choice">
                <strong>{course.title}</strong>
                <span>
                  {t('ac.list.lessons', { count: course.lessons.all })} · <VisibleLabel status={course.status} />
                </span>
                <span className="arw" aria-hidden="true">
                  &rarr;
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      <div className="adm-form-actions acs-gap">
        <button type="button" className="btn btn--ghost btn--sm" onClick={onCancel}>
          {t('common.cancel')}
        </button>
      </div>
    </Card>
  )
}

function Courses() {
  const { t } = useT()
  const { confirm } = useAdmin()
  const catalog = useCatalog()
  const [run, busy] = useSave()
  const [params, setParams] = useSearchParams()
  const mode = params.get('new') // 'course' | 'lesson' | null
  const query = useAdminQuery('courses', loadCourses)
  const setMode = (next) => setParams(next ? { new: next } : {}, { replace: true })

  const hide = async (course) => {
    const ok = await confirm({
      title: t('ac.hide.title', { title: course.title }),
      body: t('ac.hide.body'),
      action: t('ac.hide.action'),
    })
    if (!ok) return
    const done = await run(
      async () => must(await supabase.from('courses').update({ status: 'draft' }).eq('id', course.id).select('id').single()),
      t('ac.hide.done')
    )
    if (done) {
      query.setData((list) => list.map((c) => (c.id === course.id ? { ...c, status: 'draft' } : c)))
      catalog.reload()
    }
  }

  // Archive asks first and says what students keep; taking it out of the
  // archive only makes it a hidden course again (nothing to ask).
  const setArchived = async (course, on) => {
    if (on) {
      const ok = await confirm({
        title: t('ac.archive.title', { title: course.title }),
        body: t('ac.archive.body'),
        action: t('ac.archive.action'),
      })
      if (!ok) return
    }
    const status = on ? 'archived' : 'draft'
    const done = await run(
      async () => must(await supabase.from('courses').update({ status }).eq('id', course.id).select('id').single()),
      on ? t('ac.archive.done') : t('ac.archive.undone')
    )
    if (done) {
      query.setData((list) => list.map((c) => (c.id === course.id ? { ...c, status } : c)))
      catalog.reload()
    }
  }

  const move = async (list, index, direction) => {
    const a = list[index]
    const b = list[index + direction]
    const done = await run(async () => {
      const { aValue, bValue } = await swapOrder('courses', 'sort_order', a, b)
      query.setData((all) =>
        all
          .map((c) => (c.id === a.id ? { ...c, sort_order: aValue } : c.id === b.id ? { ...c, sort_order: bValue } : c))
          .sort((x, y) => x.sort_order - y.sort_order)
      )
    }, t('ac.orderSaved'))
    if (done) catalog.reload()
  }

  return (
    <AdminPage
      title={t('ac.list.title')}
      lead={t('ac.list.lead')}
      actions={
        !mode ? (
          <>
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => setMode('lesson')}>
              {t('ac.list.addLesson')}
            </button>
            <button type="button" className="btn btn--solid btn--sm" onClick={() => setMode('course')}>
              {t('ac.list.add')}
            </button>
          </>
        ) : null
      }
    >
      <CoursesTabs />
      <Query query={query} label={t('ac.list.loading')}>
        {(list) => (
          <>
            {mode === 'course' ? <NewCourse list={list} onCancel={() => setMode(null)} /> : null}
            {mode === 'lesson' ? (
              <PickCourse list={list} onCancel={() => setMode(null)} onNewCourse={() => setMode('course')} />
            ) : null}

            <Card>
              {list.length === 0 ? (
                <Empty>{t('ac.list.empty')}</Empty>
              ) : (
                <ul className="adm-rows is-plain">
                  {list.map((course, i) => (
                    <li key={course.id}>
                      <MoveButtons
                        label={course.title}
                        onUp={i > 0 && !busy ? () => move(list, i, -1) : null}
                        onDown={i < list.length - 1 && !busy ? () => move(list, i, 1) : null}
                      />
                      <span className="main">
                        <Link to={`/admin/courses/${course.id}`} className="adm-title-link">
                          {course.title}
                        </Link>
                        <span>
                          {course.audience === 'students' ? t('ac.audience.students') : t('ac.audience.professionals')} ·{' '}
                          {t('ac.list.lessonsVisible', { count: course.lessons.all, visible: course.lessons.visible })}
                        </span>
                        <span className="acs-address" dir="ltr">
                          discoursia.ai/courses/{course.slug}
                        </span>
                        <VisibleLabel status={course.status} />
                      </span>
                      <span className="meta adm-actions">
                        {course.status === 'published' ? (
                          <button type="button" className="adm-textlink" disabled={busy} onClick={() => hide(course)}>
                            {t('ac.vis.hide')}
                          </button>
                        ) : (
                          <Link to={`/admin/courses/${course.id}?step=3`} className="adm-textlink">
                            {t('ac.vis.show')}
                          </Link>
                        )}
                        <Link to={`/admin/courses/${course.id}`} className="adm-textlink">
                          {t('ac.edit')}
                        </Link>
                        {course.status === 'archived' ? (
                          <button type="button" className="adm-textlink acs-quiet-link" disabled={busy} onClick={() => setArchived(course, false)}>
                            {t('ac.archive.restore')}
                          </button>
                        ) : (
                          <button type="button" className="adm-textlink acs-quiet-link" disabled={busy} onClick={() => setArchived(course, true)}>
                            {t('ac.archive.short')}
                          </button>
                        )}
                      </span>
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

export default Courses
