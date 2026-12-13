/**
 * COURSES  —  /admin/courses
 * Every course, in the order the site shows them. Add, reorder, publish,
 * unpublish, archive. Click a course to edit everything inside it.
 */

import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { must, slugify, swapOrder, useAdminQuery } from '../../lib/admin'
import { useCatalog } from '../../context/CatalogContext'
import { useT } from '../../i18n/index.jsx'
import {
  AdminPage,
  Card,
  Empty,
  MoveButtons,
  Query,
  Select,
  Status,
  TextInput,
  useAdmin,
  useSave,
} from '../../components/admin/AdminUI'

async function loadCourses() {
  const [courses, lessons] = await Promise.all([
    supabase.from('courses').select('id, slug, title, audience, status, sort_order').order('sort_order').order('created_at'),
    supabase.from('lessons').select('course_id, status'),
  ])
  const counts = new Map()
  for (const l of must(lessons)) {
    const c = counts.get(l.course_id) || { all: 0, published: 0 }
    c.all += 1
    if (l.status === 'published') c.published += 1
    counts.set(l.course_id, c)
  }
  return must(courses).map((c) => ({ ...c, lessons: counts.get(c.id) || { all: 0, published: 0 } }))
}

function NewCourse({ onCancel }) {
  const { t } = useT()
  const navigate = useNavigate()
  const [run, busy] = useSave()
  const [title, setTitle] = useState('')
  const [slug, setSlug] = useState('')
  const [slugTouched, setSlugTouched] = useState(false)
  const [audience, setAudience] = useState('students')
  const finalSlug = slugTouched ? slug : slugify(title)

  const create = async (event) => {
    event.preventDefault()
    let created = null
    const done = await run(async () => {
      const { data: last } = await supabase
        .from('courses')
        .select('sort_order')
        .order('sort_order', { ascending: false })
        .limit(1)
        .maybeSingle()
      created = must(
        await supabase
          .from('courses')
          .insert({ title: title.trim(), slug: finalSlug, audience, status: 'draft', sort_order: (last?.sort_order ?? 0) + 1 })
          .select('id')
          .single()
      )
    }, t('ac.list.created'))
    if (done) navigate(`/admin/courses/${created.id}`)
  }

  return (
    <Card title={t('ac.new.title')} lead={t('ac.new.lead')}>
      <form className="adm-form" onSubmit={create}>
        <TextInput label={t('ac.f.title')} value={title} onChange={setTitle} required maxLength={200} autoFocus />
        <TextInput
          label={t('ac.new.slug')}
          hint={t('ac.new.slugHint', { slug: finalSlug || '…' })}
          value={finalSlug}
          onChange={(v) => {
            setSlugTouched(true)
            setSlug(slugify(v))
          }}
          required
          maxLength={80}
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
        <div className="adm-form-actions">
          <button type="submit" className="btn btn--solid btn--sm" disabled={busy || !title.trim() || !finalSlug}>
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

function Courses() {
  const { t } = useT()
  const { confirm } = useAdmin()
  const catalog = useCatalog()
  const [run, busy] = useSave()
  const [adding, setAdding] = useState(false)
  const query = useAdminQuery('courses', loadCourses)

  const setStatus = async (course, status) => {
    if (status === 'archived') {
      const ok = await confirm({
        title: t('ac.list.archiveTitle', { title: course.title }),
        body: t('ac.list.archiveBody'),
        action: t('ac.list.archive'),
      })
      if (!ok) return
    }
    if (status === 'draft' && course.status === 'published') {
      const ok = await confirm({
        title: t('ac.list.unpublishTitle', { title: course.title }),
        body: t('ac.list.unpublishBody'),
        action: t('ac.unpublish'),
      })
      if (!ok) return
    }
    if (status === 'published' && course.lessons.published === 0) {
      const ok = await confirm({
        title: t('ac.list.emptyPublishTitle'),
        body: t('ac.list.emptyPublishBody'),
        action: t('ac.list.publishAnyway'),
        danger: false,
      })
      if (!ok) return
    }
    const labels = { published: t('ac.list.toastPublished'), draft: t('ac.list.toastDraft'), archived: t('ac.list.toastArchived') }
    const done = await run(
      async () => must(await supabase.from('courses').update({ status }).eq('id', course.id).select('id').single()),
      labels[status]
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
        !adding ? (
          <button type="button" className="btn btn--solid btn--sm" onClick={() => setAdding(true)}>
            {t('ac.list.add')}
          </button>
        ) : null
      }
    >
      {adding ? <NewCourse onCancel={() => setAdding(false)} /> : null}

      <Card>
        <Query query={query} label={t('ac.list.loading')}>
          {(list) =>
            list.length === 0 ? (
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
                        {t('ac.list.lessonsPublished', { count: course.lessons.all, published: course.lessons.published })} · /courses/{course.slug}
                      </span>
                    </span>
                    <span className="meta">
                      <Status value={course.status} />
                      <span className="adm-actions">
                        {course.status !== 'published' ? (
                          <button type="button" className="adm-textlink" disabled={busy} onClick={() => setStatus(course, 'published')}>
                            {t('ac.publish')}
                          </button>
                        ) : (
                          <button type="button" className="adm-textlink" disabled={busy} onClick={() => setStatus(course, 'draft')}>
                            {t('ac.unpublish')}
                          </button>
                        )}
                        {course.status !== 'archived' ? (
                          <button type="button" className="adm-textlink is-danger" disabled={busy} onClick={() => setStatus(course, 'archived')}>
                            {t('ac.list.archive')}
                          </button>
                        ) : null}
                        <Link to={`/admin/courses/${course.id}`} className="adm-textlink">
                          {t('ac.edit')}
                        </Link>
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            )
          }
        </Query>
      </Card>
    </AdminPage>
  )
}

export default Courses
