/**
 * LESSON EDITOR  —  /admin/courses/:courseId/lessons/:lessonId
 *
 * One page, in this order:
 *   About this lesson (title, length, module; "Visible to students" and
 *   "Free preview" save at once), Video, Introduction, What students will
 *   learn, Knowledge check, Exercise, Files.
 * Text fields share one Save bar that stays in view; leaving with unsaved
 * changes asks first. Questions and files save on their own.
 * Knowledge check, Exercise and Files have ids (#knowledge-check, #exercise,
 * #files) so the course outline and Home can link straight to them; when
 * empty, each shows one line of help and an "Add ..." button.
 */

import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { ExternalLink } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { linesToList, listToLines, must, nextKey, useAdminQuery } from '../../lib/admin'
import { hasAr, loadCourseTree, treeKeys, treePrefix } from '../../lib/adminCourse'
import { useCatalog } from '../../context/CatalogContext'
import { useT } from '../../i18n/index.jsx'
import BilingualField, { ArabicPending } from '../../components/admin/BilingualField'
import QuizEditor, { QuizSection } from '../../components/admin/QuizEditor'
import ResourceManager from '../../components/admin/ResourceManager'
import {
  AdminPage,
  Card,
  Empty,
  EmptyAdd,
  Query,
  Select,
  StickySave,
  TextInput,
  Toggle,
  useAdmin,
  useSave,
  useUnsavedWarning,
} from '../../components/admin/AdminUI'

async function loadLesson(courseId, lessonId) {
  const tree = await loadCourseTree(courseId)
  const exercise = tree.exercises.find((e) => e.lesson_id === lessonId)
  const [content, solution] = await Promise.all([
    supabase.from('lesson_content').select('*').eq('lesson_id', lessonId).maybeSingle(),
    exercise ? supabase.from('exercise_solutions').select('*').eq('exercise_id', exercise.id).maybeSingle() : { data: null },
  ])
  return { ...tree, content: must(content), exercise: exercise || null, solution: must(solution) }
}

/* ---------------- the form behind the Save bar ---------------- */

const LESSON_FIELDS = ['title', 'title_ar', 'duration_minutes', 'module_id']
const CONTENT_FIELDS = ['video_url', 'intro', 'objectives', 'takeaways', 'intro_ar', 'objectives_ar', 'takeaways_ar', 'body', 'body_ar']
const EXERCISE_FIELDS = ['ex_title', 'ex_title_ar', 'scenario', 'scenario_ar', 'task', 'task_ar']
const SOLUTION_FIELDS = ['model_answer', 'model_answer_ar', 'key_considerations', 'key_considerations_ar']

function exerciseForm(exercise, solution) {
  if (!exercise) return {}
  const arE = hasAr(exercise)
  const arS = hasAr(solution, 'model_answer_ar', arE)
  return {
    ex_title: exercise.title || '',
    scenario: exercise.scenario || '',
    task: exercise.task || '',
    model_answer: solution?.model_answer || '',
    key_considerations: listToLines(solution?.key_considerations),
    ...(arE ? { ex_title_ar: exercise.title_ar || '', scenario_ar: exercise.scenario_ar || '', task_ar: exercise.task_ar || '' } : {}),
    ...(arS ? { model_answer_ar: solution?.model_answer_ar || '', key_considerations_ar: listToLines(solution?.key_considerations_ar) } : {}),
  }
}

function startForm(data, lesson) {
  const arL = hasAr(lesson)
  const content = data.content
  const arC = hasAr(content, 'intro_ar', hasAr(data.course))
  // the written lesson arrives with update 008; before that there is no field
  const withBody = hasAr(content, 'body')
  return {
    title: lesson.title,
    ...(arL ? { title_ar: lesson.title_ar || '' } : {}),
    duration_minutes: String(lesson.duration_minutes ?? 0),
    module_id: lesson.module_id,
    video_url: content?.video_url || '',
    intro: content?.intro || '',
    objectives: listToLines(content?.objectives),
    takeaways: listToLines(content?.takeaways),
    ...(arC
      ? {
          intro_ar: content?.intro_ar || '',
          objectives_ar: listToLines(content?.objectives_ar),
          takeaways_ar: listToLines(content?.takeaways_ar),
        }
      : {}),
    ...(withBody ? { body: content.body || '', body_ar: content.body_ar || '' } : {}),
    ...exerciseForm(data.exercise, data.solution),
  }
}

const has = (form, key) => Object.prototype.hasOwnProperty.call(form, key)
const changedIn = (fields, a, b) => fields.some((k) => a[k] !== b[k])

/* ---------------- page body ---------------- */

function LessonBody({ data, setData, lesson }) {
  const { t, tr } = useT()
  const navigate = useNavigate()
  const catalog = useCatalog()
  const { confirm, notify } = useAdmin()
  const [run, busy] = useSave()
  const [toggleNote, setToggleNote] = useState('')
  const [newQuizId, setNewQuizId] = useState(null)
  const { hash } = useLocation()

  // links like ...#knowledge-check (from the course outline and Home) open at that section
  useEffect(() => {
    const id = hash.replace(/^#/, '')
    if (!id) return undefined
    const el = document.getElementById(id)
    if (!el) return undefined
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    el.scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' })
    el.classList.add('is-target')
    const timer = window.setTimeout(() => el.classList.remove('is-target'), 1600)
    return () => window.clearTimeout(timer)
  }, [hash])
  const [baseline, setBaseline] = useState(() => startForm(data, lesson))
  const [form, setForm] = useState(baseline)
  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }))
  const dirty = JSON.stringify(form) !== JSON.stringify(baseline)
  useUnsavedWarning(dirty)

  const { course } = data
  const quiz = data.quizzes.find((q) => q.lesson_id === lesson.id)
  const prefix = treePrefix(data)
  const keys = treeKeys(data)
  const visible = lesson.status === 'published'

  const changed = (change) => {
    setData(change)
    catalog.reload()
  }
  const bi = (key) => ({
    value: form[key],
    onChange: set(key),
    arValue: form[`${key}_ar`],
    onArChange: set(`${key}_ar`),
    arReady: has(form, `${key}_ar`),
  })

  const videoProblem =
    form.video_url.trim() && !/^https:\/\//i.test(form.video_url.trim()) ? t('ac.content.videoProblem') : ''

  /* ---- one save for every text field on the page ---- */
  const save = async () => {
    if (!form.title.trim()) {
      notify.error(t('ac.ls.needTitle'))
      return
    }
    if (videoProblem) {
      notify.error(videoProblem)
      return
    }
    if (has(form, 'ex_title') && !form.ex_title.trim()) {
      notify.error(t('ac.exercise.needTitle'))
      return
    }
    const f = form
    const b = baseline
    await run(async () => {
      if (changedIn(LESSON_FIELDS, f, b)) {
        const change = {
          title: f.title.trim(),
          duration_minutes: Math.min(600, Math.max(0, Math.round(Number(f.duration_minutes) || 0))),
          ...(has(f, 'title_ar') ? { title_ar: f.title_ar.trim() } : {}),
        }
        if (f.module_id !== lesson.module_id) {
          // moved to another module: put it at the end there
          const { data: last } = await supabase
            .from('lessons')
            .select('position')
            .eq('module_id', f.module_id)
            .order('position', { ascending: false })
            .limit(1)
            .maybeSingle()
          change.module_id = f.module_id
          change.position = (last?.position ?? 0) + 1
        }
        const row = must(await supabase.from('lessons').update(change).eq('id', lesson.id).select('*').single())
        setData((d) => ({ ...d, lessons: d.lessons.map((l) => (l.id === row.id ? row : l)) }))
      }
      if (changedIn(CONTENT_FIELDS, f, b)) {
        const row = must(
          await supabase
            .from('lesson_content')
            .upsert({
              lesson_id: lesson.id,
              video_url: f.video_url.trim(),
              intro: f.intro.trim(),
              objectives: linesToList(f.objectives),
              takeaways: linesToList(f.takeaways),
              ...(has(f, 'intro_ar')
                ? {
                    intro_ar: f.intro_ar.trim(),
                    objectives_ar: linesToList(f.objectives_ar),
                    takeaways_ar: linesToList(f.takeaways_ar),
                  }
                : {}),
              ...(has(f, 'body') ? { body: f.body.trim(), body_ar: f.body_ar.trim() } : {}),
            })
            .select('*')
            .single()
        )
        setData((d) => ({ ...d, content: row }))
      }
      if (data.exercise && has(f, 'ex_title') && changedIn(EXERCISE_FIELDS, f, b)) {
        const row = must(
          await supabase
            .from('exercises')
            .update({
              title: f.ex_title.trim(),
              scenario: f.scenario.trim(),
              task: f.task.trim(),
              ...(has(f, 'ex_title_ar') ? { title_ar: f.ex_title_ar.trim(), scenario_ar: f.scenario_ar.trim(), task_ar: f.task_ar.trim() } : {}),
            })
            .eq('id', data.exercise.id)
            .select('*')
            .single()
        )
        setData((d) => ({ ...d, exercise: row, exercises: d.exercises.map((e) => (e.id === row.id ? row : e)) }))
      }
      if (data.exercise && has(f, 'ex_title') && changedIn(SOLUTION_FIELDS, f, b)) {
        const row = must(
          await supabase
            .from('exercise_solutions')
            .upsert({
              exercise_id: data.exercise.id,
              model_answer: f.model_answer.trim(),
              key_considerations: linesToList(f.key_considerations),
              ...(has(f, 'model_answer_ar')
                ? { model_answer_ar: f.model_answer_ar.trim(), key_considerations_ar: linesToList(f.key_considerations_ar) }
                : {}),
            })
            .select('*')
            .single()
        )
        setData((d) => ({ ...d, solution: row }))
      }
      setBaseline(f)
      catalog.reload()
    }, t('ac.lesson.saved'))
  }

  /* ---- switches that save at once ---- */
  const setLessonFlag = async (change, okText) => {
    setToggleNote('')
    let saved = null
    const done = await run(async () => {
      saved = must(await supabase.from('lessons').update(change).eq('id', lesson.id).select('*').single())
    }, okText)
    if (done) {
      // only the switch changed: keep any unsaved typing
      changed((d) => ({ ...d, lessons: d.lessons.map((l) => (l.id === saved.id ? { ...l, ...change, updated_at: saved.updated_at } : l)) }))
      setToggleNote(t('ac.savedShort'))
    }
  }

  const setVisible = async (on) => {
    if (!on) {
      const ok = await confirm({
        title: t('ac.ls.hideTitle', { title: lesson.title }),
        body: t('ac.ls.hideBody'),
        action: t('ac.ls.hideAction'),
      })
      if (!ok) return
    }
    await setLessonFlag({ status: on ? 'published' : 'draft' }, on ? t('ac.ls.shown') : t('ac.ls.hidden'))
  }

  const setPreview = async (on) => {
    if (!on) {
      const ok = await confirm({
        title: t('ac.ls.previewOffTitle'),
        body: t('ac.ls.previewOffBody'),
        action: t('ac.ls.previewOffAction'),
      })
      if (!ok) return
    }
    await setLessonFlag({ is_preview: on }, on ? t('ac.outline.previewOn') : t('ac.outline.previewOff'))
  }

  /* ---- knowledge check ---- */
  // made from "Add questions": then the first question form opens straight away
  const createQuiz = () =>
    run(async () => {
      const row = must(
        await supabase
          .from('quizzes')
          .insert({
            course_id: course.id,
            lesson_id: lesson.id,
            kind: 'knowledge_check',
            key: nextKey(prefix, 'q', keys),
            title: 'Knowledge Check',
            ...(hasAr(course) ? { title_ar: 'اختبار قصير' } : {}),
            passing_score: 70,
          })
          .select('*')
          .single()
      )
      setNewQuizId(row.id)
      changed((d) => ({ ...d, quizzes: [...d.quizzes, row] }))
    }, t('ac.kc.added'))

  const deleteQuiz = async () => {
    const ok = await confirm({ title: t('ac.kc.deleteTitle'), body: t('ac.kc.deleteBody'), action: t('ac.kc.delete') })
    if (!ok) return
    await run(async () => {
      must(await supabase.from('quizzes').delete().eq('id', quiz.id).select('id').single())
      changed((d) => ({ ...d, quizzes: d.quizzes.filter((q) => q.id !== quiz.id) }))
    }, t('ac.kc.deleted'))
  }

  /* ---- exercise ---- */
  const createExercise = () =>
    run(async () => {
      const row = must(
        await supabase
          .from('exercises')
          .insert({
            lesson_id: lesson.id,
            key: nextKey(prefix, 'e', keys),
            title: 'Practical Exercise',
            ...(hasAr(course) ? { title_ar: 'تمرين تطبيقي' } : {}),
          })
          .select('*')
          .single()
      )
      changed((d) => ({ ...d, exercise: row, solution: null, exercises: [...d.exercises, row] }))
      const fresh = exerciseForm(row, null)
      setForm((f) => ({ ...f, ...fresh }))
      setBaseline((b) => ({ ...b, ...fresh }))
    }, t('ac.exercise.added'))

  const deleteExercise = async () => {
    const ok = await confirm({ title: t('ac.exercise.deleteTitle'), body: t('ac.exercise.deleteBody'), action: t('ac.exercise.delete') })
    if (!ok) return
    const id = data.exercise.id
    await run(async () => {
      must(await supabase.from('exercises').delete().eq('id', id).select('id').single())
      changed((d) => ({ ...d, exercise: null, solution: null, exercises: d.exercises.filter((e) => e.id !== id) }))
      const drop = (o) => Object.fromEntries(Object.entries(o).filter(([k]) => !EXERCISE_FIELDS.includes(k) && !SOLUTION_FIELDS.includes(k)))
      setForm(drop)
      setBaseline(drop)
    }, t('ac.exercise.deleted'))
  }

  /* ---- delete the lesson ---- */
  const deleteLesson = async () => {
    const ok = await confirm({
      title: t('ac.lesson.deleteTitle', { title: lesson.title }),
      body: t('ac.lesson.deleteBody'),
      action: t('ac.lesson.delete'),
    })
    if (!ok) return
    const done = await run(
      async () => must(await supabase.from('lessons').delete().eq('id', lesson.id).select('id').single()),
      t('ac.lesson.deleted')
    )
    if (done) {
      setBaseline(form) // nothing left to warn about
      catalog.reload()
      navigate(`/admin/courses/${course.id}?step=2`, { replace: true })
    }
  }

  const modules = [...data.modules].sort((a, b) => a.position - b.position)

  return (
    <AdminPage
      title={lesson.title}
      lead={course.title}
      back={{ to: `/admin/courses/${course.id}?step=2`, label: course.title }}
      actions={
        <a
          className="btn btn--ghost btn--sm"
          href={`/courses/${course.slug}/lessons/${lesson.key}`}
          target="_blank"
          rel="noreferrer"
          title={t('ac.lesson.previewTitle')}
        >
          {t('ac.previewStudent')} <ExternalLink size={14} aria-hidden="true" />
        </a>
      }
    >
      {course.status !== 'published' ? (
        <p className="notice adm-notice">
          {tr('ac.ls.courseHidden', { link: <Link to={`/admin/courses/${course.id}?step=3`}>{t('ac.ls.courseHiddenLink')}</Link> })}
        </p>
      ) : null}

      <ArabicPending show={!hasAr(course)} />

      <Card title={t('ac.ls.about')} lead={t('ac.ls.aboutHelp')}>
        <div className="adm-form">
          <BilingualField {...bi('title')} label={t('ac.ls.name')} required maxLength={200} />
          <div className="adm-two">
            <TextInput label={t('ac.lesson.minutes')} type="number" min={0} max={600} value={form.duration_minutes} onChange={set('duration_minutes')} />
            {/* always shown, as before; with one module there is nowhere to move it yet */}
            <Select
              label={t('ac.lesson.module')}
              hint={modules.length > 1 ? undefined : t('ac.lesson.moduleOnly')}
              value={form.module_id}
              onChange={set('module_id')}
              disabled={modules.length < 2}
              options={modules.map((m, i) => ({ value: m.id, label: t('ac.lesson.moduleOption', { n: i + 1, title: m.title }) }))}
            />

          </div>
          <div className="acs-switches">
            <Toggle
              label={
                <>
                  {t('ac.vis.label')}: <strong>{visible ? t('ac.vis.yes') : t('ac.vis.no')}</strong>
                </>
              }
              hint={visible ? t('ac.ls.visibleOn') : t('ac.ls.visibleOff')}
              checked={visible}
              onChange={setVisible}
              disabled={busy}
            />
            <Toggle
              label={t('ac.ls.preview')}
              hint={t('ac.ls.previewHint')}
              checked={lesson.is_preview}
              onChange={setPreview}
              disabled={busy}
            />
            <span className="acs-saved" aria-live="polite">
              {toggleNote}
            </span>
          </div>
        </div>
      </Card>

      <Card title={t('ac.ls.video')} lead={t('ac.ls.videoHelp')}>
        <TextInput
          label={t('ac.content.video')}
          optional
          type="url"
          inputMode="url"
          placeholder="https://www.youtube.com/watch?v=…"
          hint={videoProblem || t('ac.content.videoHint')}
          value={form.video_url}
          onChange={set('video_url')}
          maxLength={500}
          dir="ltr"
        />
      </Card>

      <Card title={t('ac.ls.intro')} lead={t('ac.ls.introHelp')}>
        <BilingualField {...bi('intro')} kind="textarea" label={t('ac.content.intro')} optional rows={8} maxLength={20000} hint={t('ac.content.introHint')} />
      </Card>

      <Card title={t('ac.ls.learn')} lead={t('ac.ls.learnHelp')}>
        <div className="adm-form">
          <BilingualField {...bi('objectives')} kind="list" label={t('ac.content.objectives')} rows={4} />
          <BilingualField {...bi('takeaways')} kind="list" label={t('ac.content.takeaways')} rows={4} />
        </div>
      </Card>

      {has(form, 'body') ? (
        <Card id="written-lesson" title={t('ac.ls.written')} lead={t('ac.ls.writtenHelp')}>
          <BilingualField {...bi('body')} kind="textarea" label={t('ac.content.body')} optional rows={16} maxLength={20000} hint={t('ac.content.bodyHint')} />
        </Card>
      ) : null}

      <QuizSection
        id="knowledge-check"
        title={t('ac.kc.title')}
        lead={t('ac.kc.lead')}
        addLabel={t('ac.q.addQuestions')}
        addHelp={t('ac.kc.emptyHelp')}
        quiz={quiz}
        onCreate={createQuiz}
        creating={busy}
      >
        {quiz ? (
          <QuizEditor
            key={quiz.id}
            startAdding={quiz.id === newQuizId}
            quiz={quiz}
            onQuizChange={(row) => {
              if (row) changed((d) => ({ ...d, quizzes: d.quizzes.map((q) => (q.id === row.id ? row : q)) }))
              else catalog.reload()
            }}
            onDeleteQuiz={deleteQuiz}
          />
        ) : null}
      </QuizSection>

      <Card id="exercise" className="acs-anchor" title={t('ac.exercise.title')} lead={t('ac.exercise.lead')}>
        {data.exercise && has(form, 'ex_title') ? (
          <div className="adm-form">
            {!String(data.exercise.task || '').trim() ? (
              <p className="notice adm-notice acs-waiting" role="status">
                {t('ac.exercise.waitingNote')}
              </p>
            ) : null}
            <BilingualField
              value={form.ex_title}
              onChange={set('ex_title')}
              arValue={form.ex_title_ar}
              onArChange={set('ex_title_ar')}
              arReady={has(form, 'ex_title_ar')}
              label={t('ac.exercise.name')}
              required
              maxLength={200}
            />
            <BilingualField {...bi('scenario')} kind="textarea" label={t('ac.exercise.scenario')} hint={t('ac.exercise.scenarioHint')} rows={5} maxLength={10000} />
            <BilingualField {...bi('task')} kind="textarea" label={t('ac.exercise.task')} hint={t('ac.exercise.taskHint')} rows={4} maxLength={10000} />
            <BilingualField {...bi('model_answer')} kind="textarea" label={t('ac.exercise.model')} hint={t('ac.exercise.modelLead')} rows={7} maxLength={20000} />
            <BilingualField {...bi('key_considerations')} kind="list" label={t('ac.exercise.considerations')} rows={4} />
            <div className="adm-form-actions">
              <button type="button" className="adm-textlink is-danger" onClick={deleteExercise} disabled={busy}>
                {t('ac.exercise.delete')}
              </button>
            </div>
          </div>
        ) : (
          <EmptyAdd help={t('ac.exercise.emptyHelp')} label={t('ac.exercise.add')} onAdd={createExercise} busy={busy} />
        )}
      </Card>

      <Card id="files" className="acs-anchor" title={t('ac.lesson.download')} lead={t('ac.lesson.downloadLead')}>
        <ResourceManager
          course={course}
          lessonId={lesson.id}
          single
          addHelp={t('ac.res.emptyHelpLesson')}
          resources={data.resources}
          allKeys={keys}
          onChange={(change) => changed((d) => ({ ...d, resources: change(d.resources) }))}
        />
      </Card>

      <Card title={t('ac.lesson.deleteCard')} lead={t('ac.lesson.deleteLead')}>
        <div className="adm-form-actions">
          <button type="button" className="btn btn--danger btn--sm" onClick={deleteLesson} disabled={busy}>
            {t('ac.lesson.delete')}
          </button>
        </div>
      </Card>

      <StickySave dirty={dirty} busy={busy} onSave={save}>
        {t('ac.lesson.save')}
      </StickySave>
    </AdminPage>
  )
}

/* ---------------- page ---------------- */

function LessonEdit() {
  const { t } = useT()
  const { courseId, lessonId } = useParams()
  const query = useAdminQuery(`lesson:${lessonId}`, () => loadLesson(courseId, lessonId))

  return (
    <Query query={query} label={t('ac.lesson.loading')}>
      {(data) => {
        const lesson = data.lessons.find((l) => l.id === lessonId)
        if (!data.course || !lesson) {
          return (
            <AdminPage title={t('ac.lesson.notFound')} back={{ to: `/admin/courses/${courseId}?step=2`, label: t('ac.lesson.backCourse') }}>
              <Empty>{t('ac.lesson.gone')}</Empty>
            </AdminPage>
          )
        }
        return <LessonBody key={lesson.id} data={data} setData={query.setData} lesson={lesson} />
      }}
    </Query>
  )
}

export default LessonEdit
