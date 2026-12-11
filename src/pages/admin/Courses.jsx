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
    }, 'Course created as a draft.')
    if (done) navigate(`/admin/courses/${created.id}`)
  }

  return (
    <Card title="New course" lead="It starts as a draft: only admins can see it until you publish it.">
      <form className="adm-form" onSubmit={create}>
        <TextInput label="Title" value={title} onChange={setTitle} required maxLength={200} autoFocus />
        <TextInput
          label="Web address"
          hint={`discoursia.ai/courses/${finalSlug || '…'} — lowercase letters, numbers and dashes. Cannot be changed later without breaking shared links.`}
          value={finalSlug}
          onChange={(v) => {
            setSlugTouched(true)
            setSlug(slugify(v))
          }}
          required
          maxLength={80}
        />
        <Select
          label="Audience"
          value={audience}
          onChange={setAudience}
          options={[
            { value: 'students', label: 'University students' },
            { value: 'professionals', label: 'Professionals' },
          ]}
        />
        <div className="adm-form-actions">
          <button type="submit" className="btn btn--solid btn--sm" disabled={busy || !title.trim() || !finalSlug}>
            {busy ? 'Creating…' : 'Create course'}
          </button>
          <button type="button" className="btn btn--ghost btn--sm" onClick={onCancel}>
            Cancel
          </button>
        </div>
      </form>
    </Card>
  )
}

function Courses() {
  const { confirm } = useAdmin()
  const catalog = useCatalog()
  const [run, busy] = useSave()
  const [adding, setAdding] = useState(false)
  const query = useAdminQuery('courses', loadCourses)

  const setStatus = async (course, status) => {
    if (status === 'archived') {
      const ok = await confirm({
        title: `Archive ${course.title}?`,
        body: 'It disappears from the site for everyone. Students keep their certificates. You can bring it back later.',
        action: 'Archive',
      })
      if (!ok) return
    }
    if (status === 'draft' && course.status === 'published') {
      const ok = await confirm({
        title: `Unpublish ${course.title}?`,
        body: 'It disappears from the site until you publish it again. Enrolled students lose access to it meanwhile.',
        action: 'Unpublish',
      })
      if (!ok) return
    }
    if (status === 'published' && course.lessons.published === 0) {
      const ok = await confirm({
        title: 'Publish a course with no published lessons?',
        body: 'Visitors will see an empty course. Publish its lessons from the course page first, unless that is what you want.',
        action: 'Publish anyway',
        danger: false,
      })
      if (!ok) return
    }
    const labels = { published: 'Published.', draft: 'Moved back to draft.', archived: 'Archived.' }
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
    }, 'Order saved.')
    if (done) catalog.reload()
  }

  return (
    <AdminPage
      title="Courses"
      lead="The order here is the order on the site."
      actions={
        !adding ? (
          <button type="button" className="btn btn--solid btn--sm" onClick={() => setAdding(true)}>
            Add a course
          </button>
        ) : null
      }
    >
      {adding ? <NewCourse onCancel={() => setAdding(false)} /> : null}

      <Card>
        <Query query={query} label="Loading courses…">
          {(list) =>
            list.length === 0 ? (
              <Empty>No courses yet.</Empty>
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
                        {course.audience === 'students' ? 'University students' : 'Professionals'} ·{' '}
                        {course.lessons.published} of {course.lessons.all} lessons published · /courses/{course.slug}
                      </span>
                    </span>
                    <span className="meta">
                      <Status value={course.status} />
                      <span className="adm-actions">
                        {course.status !== 'published' ? (
                          <button type="button" className="adm-textlink" disabled={busy} onClick={() => setStatus(course, 'published')}>
                            Publish
                          </button>
                        ) : (
                          <button type="button" className="adm-textlink" disabled={busy} onClick={() => setStatus(course, 'draft')}>
                            Unpublish
                          </button>
                        )}
                        {course.status !== 'archived' ? (
                          <button type="button" className="adm-textlink is-danger" disabled={busy} onClick={() => setStatus(course, 'archived')}>
                            Archive
                          </button>
                        ) : null}
                        <Link to={`/admin/courses/${course.id}`} className="adm-textlink">
                          Edit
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
