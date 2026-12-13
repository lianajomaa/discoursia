/**
 * LESSON EDITOR  —  /admin/courses/:courseId/lessons/:lessonId
 *
 * 1. Lesson (title, length, module, preview, published)
 * 2. Content (video link, introduction, objectives, takeaways)
 * 3. Knowledge check   4. Exercise and model answer   5. Download
 */

import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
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

async function loadLesson(courseId, lessonId) {
  const tree = await loadCourseTree(courseId)
  const exercise = tree.exercises.find((e) => e.lesson_id === lessonId)
  const [content, exerciseRow, solution] = await Promise.all([
    supabase.from('lesson_content').select('*').eq('lesson_id', lessonId).maybeSingle(),
    exercise ? supabase.from('exercises').select('*').eq('id', exercise.id).maybeSingle() : { data: null },
    exercise ? supabase.from('exercise_solutions').select('*').eq('exercise_id', exercise.id).maybeSingle() : { data: null },
  ])
  return { ...tree, content: must(content), exercise: must(exerciseRow), solution: must(solution) }
}

/* ---------------- 1. Lesson ---------------- */

function LessonCard({ lesson, modules, onSaved }) {
  const { t } = useT()
  const [run, busy] = useSave()
  const ar = hasAr(lesson)
  const initial = {
    title: lesson.title,
    ...(ar ? { title_ar: lesson.title_ar || '' } : {}),
    duration_minutes: String(lesson.duration_minutes ?? 0),
    module_id: lesson.module_id,
    is_preview: lesson.is_preview,
    published: lesson.status === 'published',
  }
  const [form, setForm] = useState(initial)
  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }))
  const dirty = JSON.stringify(form) !== JSON.stringify(initial)
  useUnsavedWarning(dirty)

  const save = async (event) => {
    event.preventDefault()
    await run(async () => {
      const change = {
        title: form.title.trim(),
        duration_minutes: Number(form.duration_minutes) || 0,
        is_preview: form.is_preview,
        status: form.published ? 'published' : 'draft',
        ...(ar ? { title_ar: form.title_ar.trim() } : {}),
      }
      if (form.module_id !== lesson.module_id) {
        // moved to another module: put it at the end there
        const { data: last } = await supabase
          .from('lessons')
          .select('position')
          .eq('module_id', form.module_id)
          .order('position', { ascending: false })
          .limit(1)
          .maybeSingle()
        change.module_id = form.module_id
        change.position = (last?.position ?? 0) + 1
      }
      const row = must(await supabase.from('lessons').update(change).eq('id', lesson.id).select('*').single())
      onSaved(row)
    }, t('ac.lesson.saved'))
  }

  return (
    <Card title={t('ac.lesson.card')}>
      <form className="adm-form" onSubmit={save}>
        <BilingualField
          label={t('ac.f.title')}
          value={form.title}
          onChange={set('title')}
          arValue={form.title_ar}
          onArChange={set('title_ar')}
          arReady={ar}
          required
          maxLength={200}
        />
        <div className="adm-two">
          <TextInput label={t('ac.lesson.minutes')} type="number" min={0} max={600} value={form.duration_minutes} onChange={set('duration_minutes')} />
          <Select
            label={t('ac.lesson.module')}
            value={form.module_id}
            onChange={set('module_id')}
            options={[...modules]
              .sort((a, b) => a.position - b.position)
              .map((m, i) => ({ value: m.id, label: t('ac.lesson.moduleOption', { n: i + 1, title: m.title }) }))}
          />
        </div>
        <Toggle label={t('ac.lesson.published')} hint={t('ac.lesson.publishedHint')} checked={form.published} onChange={set('published')} />
        <Toggle label={t('ac.lesson.preview')} hint={t('ac.lesson.previewHint')} checked={form.is_preview} onChange={set('is_preview')} />
        <div className="adm-form-actions">
          <SaveButton busy={busy} disabled={busy || !dirty}>
            {t('ac.lesson.save')}
          </SaveButton>
          {dirty ? <span className="adm-unsaved">{t('ac.unsaved')}</span> : null}
        </div>
      </form>
    </Card>
  )
}

/* ---------------- 2. Content ---------------- */

function ContentCard({ lessonId, content, arFallback, onSaved }) {
  const { t } = useT()
  const [run, busy] = useSave()
  // no content row yet: go by the course row
  const ar = hasAr(content, 'intro_ar', arFallback)
  const initial = {
    video_url: content?.video_url || '',
    intro: content?.intro || '',
    objectives: listToLines(content?.objectives),
    takeaways: listToLines(content?.takeaways),
    ...(ar
      ? {
          intro_ar: content?.intro_ar || '',
          objectives_ar: listToLines(content?.objectives_ar),
          takeaways_ar: listToLines(content?.takeaways_ar),
        }
      : {}),
  }
  const [form, setForm] = useState(initial)
  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }))
  const dirty = JSON.stringify(form) !== JSON.stringify(initial)
  useUnsavedWarning(dirty)

  const videoProblem =
    form.video_url.trim() && !/^https:\/\//i.test(form.video_url.trim()) ? t('ac.content.videoProblem') : ''

  const bi = (key) => ({ value: form[key], onChange: set(key), arValue: form[`${key}_ar`], onArChange: set(`${key}_ar`), arReady: ar })

  const save = async (event) => {
    event.preventDefault()
    if (videoProblem) return
    await run(async () => {
      const row = must(
        await supabase
          .from('lesson_content')
          .upsert({
            lesson_id: lessonId,
            video_url: form.video_url.trim(),
            intro: form.intro.trim(),
            objectives: linesToList(form.objectives),
            takeaways: linesToList(form.takeaways),
            ...(ar
              ? {
                  intro_ar: form.intro_ar.trim(),
                  objectives_ar: linesToList(form.objectives_ar),
                  takeaways_ar: linesToList(form.takeaways_ar),
                }
              : {}),
          })
          .select('*')
          .single()
      )
      onSaved(row)
    }, t('ac.content.saved'))
  }

  return (
    <Card title={t('ac.content.title')} lead={t('ac.content.lead')}>
      <form className="adm-form" onSubmit={save}>
        <TextInput
          label={t('ac.content.video')}
          optional
          type="url"
          placeholder="https://www.youtube.com/watch?v=…"
          hint={videoProblem || t('ac.content.videoHint')}
          value={form.video_url}
          onChange={set('video_url')}
          maxLength={500}
        />
        <BilingualField {...bi('intro')} kind="textarea" label={t('ac.content.intro')} optional rows={8} maxLength={20000} hint={t('ac.content.introHint')} />
        <BilingualField {...bi('objectives')} kind="list" label={t('ac.content.objectives')} rows={4} />
        <BilingualField {...bi('takeaways')} kind="list" label={t('ac.content.takeaways')} rows={4} />
        <div className="adm-form-actions adm-sticky">
          <SaveButton busy={busy} disabled={busy || !dirty || Boolean(videoProblem)}>
            {t('ac.content.save')}
          </SaveButton>
          {dirty ? <span className="adm-unsaved">{t('ac.unsaved')}</span> : null}
        </div>
      </form>
    </Card>
  )
}

/* ---------------- 4. Exercise ---------------- */

function ExerciseForm({ exercise, solution, onSaved, onDelete }) {
  const { t } = useT()
  const [run, busy] = useSave()
  const ar = hasAr(exercise) // exercises table
  const arSol = hasAr(solution, 'model_answer_ar', ar) // exercise_solutions table
  const initial = {
    title: exercise.title,
    scenario: exercise.scenario || '',
    task: exercise.task || '',
    model_answer: solution?.model_answer || '',
    key_considerations: listToLines(solution?.key_considerations),
    ...(ar ? { title_ar: exercise.title_ar || '', scenario_ar: exercise.scenario_ar || '', task_ar: exercise.task_ar || '' } : {}),
    ...(arSol
      ? { model_answer_ar: solution?.model_answer_ar || '', key_considerations_ar: listToLines(solution?.key_considerations_ar) }
      : {}),
  }
  const [form, setForm] = useState(initial)
  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }))
  const dirty = JSON.stringify(form) !== JSON.stringify(initial)
  useUnsavedWarning(dirty)

  const save = async (event) => {
    event.preventDefault()
    await run(async () => {
      const ex = must(
        await supabase
          .from('exercises')
          .update({
            title: form.title.trim(),
            scenario: form.scenario.trim(),
            task: form.task.trim(),
            ...(ar ? { title_ar: form.title_ar.trim(), scenario_ar: form.scenario_ar.trim(), task_ar: form.task_ar.trim() } : {}),
          })
          .eq('id', exercise.id)
          .select('*')
          .single()
      )
      const sol = must(
        await supabase
          .from('exercise_solutions')
          .upsert({
            exercise_id: exercise.id,
            model_answer: form.model_answer.trim(),
            key_considerations: linesToList(form.key_considerations),
            ...(arSol
              ? { model_answer_ar: form.model_answer_ar.trim(), key_considerations_ar: linesToList(form.key_considerations_ar) }
              : {}),
          })
          .select('*')
          .single()
      )
      onSaved(ex, sol)
    }, t('ac.exercise.saved'))
  }

  const bi = (key, ready) => ({ value: form[key], onChange: set(key), arValue: form[`${key}_ar`], onArChange: set(`${key}_ar`), arReady: ready })

  return (
    <form className="adm-form" onSubmit={save}>
      <BilingualField {...bi('title', ar)} label={t('ac.f.title')} required maxLength={200} />
      <BilingualField {...bi('scenario', ar)} kind="textarea" label={t('ac.exercise.scenario')} hint={t('ac.exercise.scenarioHint')} rows={5} maxLength={10000} />
      <BilingualField {...bi('task', ar)} kind="textarea" label={t('ac.exercise.task')} hint={t('ac.exercise.taskHint')} rows={4} maxLength={10000} />
      <div className="adm-sub">
        <h3>{t('ac.exercise.model')}</h3>
        <p className="adm-muted">{t('ac.exercise.modelLead')}</p>
      </div>
      <BilingualField {...bi('model_answer', arSol)} kind="textarea" label={t('ac.exercise.model')} rows={7} maxLength={20000} />
      <BilingualField {...bi('key_considerations', arSol)} kind="list" label={t('ac.exercise.considerations')} rows={4} />
      <div className="adm-form-actions">
        <SaveButton busy={busy} disabled={busy || !dirty}>
          {t('ac.exercise.save')}
        </SaveButton>
        {dirty ? <span className="adm-unsaved">{t('ac.unsaved')}</span> : null}
        <button type="button" className="adm-textlink is-danger" onClick={onDelete} disabled={busy}>
          {t('ac.exercise.delete')}
        </button>
      </div>
    </form>
  )
}

/* ---------------- Page ---------------- */

function LessonEdit() {
  const { t, tr } = useT()
  const { courseId, lessonId } = useParams()
  const navigate = useNavigate()
  const catalog = useCatalog()
  const { confirm } = useAdmin()
  const [run, busy] = useSave()
  const query = useAdminQuery(`lesson:${lessonId}`, () => loadLesson(courseId, lessonId))
  const setData = query.setData

  const changed = (change) => {
    setData(change)
    catalog.reload()
  }

  return (
    <Query query={query} label={t('ac.lesson.loading')}>
      {(data) => {
        const lesson = data.lessons.find((l) => l.id === lessonId)
        if (!data.course || !lesson) {
          return (
            <AdminPage title={t('ac.lesson.notFound')} back={{ to: `/admin/courses/${courseId}`, label: t('ac.lesson.backCourse') }}>
              <Empty>{t('ac.lesson.gone')}</Empty>
            </AdminPage>
          )
        }
        const { course } = data
        const quiz = data.quizzes.find((q) => q.lesson_id === lesson.id)
        const prefix = treePrefix(data)
        const keys = treeKeys(data)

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
                  passing_score: 70,
                })
                .select('*')
                .single()
            )
            changed((d) => ({ ...d, quizzes: [...d.quizzes, row] }))
          }, t('ac.kc.added'))

        const deleteQuiz = async () => {
          const ok = await confirm({
            title: t('ac.kc.deleteTitle'),
            body: t('ac.kc.deleteBody'),
            action: t('ac.kc.delete'),
          })
          if (!ok) return
          await run(async () => {
            must(await supabase.from('quizzes').delete().eq('id', quiz.id).select('id').single())
            changed((d) => ({ ...d, quizzes: d.quizzes.filter((q) => q.id !== quiz.id) }))
          }, t('ac.kc.deleted'))
        }

        const createExercise = () =>
          run(async () => {
            const row = must(
              await supabase
                .from('exercises')
                .insert({ lesson_id: lesson.id, key: nextKey(prefix, 'e', keys), title: 'Practical Exercise' })
                .select('*')
                .single()
            )
            changed((d) => ({
              ...d,
              exercise: row,
              exercises: [...d.exercises, { id: row.id, lesson_id: row.lesson_id, key: row.key, title: row.title }],
            }))
          }, t('ac.exercise.added'))

        const deleteExercise = async () => {
          const ok = await confirm({
            title: t('ac.exercise.deleteTitle'),
            body: t('ac.exercise.deleteBody'),
            action: t('ac.exercise.delete'),
          })
          if (!ok) return
          await run(async () => {
            must(await supabase.from('exercises').delete().eq('id', data.exercise.id).select('id').single())
            changed((d) => ({
              ...d,
              exercise: null,
              solution: null,
              exercises: d.exercises.filter((e) => e.id !== data.exercise.id),
            }))
          }, t('ac.exercise.deleted'))
        }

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
            catalog.reload()
            navigate(`/admin/courses/${course.id}`)
          }
        }

        const visible = lesson.status === 'published' && course.status === 'published'

        return (
          <AdminPage
            title={lesson.title}
            lead={
              <>
                <Status value={lesson.status} /> {course.title}
                {lesson.is_preview ? ` · ${t('ac.freePreview')}` : ''}
              </>
            }
            back={{ to: `/admin/courses/${course.id}`, label: course.title }}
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
            {!visible ? (
              <p className="notice adm-notice">
                {tr(
                  lesson.status !== 'published' && course.status !== 'published'
                    ? 'ac.lesson.hiddenBoth'
                    : lesson.status !== 'published'
                      ? 'ac.lesson.hiddenLesson'
                      : 'ac.lesson.hiddenCourse',
                  {
                    status: t(`ac.statusWord.${course.status}`),
                    link: <Link to="/admin/courses">{t('ac.lesson.publishIt')}</Link>,
                  }
                )}
              </p>
            ) : null}

            <ArabicPending show={!hasAr(course)} />

            <LessonCard
              key={lesson.updated_at}
              lesson={lesson}
              modules={data.modules}
              onSaved={(row) => changed((d) => ({ ...d, lessons: d.lessons.map((l) => (l.id === row.id ? row : l)) }))}
            />

            <ContentCard
              key={data.content?.updated_at || 'new'}
              lessonId={lesson.id}
              content={data.content}
              arFallback={hasAr(course)}
              onSaved={(row) => setData((d) => ({ ...d, content: row }))}
            />

            <QuizSection
              title={t('ac.kc.title')}
              lead={t('ac.kc.lead')}
              addLabel={t('ac.kc.add')}
              quiz={quiz}
              onCreate={createQuiz}
              creating={busy}
            >
              {quiz ? (
                <QuizEditor
                  quiz={quiz}
                  onQuizChange={(row) => {
                    if (row) changed((d) => ({ ...d, quizzes: d.quizzes.map((q) => (q.id === row.id ? row : q)) }))
                    else catalog.reload()
                  }}
                  onDeleteQuiz={deleteQuiz}
                />
              ) : null}
            </QuizSection>

            <Card title={t('ac.exercise.title')} lead={t('ac.exercise.lead')}>
              {data.exercise ? (
                <ExerciseForm
                  key={`${data.exercise.updated_at}:${data.solution?.updated_at || ''}`}
                  exercise={data.exercise}
                  solution={data.solution}
                  onDelete={deleteExercise}
                  onSaved={(ex, sol) =>
                    changed((d) => ({
                      ...d,
                      exercise: ex,
                      solution: sol,
                      exercises: d.exercises.map((e) => (e.id === ex.id ? { ...e, title: ex.title } : e)),
                    }))
                  }
                />
              ) : (
                <div className="adm-form-actions">
                  <button type="button" className="btn btn--solid btn--sm" onClick={createExercise} disabled={busy}>
                    {t('ac.exercise.add')}
                  </button>
                </div>
              )}
            </Card>

            <Card title={t('ac.lesson.download')} lead={t('ac.lesson.downloadLead')}>
              <ResourceManager
                course={course}
                lessonId={lesson.id}
                single
                resources={data.resources}
                allKeys={keys}
                onChange={(change) => changed((d) => ({ ...d, resources: change(d.resources) }))}
              />
            </Card>

            <Card title={t('ac.lesson.deleteCard')}>
              <div className="adm-form-actions">
                <button type="button" className="btn btn--danger btn--sm" onClick={deleteLesson} disabled={busy}>
                  {t('ac.lesson.delete')}
                </button>
              </div>
            </Card>
          </AdminPage>
        )
      }}
    </Query>
  )
}

export default LessonEdit
