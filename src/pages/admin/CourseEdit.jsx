/**
 * EDIT A COURSE  —  /admin/courses/:courseId
 *
 * 1. Details (what the course page shows)   2. Modules and lessons
 * 3. Final assessment                        4. Course downloads
 *
 * New modules and lessons start as drafts. A lesson is visible to students
 * only when both it and its course are published.
 */

import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ExternalLink } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { linesToList, listToLines, must, nextKey, swapOrder, useAdminQuery } from '../../lib/admin'
import { loadCourseTree, treeKeys, treePrefix } from '../../lib/adminCourse'
import { useCatalog } from '../../context/CatalogContext'
import ResourceManager from '../../components/admin/ResourceManager'
import {
  AdminPage,
  Card,
  Empty,
  ListInput,
  MoveButtons,
  Query,
  SaveButton,
  Select,
  Status,
  TextArea,
  TextInput,
  Toggle,
  useAdmin,
  useSave,
  useUnsavedWarning,
} from '../../components/admin/AdminUI'

/* ------------------------------------------------------------------ *
 * 1. Details
 * ------------------------------------------------------------------ */

const toForm = (c) => ({
  title: c.title,
  subtitle: c.subtitle,
  audience: c.audience,
  description: c.description,
  long_description: c.long_description,
  level: c.level,
  duration: c.duration,
  duration_hours: c.duration_hours ?? '',
  outcomes: listToLines(c.outcomes),
  includes: listToLines(c.includes),
  has_certificate: c.has_certificate,
  certificate_title: c.certificate_title,
  certificate_description: c.certificate_description,
})

function DetailsCard({ course, onSaved }) {
  const [run, busy] = useSave()
  const initial = toForm(course)
  const [form, setForm] = useState(initial)
  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }))
  const dirty = JSON.stringify(form) !== JSON.stringify(initial)
  useUnsavedWarning(dirty)

  const save = async (event) => {
    event.preventDefault()
    await run(async () => {
      const row = must(
        await supabase
          .from('courses')
          .update({
            title: form.title.trim(),
            subtitle: form.subtitle.trim(),
            audience: form.audience,
            description: form.description.trim(),
            long_description: form.long_description.trim(),
            level: form.level.trim(),
            duration: form.duration.trim(),
            duration_hours: form.duration_hours === '' ? null : Number(form.duration_hours),
            outcomes: linesToList(form.outcomes),
            includes: linesToList(form.includes),
            has_certificate: form.has_certificate,
            certificate_title: form.certificate_title.trim(),
            certificate_description: form.certificate_description.trim(),
          })
          .eq('id', course.id)
          .select('*')
          .single()
      )
      onSaved(row)
    }, 'Course details saved.')
  }

  return (
    <Card title="Details" lead="What visitors read on the course page.">
      <form className="adm-form" onSubmit={save}>
        <TextInput label="Title" value={form.title} onChange={set('title')} required maxLength={200} />
        <TextInput label="Subtitle" optional value={form.subtitle} onChange={set('subtitle')} maxLength={300} />
        <div className="adm-two">
          <Select
            label="Audience"
            value={form.audience}
            onChange={set('audience')}
            options={[
              { value: 'students', label: 'University students' },
              { value: 'professionals', label: 'Professionals' },
            ]}
          />
          <TextInput label="Level" optional placeholder="Beginner" value={form.level} onChange={set('level')} maxLength={60} />
        </div>
        <div className="adm-two">
          <TextInput label="Duration (text)" optional placeholder="About 3 hours" value={form.duration} onChange={set('duration')} maxLength={60} />
          <TextInput label="Duration in hours" optional type="number" min={0} step={0.5} value={form.duration_hours} onChange={set('duration_hours')} />
        </div>
        <TextArea label="Short description" hint="Shown on course cards." value={form.description} onChange={set('description')} rows={3} maxLength={2000} />
        <TextArea label="Full description" optional value={form.long_description} onChange={set('long_description')} rows={6} maxLength={10000} />
        <ListInput label="What you will learn" value={form.outcomes} onChange={set('outcomes')} rows={5} />
        <ListInput label="This course includes" value={form.includes} onChange={set('includes')} rows={4} />
        <Toggle label="Certificate of Completion" hint="Students earn one when they finish." checked={form.has_certificate} onChange={set('has_certificate')} />
        {form.has_certificate ? (
          <div className="adm-two">
            <TextInput label="Certificate title" optional placeholder="Certificate of Completion" value={form.certificate_title} onChange={set('certificate_title')} maxLength={200} />
            <TextInput label="Certificate description" optional value={form.certificate_description} onChange={set('certificate_description')} maxLength={1000} />
          </div>
        ) : null}
        <div className="adm-form-actions adm-sticky">
          <SaveButton busy={busy} disabled={busy || !dirty}>
            Save details
          </SaveButton>
          {dirty ? <span className="adm-unsaved">Unsaved changes</span> : null}
        </div>
      </form>
    </Card>
  )
}

/* ------------------------------------------------------------------ *
 * 2. Modules and lessons
 * ------------------------------------------------------------------ */

function Outline({ tree, setTree }) {
  const { confirm } = useAdmin()
  const catalog = useCatalog()
  const [run, busy] = useSave()
  const [newModule, setNewModule] = useState('')
  const [newLesson, setNewLesson] = useState({}) // module id -> title
  const { course } = tree
  const prefix = treePrefix(tree)

  const saved = (okText) => async (fn) => {
    const done = await run(fn, okText)
    if (done) catalog.reload()
    return done
  }

  const addModule = async (event) => {
    event.preventDefault()
    const key = nextKey(prefix, 'm', treeKeys(tree))
    await saved('Module added.')(async () => {
      const row = must(
        await supabase
          .from('modules')
          .insert({ course_id: course.id, key, title: newModule.trim(), position: (tree.modules.at(-1)?.position ?? 0) + 1 })
          .select('*')
          .single()
      )
      setTree((t) => ({ ...t, modules: [...t.modules, row] }))
      setNewModule('')
    })
  }

  const renameModule = async (module, title) => {
    if (!title.trim() || title.trim() === module.title) return
    await saved('Module renamed.')(async () => {
      const row = must(await supabase.from('modules').update({ title: title.trim() }).eq('id', module.id).select('*').single())
      setTree((t) => ({ ...t, modules: t.modules.map((m) => (m.id === row.id ? row : m)) }))
    })
  }

  const deleteModule = async (module, lessonCount) => {
    const ok = await confirm({
      title: `Delete the module "${module.title}"?`,
      body: lessonCount
        ? `Its ${lessonCount} lesson${lessonCount === 1 ? '' : 's'} are deleted too, with their content, quizzes, exercises, downloads and every student's progress in them. This cannot be undone.`
        : 'This cannot be undone.',
      action: 'Delete module',
      typeToConfirm: lessonCount ? 'DELETE' : undefined,
    })
    if (!ok) return
    await saved('Module deleted.')(async () => {
      must(await supabase.from('modules').delete().eq('id', module.id).select('id').single())
      setTree((t) => ({
        ...t,
        modules: t.modules.filter((m) => m.id !== module.id),
        lessons: t.lessons.filter((l) => l.module_id !== module.id),
      }))
    })
  }

  const addLesson = async (module, event) => {
    event.preventDefault()
    const title = (newLesson[module.id] || '').trim()
    const key = nextKey(prefix, 'l', treeKeys(tree))
    const siblings = tree.lessons.filter((l) => l.module_id === module.id)
    const lastPosition = Math.max(0, ...tree.lessons.map((l) => l.position))
    await saved('Lesson added as a draft.')(async () => {
      const row = must(
        await supabase
          .from('lessons')
          .insert({
            course_id: course.id,
            module_id: module.id,
            key,
            title,
            status: 'draft',
            // positions run through the whole course, so keep them increasing
            position: siblings.length ? Math.max(...siblings.map((l) => l.position)) + 1 : lastPosition + 1,
          })
          .select('*')
          .single()
      )
      setTree((t) => ({ ...t, lessons: [...t.lessons, row] }))
      setNewLesson((n) => ({ ...n, [module.id]: '' }))
    })
  }

  const updateLesson = async (lesson, change, okText) => {
    await saved(okText)(async () => {
      const row = must(await supabase.from('lessons').update(change).eq('id', lesson.id).select('*').single())
      setTree((t) => ({ ...t, lessons: t.lessons.map((l) => (l.id === row.id ? row : l)) }))
    })
  }

  const deleteLesson = async (lesson) => {
    const ok = await confirm({
      title: `Delete the lesson "${lesson.title}"?`,
      body: "Its content, quiz, exercise and downloads are deleted too, and every student's progress in it. Links to it stop working. This cannot be undone.",
      action: 'Delete lesson',
    })
    if (!ok) return
    await saved('Lesson deleted.')(async () => {
      must(await supabase.from('lessons').delete().eq('id', lesson.id).select('id').single())
      setTree((t) => ({ ...t, lessons: t.lessons.filter((l) => l.id !== lesson.id) }))
    })
  }

  const moveRow = async (table, list, index, direction, key) => {
    const a = list[index]
    const b = list[index + direction]
    await saved('Order saved.')(async () => {
      const { aValue, bValue } = await swapOrder(table, 'position', a, b)
      setTree((t) => ({
        ...t,
        [key]: t[key].map((r) => (r.id === a.id ? { ...r, position: aValue } : r.id === b.id ? { ...r, position: bValue } : r)),
      }))
    })
  }

  const modules = [...tree.modules].sort((a, b) => a.position - b.position)
  const quizFor = (lessonId) => tree.quizzes.find((q) => q.lesson_id === lessonId)
  const exerciseFor = (lessonId) => tree.exercises.find((e) => e.lesson_id === lessonId)
  // lesson numbers run through the whole course, in module order
  const lessonNumber = new Map(
    modules
      .flatMap((m) => tree.lessons.filter((l) => l.module_id === m.id).sort((a, b) => a.position - b.position))
      .map((l, i) => [l.id, i + 1])
  )

  return (
    <Card title="Modules and lessons" lead="Click a lesson to write its content, quiz and exercise. The first lesson marked “free preview” is open to everyone.">
      {modules.length === 0 ? <Empty>No modules yet. Add the first one below.</Empty> : null}

      {modules.map((module, mi) => {
        const lessons = tree.lessons.filter((l) => l.module_id === module.id).sort((a, b) => a.position - b.position)
        return (
          <div key={module.id} className="adm-module">
            <div className="adm-module-head">
              <MoveButtons
                label={module.title}
                onUp={mi > 0 && !busy ? () => moveRow('modules', modules, mi, -1, 'modules') : null}
                onDown={mi < modules.length - 1 && !busy ? () => moveRow('modules', modules, mi, 1, 'modules') : null}
              />
              <span className="adm-module-no">Module {mi + 1}</span>
              <input
                className="adm-inline-input is-title"
                defaultValue={module.title}
                aria-label={`Module ${mi + 1} title`}
                maxLength={200}
                onBlur={(e) => renameModule(module, e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
              />
              <button type="button" className="adm-textlink is-danger" disabled={busy} onClick={() => deleteModule(module, lessons.length)}>
                Delete
              </button>
            </div>

            <ul className="adm-rows is-plain adm-lessons">
              {lessons.map((lesson, li) => {
                const quiz = quizFor(lesson.id)
                const exercise = exerciseFor(lesson.id)
                return (
                  <li key={lesson.id}>
                    <MoveButtons
                      label={lesson.title}
                      onUp={li > 0 && !busy ? () => moveRow('lessons', lessons, li, -1, 'lessons') : null}
                      onDown={li < lessons.length - 1 && !busy ? () => moveRow('lessons', lessons, li, 1, 'lessons') : null}
                    />
                    <span className="main">
                      <Link to={`/admin/courses/${course.id}/lessons/${lesson.id}`} className="adm-title-link">
                        {lessonNumber.get(lesson.id)}. {lesson.title}
                      </Link>
                      <span>
                        {lesson.duration_minutes ? `${lesson.duration_minutes} min · ` : ''}
                        {quiz ? 'quiz' : 'no quiz'} · {exercise ? 'exercise' : 'no exercise'}
                        {lesson.is_preview ? ' · free preview' : ''}
                      </span>
                    </span>
                    <span className="meta adm-actions">
                      <Status value={lesson.status} />
                      <button
                        type="button"
                        className="adm-textlink"
                        disabled={busy}
                        onClick={() =>
                          updateLesson(
                            lesson,
                            { status: lesson.status === 'published' ? 'draft' : 'published' },
                            lesson.status === 'published' ? 'Lesson moved back to draft.' : 'Lesson published.'
                          )
                        }
                      >
                        {lesson.status === 'published' ? 'Unpublish' : 'Publish'}
                      </button>
                      <button
                        type="button"
                        className="adm-textlink"
                        disabled={busy}
                        onClick={() =>
                          updateLesson(
                            lesson,
                            { is_preview: !lesson.is_preview },
                            lesson.is_preview ? 'No longer a free preview.' : 'Marked as free preview.'
                          )
                        }
                      >
                        {lesson.is_preview ? 'Remove preview' : 'Make preview'}
                      </button>
                      <button type="button" className="adm-textlink is-danger" disabled={busy} onClick={() => deleteLesson(lesson)}>
                        Delete
                      </button>
                    </span>
                  </li>
                )
              })}
            </ul>

            <form className="adm-add-row" onSubmit={(e) => addLesson(module, e)}>
              <input
                placeholder="New lesson title"
                aria-label={`New lesson in module ${mi + 1}`}
                maxLength={200}
                value={newLesson[module.id] || ''}
                onChange={(e) => setNewLesson((n) => ({ ...n, [module.id]: e.target.value }))}
              />
              <button type="submit" className="btn btn--ghost btn--sm" disabled={busy || !(newLesson[module.id] || '').trim()}>
                Add lesson
              </button>
            </form>
          </div>
        )
      })}

      <form className="adm-add-row is-module" onSubmit={addModule}>
        <input placeholder="New module title" aria-label="New module title" maxLength={200} value={newModule} onChange={(e) => setNewModule(e.target.value)} />
        <button type="submit" className="btn btn--solid btn--sm" disabled={busy || !newModule.trim()}>
          Add module
        </button>
      </form>
    </Card>
  )
}

/* ------------------------------------------------------------------ *
 * Page
 * ------------------------------------------------------------------ */

function CourseEdit() {
  const { courseId } = useParams()
  const catalog = useCatalog()
  const query = useAdminQuery(`course:${courseId}`, () => loadCourseTree(courseId))
  const setTree = query.setData

  return (
    <Query query={query} label="Loading course…">
      {(tree) => {
        if (!tree.course) {
          return (
            <AdminPage title="Course not found" back={{ to: '/admin/courses', label: 'Courses' }}>
              <Empty>This course no longer exists.</Empty>
            </AdminPage>
          )
        }
        const { course } = tree
        const final = tree.quizzes.find((q) => q.kind === 'final_assessment')
        return (
          <AdminPage
            title={course.title}
            lead={
              <>
                <Status value={course.status} /> /courses/{course.slug}
              </>
            }
            back={{ to: '/admin/courses', label: 'Courses' }}
            actions={
              <a className="btn btn--ghost btn--sm" href={`/courses/${course.slug}`} target="_blank" rel="noreferrer">
                Preview <ExternalLink size={14} aria-hidden="true" />
              </a>
            }
          >
            {course.status !== 'published' ? (
              <p className="notice adm-notice">
                This course is a {course.status}: only admins can see it. Publish it from the{' '}
                <Link to="/admin/courses">Courses</Link> list.
              </p>
            ) : null}

            <DetailsCard
              key={course.updated_at}
              course={course}
              onSaved={(row) => {
                setTree((t) => ({ ...t, course: row }))
                catalog.reload()
              }}
            />

            <Outline tree={tree} setTree={setTree} />

            <Card
              title="Final assessment"
              lead="Passing it is the last step before the certificate. While it has no questions, finishing every lesson is enough."
            >
              <div className="adm-form-actions">
                <Link className="btn btn--solid btn--sm" to={`/admin/courses/${course.id}/assessment`}>
                  {final ? 'Edit the final assessment' : 'Add a final assessment'}
                </Link>
              </div>
            </Card>

            <Card title="Course downloads" lead="Workbooks and checklists for the whole course, listed on the course page.">
              <ResourceManager
                course={course}
                resources={tree.resources}
                allKeys={treeKeys(tree)}
                onChange={(change) => {
                  setTree((t) => ({ ...t, resources: change(t.resources) }))
                  catalog.reload()
                }}
              />
            </Card>
          </AdminPage>
        )
      }}
    </Query>
  )
}

export default CourseEdit
