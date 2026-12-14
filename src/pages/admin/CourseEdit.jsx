/**
 * EDIT A COURSE  —  /admin/courses/:courseId?step=1|2|3
 *
 * Three steps with a progress line:
 *   1 Course details        what the course page shows (one Save that stays in view)
 *   2 Modules and lessons   add, rename, reorder (each change saves at once),
 *                           the final assessment and the course files. Each
 *                           lesson shows three tags (Knowledge check,
 *                           Exercise, Files) that link to that section,
 *                           and quick "show/hide" and "free preview" links
 *                           that save at once (hiding asks first).
 *   3 Publish               the "ready when..." checklist, the
 *                           "Visible to students" switch, and Archive
 *                           (asks first; can be undone)
 * ?new=lesson on step 2 puts the cursor in the last module's "add a lesson" box.
 */

import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Check, ExternalLink } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { linesToList, listToLines, must, nextKey, swapOrder, useAdminQuery } from '../../lib/admin'
import {
  arabicMissing,
  checklistComplete,
  courseChecklist,
  hasAr,
  lessonParts,
  loadCourseOverview,
  orderedLessons,
  treeKeys,
  treePrefix,
} from '../../lib/adminCourse'
import { useCatalog } from '../../context/CatalogContext'
import { useT } from '../../i18n/index.jsx'
import ResourceManager from '../../components/admin/ResourceManager'
import BilingualField, { ArabicPending, MissingMark } from '../../components/admin/BilingualField'
import { VisibleLabel } from './Courses'
import {
  AdminPage,
  Card,
  Empty,
  MoveButtons,
  Query,
  Select,
  StickySave,
  TextInput,
  Toggle,
  useAdmin,
  useSave,
  useUnsavedWarning,
} from '../../components/admin/AdminUI'

const STEPS = [1, 2, 3]

/* ------------------------------------------------------------------ *
 * Progress line
 * ------------------------------------------------------------------ */

function Steps({ step, courseId }) {
  const { t } = useT()
  return (
    <nav className="acs-steps" aria-label={t('ac.steps.label')}>
      <ol>
        {STEPS.map((n) => (
          <li key={n} className={n === step ? 'is-current' : n < step ? 'is-done' : ''}>
            <Link to={`/admin/courses/${courseId}?step=${n}`} aria-current={n === step ? 'step' : undefined}>
              <span className="acs-step-no" aria-hidden="true">
                {n < step ? <Check size={14} /> : n}
              </span>
              <span className="acs-step-name">{t(`ac.steps.${n}`)}</span>
            </Link>
          </li>
        ))}
      </ol>
    </nav>
  )
}

function StepNav({ step, courseId }) {
  const { t } = useT()
  return (
    <div className="acs-stepnav">
      {step > 1 ? (
        <Link className="btn btn--ghost btn--sm" to={`/admin/courses/${courseId}?step=${step - 1}`}>
          <span className="arw" aria-hidden="true">&larr;</span> {t('ac.steps.back')}
        </Link>
      ) : (
        <span />
      )}
      {step < 3 ? (
        <Link className="btn btn--solid btn--sm" to={`/admin/courses/${courseId}?step=${step + 1}`}>
          {t('ac.steps.next', { name: t(`ac.steps.${step + 1}`) })} <span className="arw" aria-hidden="true">&rarr;</span>
        </Link>
      ) : null}
    </div>
  )
}

/* ------------------------------------------------------------------ *
 * Step 1: details
 * ------------------------------------------------------------------ */

// Arabic text fields (update 005); lists are kept as lines while editing
const AR_TEXT = ['title', 'subtitle', 'description', 'long_description', 'level', 'duration', 'certificate_title', 'certificate_description']
const AR_LISTS = ['outcomes', 'includes']

const toForm = (c, ar) => ({
  title: c.title,
  subtitle: c.subtitle || '',
  audience: c.audience,
  description: c.description || '',
  long_description: c.long_description || '',
  level: c.level || '',
  duration: c.duration || '',
  duration_hours: c.duration_hours == null ? '' : String(c.duration_hours),
  outcomes: listToLines(c.outcomes),
  includes: listToLines(c.includes),
  has_certificate: c.has_certificate,
  certificate_title: c.certificate_title || '',
  certificate_description: c.certificate_description || '',
  ...(ar
    ? {
        ...Object.fromEntries(AR_TEXT.map((k) => [`${k}_ar`, c[`${k}_ar`] || ''])),
        ...Object.fromEntries(AR_LISTS.map((k) => [`${k}_ar`, listToLines(c[`${k}_ar`])])),
      }
    : {}),
})

function DetailsStep({ course, onSaved }) {
  const { t } = useT()
  const [run, busy] = useSave()
  const ar = hasAr(course)
  const [baseline, setBaseline] = useState(() => toForm(course, ar))
  const [form, setForm] = useState(baseline)
  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }))
  const dirty = JSON.stringify(form) !== JSON.stringify(baseline)
  useUnsavedWarning(dirty)

  const bi = (key) => ({
    value: form[key],
    onChange: set(key),
    arValue: form[`${key}_ar`],
    onArChange: set(`${key}_ar`),
    arReady: ar,
  })

  const save = async () => {
    if (!form.title.trim()) return
    const saving = form
    await run(async () => {
      const row = must(
        await supabase
          .from('courses')
          .update({
            title: saving.title.trim(),
            subtitle: saving.subtitle.trim(),
            audience: saving.audience,
            description: saving.description.trim(),
            long_description: saving.long_description.trim(),
            level: saving.level.trim(),
            duration: saving.duration.trim(),
            duration_hours: saving.duration_hours === '' ? null : Math.max(0, Number(saving.duration_hours) || 0),
            outcomes: linesToList(saving.outcomes),
            includes: linesToList(saving.includes),
            has_certificate: saving.has_certificate,
            certificate_title: saving.certificate_title.trim(),
            certificate_description: saving.certificate_description.trim(),
            // only once the Arabic columns exist
            ...(ar
              ? {
                  ...Object.fromEntries(AR_TEXT.map((k) => [`${k}_ar`, saving[`${k}_ar`].trim()])),
                  ...Object.fromEntries(AR_LISTS.map((k) => [`${k}_ar`, linesToList(saving[`${k}_ar`])])),
                }
              : {}),
          })
          .eq('id', course.id)
          .select('*')
          .single()
      )
      setBaseline(saving)
      onSaved(row)
    }, t('ac.details.saved'))
  }

  return (
    <form
      className="adm-form"
      onSubmit={(e) => {
        e.preventDefault()
        save()
      }}
    >
      <Card title={t('ac.details.title')} lead={t('ac.details.lead')}>
        <div className="adm-form">
          <BilingualField {...bi('title')} label={t('ac.details.name')} required maxLength={200} />
          <BilingualField {...bi('description')} kind="textarea" label={t('ac.details.short')} hint={t('ac.details.shortHint')} rows={3} maxLength={2000} />
          <Select
            label={t('ac.f.audience')}
            value={form.audience}
            onChange={set('audience')}
            options={[
              { value: 'students', label: t('ac.audience.students') },
              { value: 'professionals', label: t('ac.audience.professionals') },
            ]}
          />
        </div>
      </Card>

      <Card title={t('ac.details.more')} lead={t('ac.details.moreLead')}>
        <div className="adm-form">
          <BilingualField {...bi('subtitle')} label={t('ac.details.subtitle')} optional maxLength={300} />
          <BilingualField {...bi('long_description')} kind="textarea" label={t('ac.details.long')} optional rows={6} maxLength={10000} />
          <BilingualField {...bi('outcomes')} kind="list" label={t('ac.details.outcomes')} rows={5} />
          <BilingualField {...bi('includes')} kind="list" label={t('ac.details.includes')} rows={4} />
          <BilingualField {...bi('level')} label={t('ac.details.level')} optional placeholder={t('ac.details.levelEg')} arPlaceholder="مبتدئ" maxLength={60} />
          <BilingualField {...bi('duration')} label={t('ac.details.duration')} optional placeholder={t('ac.details.durationEg')} arPlaceholder="نحو 3 ساعات" maxLength={60} />
          <div className="adm-two">
            <TextInput label={t('ac.details.hours')} hint={t('ac.details.hoursHint')} optional type="number" min={0} step={0.5} value={form.duration_hours} onChange={set('duration_hours')} />
          </div>
        </div>
      </Card>

      <Card title={t('ac.details.certificate')} lead={t('ac.details.certificateHint')}>
        <div className="adm-form">
          <Toggle label={t('ac.details.certificateOn')} checked={form.has_certificate} onChange={set('has_certificate')} />
          {form.has_certificate ? (
            <>
              <BilingualField {...bi('certificate_title')} label={t('ac.details.certTitle')} optional placeholder={t('ac.details.certTitleEg')} arPlaceholder="شهادة إتمام" maxLength={200} />
              <BilingualField {...bi('certificate_description')} label={t('ac.details.certDescription')} optional maxLength={1000} />
            </>
          ) : null}
        </div>
      </Card>

      <StickySave dirty={dirty && Boolean(form.title.trim())} busy={busy} onSave={save} />
    </form>
  )
}

/* ------------------------------------------------------------------ *
 * Step 2: modules and lessons
 * ------------------------------------------------------------------ */

/**
 * Three small tags under a lesson: Knowledge check, Exercise, Files. Each
 * says what is there (or what is still waiting) and opens that section of
 * the lesson editor.
 */
function LessonTags({ parts, url }) {
  const { t, num } = useT()
  const { quiz, exercise, files } = parts
  const tags = [
    {
      id: 'knowledge-check',
      label: t('ac.tag.kc'),
      value: !quiz ? t('ac.tag.none') : quiz.count === 0 ? t('ac.tag.noQuestions') : t('ac.tag.questions', { count: quiz.count, n: num(quiz.count) }),
      state: !quiz ? 'none' : quiz.count === 0 ? 'wait' : 'ok',
    },
    {
      id: 'exercise',
      label: t('ac.tag.exercise'),
      value: !exercise ? t('ac.tag.none') : exercise.written ? t('ac.tag.written') : t('ac.tag.waiting'),
      state: !exercise ? 'none' : exercise.written ? 'ok' : 'wait',
    },
    {
      id: 'files',
      label: t('ac.tag.files'),
      value:
        files.count === 0
          ? t('ac.tag.none')
          : files.waiting > 0
            ? t('ac.tag.waitingFile')
            : t('ac.tag.fileCount', { count: files.count, n: num(files.count) }),
      state: files.count === 0 ? 'none' : files.waiting > 0 ? 'wait' : 'ok',
    },
  ]
  return (
    <span className="acs-tags">
      {tags.map((tag) => (
        <Link
          key={tag.id}
          to={`${url}#${tag.id}`}
          className={`acs-tag is-${tag.state}`}
          aria-label={t('ac.tag.open', { label: tag.label, value: tag.value })}
        >
          <span className="acs-tag-label">{tag.label}:</span> {tag.value}
        </Link>
      ))}
    </span>
  )
}

function Outline({ tree, setTree, focusNewLesson, onLessonAdded }) {
  const { t } = useT()
  const { confirm } = useAdmin()
  const catalog = useCatalog()
  const [run, busy] = useSave()
  const [newModule, setNewModule] = useState('')
  const [newLesson, setNewLesson] = useState({}) // module id -> title
  const lastLessonInput = useRef(null)
  const moduleInput = useRef(null)
  const { course } = tree
  const prefix = treePrefix(tree)
  const modules = [...tree.modules].sort((a, b) => a.position - b.position)
  const noModules = modules.length === 0

  useEffect(() => {
    if (!focusNewLesson) return
    const target = noModules ? moduleInput.current : lastLessonInput.current
    target?.scrollIntoView({ block: 'center', behavior: 'smooth' })
    target?.focus({ preventScroll: true })
  }, [focusNewLesson, noModules])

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
          .insert({ course_id: course.id, key, title: newModule.trim(), position: (modules.at(-1)?.position ?? 0) + 1 })
          .select('*')
          .single()
      )
      setTree((d) => ({ ...d, modules: [...d.modules, row] }))
      setNewModule('')
    })
  }

  const renameModule = async (module, title, column = 'title') => {
    const value = title.trim()
    if (column === 'title' && !value) return
    if (value === (module[column] || '')) return
    await saved(t('ac.savedShort'))(async () => {
      const row = must(await supabase.from('modules').update({ [column]: value }).eq('id', module.id).select('*').single())
      setTree((d) => ({ ...d, modules: d.modules.map((m) => (m.id === row.id ? row : m)) }))
    })
  }

  const deleteModule = async (module, lessonCount) => {
    const ok = await confirm({
      title: t('ac.outline.deleteModuleTitle', { title: module.title }),
      body: lessonCount ? t('ac.outline.deleteModuleBody', { count: lessonCount }) : t('ac.outline.deleteModuleEmpty'),
      action: t('ac.outline.deleteModule'),
    })
    if (!ok) return
    await saved(t('ac.outline.moduleDeleted'))(async () => {
      must(await supabase.from('modules').delete().eq('id', module.id).select('id').single())
      setTree((d) => ({
        ...d,
        modules: d.modules.filter((m) => m.id !== module.id),
        lessons: d.lessons.filter((l) => l.module_id !== module.id),
      }))
    })
  }

  const addLesson = async (module, event) => {
    event.preventDefault()
    const title = (newLesson[module.id] || '').trim()
    const key = nextKey(prefix, 'l', treeKeys(tree))
    const siblings = tree.lessons.filter((l) => l.module_id === module.id)
    const lastPosition = Math.max(0, ...tree.lessons.map((l) => l.position))
    // In a course students can already see, a new (empty) lesson waits hidden
    // until it is ready. In a hidden course it is ready to show with the course.
    const courseVisible = course.status === 'published'
    let row = null
    const done = await saved(courseVisible ? t('ac.outline.lessonAddedHidden') : t('ac.outline.lessonAdded'))(async () => {
      row = must(
        await supabase
          .from('lessons')
          .insert({
            course_id: course.id,
            module_id: module.id,
            key,
            title,
            status: courseVisible ? 'draft' : 'published',
            // positions run through the whole course, so keep them increasing
            position: siblings.length ? Math.max(...siblings.map((l) => l.position)) + 1 : lastPosition + 1,
          })
          .select('*')
          .single()
      )
      setTree((d) => ({ ...d, lessons: [...d.lessons, row] }))
      setNewLesson((n) => ({ ...n, [module.id]: '' }))
    })
    if (done) onLessonAdded?.(row)
  }

  // quick switches in each lesson row (also on the lesson page); they save at once
  const [savedLesson, setSavedLesson] = useState(null)
  const setLessonFlag = async (lesson, change, okText) => {
    setSavedLesson(null)
    const done = await saved(okText)(async () => {
      const row = must(await supabase.from('lessons').update(change).eq('id', lesson.id).select('*').single())
      setTree((d) => ({ ...d, lessons: d.lessons.map((l) => (l.id === row.id ? row : l)) }))
    })
    if (done) setSavedLesson(lesson.id)
  }
  const toggleVisible = async (lesson) => {
    const on = lesson.status !== 'published'
    if (!on) {
      const ok = await confirm({
        title: t('ac.ls.hideTitle', { title: lesson.title }),
        body: t('ac.ls.hideBody'),
        action: t('ac.ls.hideAction'),
      })
      if (!ok) return
    }
    await setLessonFlag(lesson, { status: on ? 'published' : 'draft' }, on ? t('ac.ls.shown') : t('ac.ls.hidden'))
  }
  const togglePreview = async (lesson) => {
    const on = !lesson.is_preview
    if (!on) {
      const ok = await confirm({
        title: t('ac.ls.previewOffTitle'),
        body: t('ac.ls.previewOffBody'),
        action: t('ac.ls.previewOffAction'),
      })
      if (!ok) return
    }
    await setLessonFlag(lesson, { is_preview: on }, on ? t('ac.outline.previewOn') : t('ac.outline.previewOff'))
  }

  const deleteLesson = async (lesson) => {
    const ok = await confirm({
      title: t('ac.lesson.deleteTitle', { title: lesson.title }),
      body: t('ac.lesson.deleteBody'),
      action: t('ac.lesson.delete'),
    })
    if (!ok) return
    await saved(t('ac.lesson.deleted'))(async () => {
      must(await supabase.from('lessons').delete().eq('id', lesson.id).select('id').single())
      setTree((d) => ({ ...d, lessons: d.lessons.filter((l) => l.id !== lesson.id) }))
    })
  }

  const moveRow = async (table, list, index, direction) => {
    const a = list[index]
    const b = list[index + direction]
    await saved(t('ac.orderSaved'))(async () => {
      const { aValue, bValue } = await swapOrder(table, 'position', a, b)
      setTree((d) => ({
        ...d,
        [table]: d[table].map((r) => (r.id === a.id ? { ...r, position: aValue } : r.id === b.id ? { ...r, position: bValue } : r)),
      }))
    })
  }

  const lessonNumber = new Map(orderedLessons(tree).map((l, i) => [l.id, i + 1]))

  return (
    <Card title={t('ac.outline.title')} lead={t('ac.outline.lead')}>
      {noModules ? (
        <Empty>{focusNewLesson ? t('ac.outline.moduleFirst') : t('ac.outline.empty')}</Empty>
      ) : null}

      {modules.map((module, mi) => {
        const lessons = tree.lessons.filter((l) => l.module_id === module.id).sort((a, b) => a.position - b.position)
        const isLast = mi === modules.length - 1
        return (
          <div key={module.id} className="adm-module">
            <div className="adm-module-head">
              <MoveButtons
                label={module.title}
                onUp={mi > 0 && !busy ? () => moveRow('modules', modules, mi, -1) : null}
                onDown={!isLast && !busy ? () => moveRow('modules', modules, mi, 1) : null}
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
                    onBlur={(e) => renameModule(module, e.target.value, 'title_ar')}
                    onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
                  />
                  <MissingMark show={arabicMissing(module.title, module.title_ar)} />
                </>
              ) : null}
              <button type="button" className="adm-textlink is-danger" disabled={busy} onClick={() => deleteModule(module, lessons.length)}>
                {t('ac.outline.deleteModule')}
              </button>
            </div>

            {lessons.length ? (
              <ul className="adm-rows is-plain adm-lessons">
                {lessons.map((lesson, li) => {
                  const bits = [
                    lesson.duration_minutes ? t('common.minutes', { count: lesson.duration_minutes }) : null,
                    tree.hasContent?.has(lesson.id) ? null : t('ac.outline.noContent'),
                    lesson.is_preview ? t('ac.freePreview') : null,
                  ].filter(Boolean)
                  const lessonUrl = `/admin/courses/${course.id}/lessons/${lesson.id}`
                  return (
                    <li key={lesson.id}>
                      <MoveButtons
                        label={lesson.title}
                        onUp={li > 0 && !busy ? () => moveRow('lessons', lessons, li, -1) : null}
                        onDown={li < lessons.length - 1 && !busy ? () => moveRow('lessons', lessons, li, 1) : null}
                      />
                      <span className="main">
                        <Link to={lessonUrl} className="adm-title-link">
                          {lessonNumber.get(lesson.id)}. {lesson.title}
                        </Link>
                        <span>
                          {lesson.status !== 'published' ? <em className="acs-hidden">{t('ac.outline.hidden')}</em> : null}
                          {lesson.status !== 'published' && bits.length ? ' · ' : null}
                          {bits.join(' · ')}
                          {hasAr(lesson) && arabicMissing(lesson.title, lesson.title_ar) ? (
                            <>
                              {' '}
                              <MissingMark show />
                            </>
                          ) : null}
                        </span>
                        <LessonTags parts={lessonParts(tree, lesson)} url={lessonUrl} />
                        <span className="acs-quick">
                          <button type="button" className="acs-quick-btn" disabled={busy} onClick={() => toggleVisible(lesson)}>
                            {lesson.status === 'published' ? t('ac.quick.hide') : t('ac.quick.show')}
                          </button>
                          <button type="button" className="acs-quick-btn" disabled={busy} onClick={() => togglePreview(lesson)}>
                            {lesson.is_preview ? t('ac.quick.previewOff') : t('ac.quick.previewOn')}
                          </button>
                          <span className="acs-saved" aria-live="polite">
                            {savedLesson === lesson.id ? t('ac.savedShort') : ''}
                          </span>
                        </span>
                      </span>
                      <span className="meta adm-actions">
                        <Link to={lessonUrl} className="adm-textlink">
                          {t('ac.edit')}
                        </Link>
                        <button type="button" className="adm-textlink is-danger" disabled={busy} onClick={() => deleteLesson(lesson)}>
                          {t('ac.delete')}
                        </button>
                      </span>
                    </li>
                  )
                })}
              </ul>
            ) : (
              <p className="adm-muted acs-small">{t('ac.outline.noLessons')}</p>
            )}

            <form className="adm-add-row" onSubmit={(e) => addLesson(module, e)}>
              <input
                ref={isLast ? lastLessonInput : null}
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
        <input
          ref={moduleInput}
          placeholder={t('ac.outline.newModule')}
          aria-label={t('ac.outline.newModule')}
          maxLength={200}
          value={newModule}
          onChange={(e) => setNewModule(e.target.value)}
        />
        <button type="submit" className="btn btn--solid btn--sm" disabled={busy || !newModule.trim()}>
          {t('ac.outline.addModule')}
        </button>
      </form>
      <p className="adm-muted acs-small acs-gap">{t('ac.outline.moduleHelp')}</p>
    </Card>
  )
}

function ContentStep({ tree, setTree, focusNewLesson, onLessonAdded }) {
  const { t } = useT()
  const catalog = useCatalog()
  const { course } = tree
  const final = tree.quizzes.find((q) => q.kind === 'final_assessment')
  const finalCount = final ? tree.questionCount?.[final.id] || 0 : 0
  return (
    <>
      <Outline tree={tree} setTree={setTree} focusNewLesson={focusNewLesson} onLessonAdded={onLessonAdded} />

      <Card title={t('ac.final.title')} lead={t('ac.final.courseLead')}>
        <p className="acs-small">
          {final ? t('ac.final.count', { count: finalCount }) : t('ac.final.none')}
        </p>
        <div className="adm-form-actions acs-gap">
          <Link className="btn btn--ghost btn--sm" to={`/admin/courses/${course.id}/assessment`}>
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
    </>
  )
}

/* ------------------------------------------------------------------ *
 * Checklist "This course is ready when..."
 * ------------------------------------------------------------------ */

function Checklist({ tree, items }) {
  const { t } = useT()
  const { course } = tree
  const fixLink = (item) => {
    if (item.id === 'details' || item.id === 'arabic') return `/admin/courses/${course.id}?step=1`
    if (item.id === 'final') return `/admin/courses/${course.id}/assessment`
    return `/admin/courses/${course.id}?step=2`
  }
  const lessonLinks = (lessons, anchor) => (
    <ul className="acs-missing">
      {lessons.slice(0, 12).map((l) => (
        <li key={l.id}>
          <Link to={`/admin/courses/${course.id}/lessons/${l.id}${anchor ? `#${anchor}` : ''}`}>{l.title}</Link>
        </li>
      ))}
      {lessons.length > 12 ? <li>{t('ac.check.andMore', { count: lessons.length - 12 })}</li> : null}
    </ul>
  )

  return (
    <ul className="acs-check">
      {items.map((item) => (
        <li key={item.id} className={item.done ? 'is-done' : item.tip ? 'is-tip' : 'is-todo'}>
          <span className="acs-tick" aria-hidden="true">
            {item.done ? <Check size={14} /> : null}
          </span>
          <div>
            <p>
              {t(`ac.check.${item.id}`)}
              {item.tip ? <em className="acs-tip">{t('ac.check.tip')}</em> : null}
              <span className="sr-only">{item.done ? t('ac.check.doneSr') : t('ac.check.todoSr')}</span>
            </p>
            {!item.done ? (
              <div className="acs-fix">
                {item.id === 'content' && item.missing?.length ? (
                  <>
                    <span>{t('ac.check.contentMissing')}</span>
                    {lessonLinks(item.missing)}
                  </>
                ) : item.id === 'visible' && item.missing?.length ? (
                  <>
                    <span>{t('ac.check.visibleMissing')}</span>
                    {lessonLinks(item.missing)}
                  </>
                ) : item.anchor && item.missing?.length ? (
                  <>
                    <span>{t(`ac.check.${item.id}Missing`)}</span>
                    {lessonLinks(item.missing, item.anchor)}
                  </>
                ) : item.id === 'final' && item.final ? (
                  <span>{t('ac.check.finalEmpty')}</span>
                ) : null}
                {!item.anchor && (item.id !== 'visible' || !item.missing?.length) ? (
                  <Link to={fixLink(item)} className="adm-textlink">
                    {t(`ac.check.fix.${item.id}`)}
                  </Link>
                ) : null}
              </div>
            ) : null}
          </div>
        </li>
      ))}
    </ul>
  )
}

/** One line under the steps on steps 1 and 2. */
function ChecklistSummary({ items, courseId }) {
  const { t } = useT()
  const blocking = items.filter((i) => !i.tip)
  const done = blocking.filter((i) => i.done).length
  return (
    <p className="acs-summary">
      <span className={done === blocking.length ? 'is-ready' : ''}>
        {done === blocking.length ? t('ac.check.ready') : t('ac.check.progress', { done, total: blocking.length })}
      </span>{' '}
      <Link to={`/admin/courses/${courseId}?step=3`} className="adm-textlink">
        {t('ac.check.see')}
      </Link>
    </p>
  )
}

/* ------------------------------------------------------------------ *
 * Step 3: publish
 * ------------------------------------------------------------------ */

function PublishStep({ tree, setTree, items }) {
  const { t } = useT()
  const { confirm } = useAdmin()
  const catalog = useCatalog()
  const [run, busy] = useSave()
  const [note, setNote] = useState('')
  const { course } = tree
  const visible = course.status === 'published'
  const complete = checklistComplete(items)
  const hiddenLessons = items.find((i) => i.id === 'visible')?.missing || []

  const setVisible = async (on) => {
    if (on && !complete) {
      const ok = await confirm({
        title: t('ac.pub.notReadyTitle'),
        body: t('ac.pub.notReadyBody'),
        action: t('ac.pub.showAnyway'),
        danger: false,
      })
      if (!ok) return
    }
    if (!on) {
      const ok = await confirm({
        title: t('ac.hide.title', { title: course.title }),
        body: t('ac.hide.body'),
        action: t('ac.hide.action'),
      })
      if (!ok) return
    }
    setNote('')
    const status = on ? 'published' : 'draft'
    const done = await run(async () => {
      const row = must(await supabase.from('courses').update({ status }).eq('id', course.id).select('*').single())
      setTree((d) => ({ ...d, course: row }))
    }, on ? t('ac.pub.shown') : t('ac.hide.done'))
    if (done) {
      setNote(t('ac.savedShort'))
      catalog.reload()
    }
  }

  // archive: a quieter "put away" than hiding; it asks first and says what students keep
  const setArchived = async (on) => {
    if (on) {
      const ok = await confirm({
        title: t('ac.archive.title', { title: course.title }),
        body: t('ac.archive.body'),
        action: t('ac.archive.action'),
      })
      if (!ok) return
    }
    setNote('')
    const status = on ? 'archived' : 'draft'
    const done = await run(async () => {
      const row = must(await supabase.from('courses').update({ status }).eq('id', course.id).select('*').single())
      setTree((d) => ({ ...d, course: row }))
    }, on ? t('ac.archive.done') : t('ac.archive.undone'))
    if (done) catalog.reload()
  }

  const showAllLessons = async () => {
    const ids = hiddenLessons.map((l) => l.id)
    const done = await run(async () => {
      must(await supabase.from('lessons').update({ status: 'published' }).in('id', ids).select('id'))
      setTree((d) => ({ ...d, lessons: d.lessons.map((l) => (ids.includes(l.id) ? { ...l, status: 'published' } : l)) }))
    }, t('ac.pub.lessonsShown', { count: ids.length }))
    if (done) catalog.reload()
  }

  return (
    <>
      <Card title={t('ac.check.title')} lead={complete ? t('ac.check.leadDone') : t('ac.check.lead')}>
        <Checklist tree={tree} items={items} />
        {hiddenLessons.length ? (
          <div className="adm-form-actions acs-gap">
            <button type="button" className="btn btn--ghost btn--sm" onClick={showAllLessons} disabled={busy}>
              {t('ac.pub.showLessons', { count: hiddenLessons.length })}
            </button>
          </div>
        ) : null}
      </Card>

      <Card title={t('ac.pub.title')} lead={t('ac.pub.lead')}>
        <div className="acs-switch">
          <Toggle
            label={
              <>
                {t('ac.vis.label')}: <strong>{visible ? t('ac.vis.yes') : t('ac.vis.no')}</strong>
              </>
            }
            hint={visible ? t('ac.pub.onHint') : course.status === 'archived' ? t('ac.pub.archivedHint') : t('ac.pub.offHint')}
            checked={visible}
            onChange={setVisible}
            disabled={busy}
          />
          <span className="acs-saved" aria-live="polite">
            {busy ? t('admin.ui.saving') : note}
          </span>
        </div>
        <div className="adm-form-actions acs-gap">
          <a className="btn btn--ghost btn--sm" href={`/courses/${course.slug}`} target="_blank" rel="noreferrer">
            {t('ac.previewStudent')} <ExternalLink size={14} aria-hidden="true" />
          </a>
        </div>
      </Card>

      <Card title={t('ac.archive.card')} lead={course.status === 'archived' ? t('ac.archive.isArchived') : t('ac.archive.lead')} className="acs-quiet">
        <div className="adm-form-actions">
          {course.status === 'archived' ? (
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => setArchived(false)} disabled={busy}>
              {t('ac.archive.restore')}
            </button>
          ) : (
            <button type="button" className="adm-textlink is-danger" onClick={() => setArchived(true)} disabled={busy}>
              {t('ac.archive.action')}
            </button>
          )}
        </div>
      </Card>
    </>
  )
}

/* ------------------------------------------------------------------ *
 * Page
 * ------------------------------------------------------------------ */

function CourseEdit() {
  const { t } = useT()
  const { courseId } = useParams()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const catalog = useCatalog()
  const query = useAdminQuery(`course:${courseId}`, () => loadCourseOverview(courseId))
  const setTree = query.setData
  const step = STEPS.includes(Number(params.get('step'))) ? Number(params.get('step')) : 1
  const wantsLesson = step === 2 && params.get('new') === 'lesson'

  // a step change starts at the top of the page
  useEffect(() => {
    if (!wantsLesson) window.scrollTo({ top: 0 })
  }, [step, wantsLesson])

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
        const items = courseChecklist(tree)
        return (
          <AdminPage
            title={course.title}
            lead={
              <span className="acs-lead">
                <VisibleLabel status={course.status} />
                <span className="acs-address">{t('ac.page.address', { path: `discoursia.ai/courses/${course.slug}` })}</span>
              </span>
            }
            back={{ to: '/admin/courses', label: t('ac.list.title') }}
            actions={
              <a className="btn btn--ghost btn--sm" href={`/courses/${course.slug}`} target="_blank" rel="noreferrer">
                {t('ac.previewStudent')} <ExternalLink size={14} aria-hidden="true" />
              </a>
            }
          >
            <Steps step={step} courseId={course.id} />
            {step !== 3 ? <ChecklistSummary items={items} courseId={course.id} /> : null}

            <ArabicPending show={!hasAr(course)} />

            {step === 1 ? (
              <DetailsStep
                key={course.id}
                course={course}
                onSaved={(row) => {
                  setTree((d) => ({ ...d, course: row }))
                  catalog.reload()
                }}
              />
            ) : null}

            {step === 2 ? (
              <ContentStep
                tree={tree}
                setTree={setTree}
                focusNewLesson={wantsLesson}
                onLessonAdded={(row) => {
                  // from "Add a lesson": go straight to the new lesson
                  if (wantsLesson) navigate(`/admin/courses/${course.id}/lessons/${row.id}`)
                  else if (params.get('new')) setParams({ step: '2' }, { replace: true })
                }}
              />
            ) : null}

            {step === 3 ? <PublishStep tree={tree} setTree={setTree} items={items} /> : null}

            <StepNav step={step} courseId={course.id} />
          </AdminPage>
        )
      }}
    </Query>
  )
}

export default CourseEdit
