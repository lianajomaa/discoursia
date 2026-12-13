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
import { arabicMissing, hasAr, loadCourseTree, treeKeys, treePrefix } from '../../lib/adminCourse'
import { useCatalog } from '../../context/CatalogContext'
import { useT } from '../../i18n/index.jsx'
import ResourceManager from '../../components/admin/ResourceManager'
import BilingualField, { ArabicPending, MissingMark } from '../../components/admin/BilingualField'
import {
  AdminPage,
  Card,
  Empty,
  MoveButtons,
  Query,
  SaveButton,
  Select,
  Status,
  TextInput,
  Toggle,
  useAdmin,
  useSave,
  useUnsavedWarning,
} from '../../components/admin/AdminUI'

/* ------------------------------------------------------------------ *
 * 1. Details
 * ------------------------------------------------------------------ */

// Arabic text fields (update 005); lists are kept as lines while editing
const AR_TEXT = ['title', 'subtitle', 'description', 'long_description', 'level', 'duration', 'certificate_title', 'certificate_description']
const AR_LISTS = ['outcomes', 'includes']

const toForm = (c, ar) => ({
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
  ...(ar
    ? {
        ...Object.fromEntries(AR_TEXT.map((k) => [`${k}_ar`, c[`${k}_ar`] || ''])),
        ...Object.fromEntries(AR_LISTS.map((k) => [`${k}_ar`, listToLines(c[`${k}_ar`])])),
      }
    : {}),
})

function DetailsCard({ course, onSaved }) {
  const { t } = useT()
  const [run, busy] = useSave()
  const ar = hasAr(course)
  const initial = toForm(course, ar)
  const [form, setForm] = useState(initial)
  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }))
  const dirty = JSON.stringify(form) !== JSON.stringify(initial)
  useUnsavedWarning(dirty)

  // value / Arabic value / change handlers for one BilingualField
  const bi = (key) => ({
    value: form[key],
    onChange: set(key),
    arValue: form[`${key}_ar`],
    onArChange: set(`${key}_ar`),
    arReady: ar,
  })
  const audienceField = (
    <Select
      label={t('ac.f.audience')}
      value={form.audience}
      onChange={set('audience')}
      options={[
        { value: 'students', label: t('ac.audience.students') },
        { value: 'professionals', label: t('ac.audience.professionals') },
      ]}
    />
  )
  const hoursField = (
    <TextInput label={t('ac.details.hours')} optional type="number" min={0} step={0.5} value={form.duration_hours} onChange={set('duration_hours')} />
  )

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
            // only once the Arabic columns exist
            ...(ar
              ? {
                  ...Object.fromEntries(AR_TEXT.map((k) => [`${k}_ar`, form[`${k}_ar`].trim()])),
                  ...Object.fromEntries(AR_LISTS.map((k) => [`${k}_ar`, linesToList(form[`${k}_ar`])])),
                }
              : {}),
          })
          .eq('id', course.id)
          .select('*')
          .single()
      )
      onSaved(row)
    }, t('ac.details.saved'))
  }

  return (
    <Card title={t('ac.details.title')} lead={t('ac.details.lead')}>
      <form className="adm-form" onSubmit={save}>
        <BilingualField {...bi('title')} label={t('ac.f.title')} required maxLength={200} />
        <BilingualField {...bi('subtitle')} label={t('ac.details.subtitle')} optional maxLength={300} />
        {ar ? (
          <>
            <div className="adm-two">
              {audienceField}
              {hoursField}
            </div>
            <BilingualField {...bi('level')} label={t('ac.details.level')} optional placeholder="Beginner" arPlaceholder="مبتدئ" maxLength={60} />
            <BilingualField {...bi('duration')} label={t('ac.details.duration')} optional placeholder="About 3 hours" arPlaceholder="نحو 3 ساعات" maxLength={60} />
          </>
        ) : (
          <>
            <div className="adm-two">
              {audienceField}
              <TextInput label={t('ac.details.level')} optional placeholder="Beginner" value={form.level} onChange={set('level')} maxLength={60} />
            </div>
            <div className="adm-two">
              <TextInput label={t('ac.details.duration')} optional placeholder="About 3 hours" value={form.duration} onChange={set('duration')} maxLength={60} />
              {hoursField}
            </div>
          </>
        )}
        <BilingualField {...bi('description')} kind="textarea" label={t('ac.details.short')} hint={t('ac.details.shortHint')} rows={3} maxLength={2000} />
        <BilingualField {...bi('long_description')} kind="textarea" label={t('ac.details.long')} optional rows={6} maxLength={10000} />
        <BilingualField {...bi('outcomes')} kind="list" label={t('ac.details.outcomes')} rows={5} />
        <BilingualField {...bi('includes')} kind="list" label={t('ac.details.includes')} rows={4} />
        <Toggle label={t('ac.details.certificate')} hint={t('ac.details.certificateHint')} checked={form.has_certificate} onChange={set('has_certificate')} />
        {form.has_certificate ? (
          ar ? (
            <>
              <BilingualField {...bi('certificate_title')} label={t('ac.details.certTitle')} optional placeholder="Certificate of Completion" arPlaceholder="شهادة إتمام" maxLength={200} />
              <BilingualField {...bi('certificate_description')} label={t('ac.details.certDescription')} optional maxLength={1000} />
            </>
          ) : (
            <div className="adm-two">
              <TextInput label={t('ac.details.certTitle')} optional placeholder="Certificate of Completion" value={form.certificate_title} onChange={set('certificate_title')} maxLength={200} />
              <TextInput label={t('ac.details.certDescription')} optional value={form.certificate_description} onChange={set('certificate_description')} maxLength={1000} />
            </div>
          )
        ) : null}
        <div className="adm-form-actions adm-sticky">
          <SaveButton busy={busy} disabled={busy || !dirty}>
            {t('ac.details.save')}
          </SaveButton>
          {dirty ? <span className="adm-unsaved">{t('ac.unsaved')}</span> : null}
        </div>
      </form>
    </Card>
  )
}

/* ------------------------------------------------------------------ *
 * 2. Modules and lessons
 * ------------------------------------------------------------------ */

function Outline({ tree, setTree }) {
  const { t } = useT()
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
    await saved(t('ac.outline.moduleAdded'))(async () => {
      const row = must(
        await supabase
          .from('modules')
          .insert({ course_id: course.id, key, title: newModule.trim(), position: (tree.modules.at(-1)?.position ?? 0) + 1 })
          .select('*')
          .single()
      )
      setTree((tr) => ({ ...tr, modules: [...tr.modules, row] }))
      setNewModule('')
    })
  }

  const renameModule = async (module, title) => {
    if (!title.trim() || title.trim() === module.title) return
    await saved(t('ac.outline.moduleRenamed'))(async () => {
      const row = must(await supabase.from('modules').update({ title: title.trim() }).eq('id', module.id).select('*').single())
      setTree((tr) => ({ ...tr, modules: tr.modules.map((m) => (m.id === row.id ? row : m)) }))
    })
  }

  // Arabic module title (only when the column exists); may be cleared
  const renameModuleAr = async (module, title) => {
    if (title.trim() === (module.title_ar || '')) return
    await saved(t('ac.outline.moduleArSaved'))(async () => {
      const row = must(await supabase.from('modules').update({ title_ar: title.trim() }).eq('id', module.id).select('*').single())
      setTree((tr) => ({ ...tr, modules: tr.modules.map((m) => (m.id === row.id ? row : m)) }))
    })
  }

  const deleteModule = async (module, lessonCount) => {
    const ok = await confirm({
      title: t('ac.outline.deleteModuleTitle', { title: module.title }),
      body: lessonCount ? t('ac.outline.deleteModuleBody', { count: lessonCount }) : t('ac.cannotUndo'),
      action: t('ac.outline.deleteModule'),
      typeToConfirm: lessonCount ? 'DELETE' : undefined,
    })
    if (!ok) return
    await saved(t('ac.outline.moduleDeleted'))(async () => {
      must(await supabase.from('modules').delete().eq('id', module.id).select('id').single())
      setTree((tr) => ({
        ...tr,
        modules: tr.modules.filter((m) => m.id !== module.id),
        lessons: tr.lessons.filter((l) => l.module_id !== module.id),
      }))
    })
  }

  const addLesson = async (module, event) => {
    event.preventDefault()
    const title = (newLesson[module.id] || '').trim()
    const key = nextKey(prefix, 'l', treeKeys(tree))
    const siblings = tree.lessons.filter((l) => l.module_id === module.id)
    const lastPosition = Math.max(0, ...tree.lessons.map((l) => l.position))
    await saved(t('ac.outline.lessonAdded'))(async () => {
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
      setTree((tr) => ({ ...tr, lessons: [...tr.lessons, row] }))
      setNewLesson((n) => ({ ...n, [module.id]: '' }))
    })
  }

  const updateLesson = async (lesson, change, okText) => {
    await saved(okText)(async () => {
      const row = must(await supabase.from('lessons').update(change).eq('id', lesson.id).select('*').single())
      setTree((tr) => ({ ...tr, lessons: tr.lessons.map((l) => (l.id === row.id ? row : l)) }))
    })
  }

  const deleteLesson = async (lesson) => {
    const ok = await confirm({
      title: t('ac.lesson.deleteTitle', { title: lesson.title }),
      body: t('ac.outline.deleteLessonBody'),
      action: t('ac.lesson.delete'),
    })
    if (!ok) return
    await saved(t('ac.lesson.deleted'))(async () => {
      must(await supabase.from('lessons').delete().eq('id', lesson.id).select('id').single())
      setTree((tr) => ({ ...tr, lessons: tr.lessons.filter((l) => l.id !== lesson.id) }))
    })
  }

  const moveRow = async (table, list, index, direction, key) => {
    const a = list[index]
    const b = list[index + direction]
    await saved(t('ac.orderSaved'))(async () => {
      const { aValue, bValue } = await swapOrder(table, 'position', a, b)
      setTree((tr) => ({
        ...tr,
        [key]: tr[key].map((r) => (r.id === a.id ? { ...r, position: aValue } : r.id === b.id ? { ...r, position: bValue } : r)),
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
    <Card title={t('ac.outline.title')} lead={t('ac.outline.lead')}>
      {modules.length === 0 ? <Empty>{t('ac.outline.empty')}</Empty> : null}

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
              <span className="adm-module-no">{t('ac.outline.moduleNo', { n: mi + 1 })}</span>
              <input
                className="adm-inline-input is-title"
                defaultValue={module.title}
                aria-label={t('ac.outline.moduleTitleLabel', { n: mi + 1 })}
                maxLength={200}
                onBlur={(e) => renameModule(module, e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
              />
              {hasAr(module) ? (
                <>
                  <input
                    className="adm-inline-input is-title"
                    dir="rtl"
                    lang="ar"
                    defaultValue={module.title_ar || ''}
                    placeholder={t('ac.outline.moduleArPlaceholder')}
                    aria-label={t('ac.outline.moduleArLabel', { n: mi + 1 })}
                    maxLength={200}
                    onBlur={(e) => renameModuleAr(module, e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
                  />
                  <MissingMark show={arabicMissing(module.title, module.title_ar)} />
                </>
              ) : null}
              <button type="button" className="adm-textlink is-danger" disabled={busy} onClick={() => deleteModule(module, lessons.length)}>
                {t('ac.delete')}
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
                        {lesson.duration_minutes ? `${t('common.minutes', { count: lesson.duration_minutes })} · ` : ''}
                        {quiz ? t('ac.outline.quiz') : t('ac.outline.noQuiz')} · {exercise ? t('ac.outline.exercise') : t('ac.outline.noExercise')}
                        {lesson.is_preview ? ` · ${t('ac.freePreview')}` : ''}
                        {hasAr(lesson) && arabicMissing(lesson.title, lesson.title_ar) ? (
                          <>
                            {' '}
                            <MissingMark show />
                          </>
                        ) : null}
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
                            lesson.status === 'published' ? t('ac.outline.lessonDrafted') : t('ac.outline.lessonPublished')
                          )
                        }
                      >
                        {lesson.status === 'published' ? t('ac.unpublish') : t('ac.publish')}
                      </button>
                      <button
                        type="button"
                        className="adm-textlink"
                        disabled={busy}
                        onClick={() =>
                          updateLesson(
                            lesson,
                            { is_preview: !lesson.is_preview },
                            lesson.is_preview ? t('ac.outline.previewOff') : t('ac.outline.previewOn')
                          )
                        }
                      >
                        {lesson.is_preview ? t('ac.outline.removePreview') : t('ac.outline.makePreview')}
                      </button>
                      <button type="button" className="adm-textlink is-danger" disabled={busy} onClick={() => deleteLesson(lesson)}>
                        {t('ac.delete')}
                      </button>
                    </span>
                  </li>
                )
              })}
            </ul>

            <form className="adm-add-row" onSubmit={(e) => addLesson(module, e)}>
              <input
                placeholder={t('ac.outline.newLesson')}
                aria-label={t('ac.outline.newLessonLabel', { n: mi + 1 })}
                maxLength={200}
                value={newLesson[module.id] || ''}
                onChange={(e) => setNewLesson((n) => ({ ...n, [module.id]: e.target.value }))}
              />
              <button type="submit" className="btn btn--ghost btn--sm" disabled={busy || !(newLesson[module.id] || '').trim()}>
                {t('ac.outline.addLesson')}
              </button>
            </form>
          </div>
        )
      })}

      <form className="adm-add-row is-module" onSubmit={addModule}>
        <input placeholder={t('ac.outline.newModule')} aria-label={t('ac.outline.newModule')} maxLength={200} value={newModule} onChange={(e) => setNewModule(e.target.value)} />
        <button type="submit" className="btn btn--solid btn--sm" disabled={busy || !newModule.trim()}>
          {t('ac.outline.addModule')}
        </button>
      </form>
    </Card>
  )
}

/* ------------------------------------------------------------------ *
 * Page
 * ------------------------------------------------------------------ */

function CourseEdit() {
  const { t, tr } = useT()
  const { courseId } = useParams()
  const catalog = useCatalog()
  const query = useAdminQuery(`course:${courseId}`, () => loadCourseTree(courseId))
  const setTree = query.setData

  return (
    <Query query={query} label={t('ac.page.loadingCourse')}>
      {(tree) => {
        if (!tree.course) {
          return (
            <AdminPage title={t('ac.page.courseNotFound')} back={{ to: '/admin/courses', label: t('ac.list.title') }}>
              <Empty>{t('ac.page.courseGone')}</Empty>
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
            back={{ to: '/admin/courses', label: t('ac.list.title') }}
            actions={
              <a className="btn btn--ghost btn--sm" href={`/courses/${course.slug}`} target="_blank" rel="noreferrer">
                {t('ac.page.preview')} <ExternalLink size={14} aria-hidden="true" />
              </a>
            }
          >
            {course.status !== 'published' ? (
              <p className="notice adm-notice">
                {tr('ac.page.notPublished', {
                  status: t(`ac.statusWord.${course.status}`),
                  link: <Link to="/admin/courses">{t('ac.list.title')}</Link>,
                })}
              </p>
            ) : null}

            <ArabicPending show={!hasAr(course)} />

            <DetailsCard
              key={course.updated_at}
              course={course}
              onSaved={(row) => {
                setTree((d) => ({ ...d, course: row }))
                catalog.reload()
              }}
            />

            <Outline tree={tree} setTree={setTree} />

            <Card title={t('ac.final.title')} lead={t('ac.final.courseLead')}>
              <div className="adm-form-actions">
                <Link className="btn btn--solid btn--sm" to={`/admin/courses/${course.id}/assessment`}>
                  {final ? t('ac.final.edit') : t('ac.final.add')}
                </Link>
              </div>
            </Card>

            <Card title={t('ac.page.downloads')} lead={t('ac.page.downloadsLead')}>
              <ResourceManager
                course={course}
                resources={tree.resources}
                allKeys={treeKeys(tree)}
                onChange={(change) => {
                  setTree((d) => ({ ...d, resources: change(d.resources) }))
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
