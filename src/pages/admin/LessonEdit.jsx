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
import { loadCourseTree, treeKeys, treePrefix } from '../../lib/adminCourse'
import { useCatalog } from '../../context/CatalogContext'
import QuizEditor, { QuizSection } from '../../components/admin/QuizEditor'
import ResourceManager from '../../components/admin/ResourceManager'
import {
  AdminPage,
  Card,
  Empty,
  ListInput,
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
  const [run, busy] = useSave()
  const initial = {
    title: lesson.title,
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
    }, 'Lesson saved.')
  }

  return (
    <Card title="Lesson">
      <form className="adm-form" onSubmit={save}>
        <TextInput label="Title" value={form.title} onChange={set('title')} required maxLength={200} />
        <div className="adm-two">
          <TextInput label="Length in minutes" type="number" min={0} max={600} value={form.duration_minutes} onChange={set('duration_minutes')} />
          <Select
            label="Module"
            value={form.module_id}
            onChange={set('module_id')}
            options={[...modules].sort((a, b) => a.position - b.position).map((m, i) => ({ value: m.id, label: `Module ${i + 1}: ${m.title}` }))}
          />
        </div>
        <Toggle label="Published" hint="Students see it once the course is published too." checked={form.published} onChange={set('published')} />
        <Toggle label="Free preview" hint="Anyone signed in can open it, without a plan." checked={form.is_preview} onChange={set('is_preview')} />
        <div className="adm-form-actions">
          <SaveButton busy={busy} disabled={busy || !dirty}>
            Save lesson
          </SaveButton>
          {dirty ? <span className="adm-unsaved">Unsaved changes</span> : null}
        </div>
      </form>
    </Card>
  )
}

/* ---------------- 2. Content ---------------- */

function ContentCard({ lessonId, content, onSaved }) {
  const [run, busy] = useSave()
  const initial = {
    video_url: content?.video_url || '',
    intro: content?.intro || '',
    objectives: listToLines(content?.objectives),
    takeaways: listToLines(content?.takeaways),
  }
  const [form, setForm] = useState(initial)
  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }))
  const dirty = JSON.stringify(form) !== JSON.stringify(initial)
  useUnsavedWarning(dirty)

  const videoProblem =
    form.video_url.trim() && !/^https:\/\//i.test(form.video_url.trim()) ? 'The video link must start with https://' : ''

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
          })
          .select('*')
          .single()
      )
      onSaved(row)
    }, 'Lesson content saved.')
  }

  return (
    <Card title="Content" lead="Empty parts are hidden from students, so an unfinished lesson still looks tidy.">
      <form className="adm-form" onSubmit={save}>
        <TextInput
          label="Video link"
          optional
          type="url"
          placeholder="https://www.youtube.com/watch?v=…"
          hint={videoProblem || 'Paste a YouTube or Vimeo link, or a direct link to a video file.'}
          value={form.video_url}
          onChange={set('video_url')}
          maxLength={500}
        />
        <TextArea label="Introduction" optional rows={8} value={form.intro} onChange={set('intro')} maxLength={20000} hint="Line breaks are kept as you type them." />
        <ListInput label="Learning objectives" value={form.objectives} onChange={set('objectives')} rows={4} />
        <ListInput label="Key takeaways" value={form.takeaways} onChange={set('takeaways')} rows={4} />
        <div className="adm-form-actions adm-sticky">
          <SaveButton busy={busy} disabled={busy || !dirty || Boolean(videoProblem)}>
            Save content
          </SaveButton>
          {dirty ? <span className="adm-unsaved">Unsaved changes</span> : null}
        </div>
      </form>
    </Card>
  )
}

/* ---------------- 4. Exercise ---------------- */

function ExerciseForm({ exercise, solution, onSaved, onDelete }) {
  const [run, busy] = useSave()
  const initial = {
    title: exercise.title,
    scenario: exercise.scenario || '',
    task: exercise.task || '',
    model_answer: solution?.model_answer || '',
    key_considerations: listToLines(solution?.key_considerations),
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
          .update({ title: form.title.trim(), scenario: form.scenario.trim(), task: form.task.trim() })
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
          })
          .select('*')
          .single()
      )
      onSaved(ex, sol)
    }, 'Exercise saved.')
  }

  return (
    <form className="adm-form" onSubmit={save}>
      <TextInput label="Title" value={form.title} onChange={set('title')} required maxLength={200} />
      <TextArea label="Scenario" hint="The situation the student is in." rows={5} value={form.scenario} onChange={set('scenario')} maxLength={10000} />
      <TextArea label="Task" hint="What they must write." rows={4} value={form.task} onChange={set('task')} maxLength={10000} />
      <div className="adm-sub">
        <h3>Model answer</h3>
        <p className="adm-muted">Shown to a student only after they submit their own answer.</p>
      </div>
      <TextArea label="Model answer" rows={7} value={form.model_answer} onChange={set('model_answer')} maxLength={20000} />
      <ListInput label="Key considerations" value={form.key_considerations} onChange={set('key_considerations')} rows={4} />
      <div className="adm-form-actions">
        <SaveButton busy={busy} disabled={busy || !dirty}>
          Save exercise
        </SaveButton>
        {dirty ? <span className="adm-unsaved">Unsaved changes</span> : null}
        <button type="button" className="adm-textlink is-danger" onClick={onDelete} disabled={busy}>
          Delete exercise
        </button>
      </div>
    </form>
  )
}

/* ---------------- Page ---------------- */

function LessonEdit() {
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
    <Query query={query} label="Loading lesson…">
      {(data) => {
        const lesson = data.lessons.find((l) => l.id === lessonId)
        if (!data.course || !lesson) {
          return (
            <AdminPage title="Lesson not found" back={{ to: `/admin/courses/${courseId}`, label: 'Course' }}>
              <Empty>This lesson no longer exists.</Empty>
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
          }, 'Knowledge check added. Now add its questions.')

        const deleteQuiz = async () => {
          const ok = await confirm({
            title: 'Delete this knowledge check?',
            body: "All its questions and students' results are deleted. This cannot be undone.",
            action: 'Delete quiz',
          })
          if (!ok) return
          await run(async () => {
            must(await supabase.from('quizzes').delete().eq('id', quiz.id).select('id').single())
            changed((d) => ({ ...d, quizzes: d.quizzes.filter((q) => q.id !== quiz.id) }))
          }, 'Knowledge check deleted.')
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
          }, 'Exercise added. Now write its scenario and task.')

        const deleteExercise = async () => {
          const ok = await confirm({
            title: 'Delete this exercise?',
            body: "Its model answer and every student's response are deleted. This cannot be undone.",
            action: 'Delete exercise',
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
          }, 'Exercise deleted.')
        }

        const deleteLesson = async () => {
          const ok = await confirm({
            title: `Delete the lesson "${lesson.title}"?`,
            body: "Its content, quiz, exercise and downloads are deleted too, and every student's progress in it. This cannot be undone.",
            action: 'Delete lesson',
          })
          if (!ok) return
          const done = await run(
            async () => must(await supabase.from('lessons').delete().eq('id', lesson.id).select('id').single()),
            'Lesson deleted.'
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
                {lesson.is_preview ? ' · free preview' : ''}
              </>
            }
            back={{ to: `/admin/courses/${course.id}`, label: course.title }}
            actions={
              <a
                className="btn btn--ghost btn--sm"
                href={`/courses/${course.slug}/lessons/${lesson.key}`}
                target="_blank"
                rel="noreferrer"
                title="Opens the lesson as students see it. As an admin you can open every lesson, drafts included."
              >
                Preview as student <ExternalLink size={14} aria-hidden="true" />
              </a>
            }
          >
            {!visible ? (
              <p className="notice adm-notice">
                Students cannot see this lesson yet: {lesson.status !== 'published' ? 'the lesson is a draft' : ''}
                {lesson.status !== 'published' && course.status !== 'published' ? ' and ' : ''}
                {course.status !== 'published' ? <>the course is a {course.status} (<Link to="/admin/courses">publish it</Link>)</> : ''}.
              </p>
            ) : null}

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
              onSaved={(row) => setData((d) => ({ ...d, content: row }))}
            />

            <QuizSection
              title="Knowledge check"
              lead="A short quiz at the end of the lesson. Students see the right answer and explanation after each attempt."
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

            <Card title="Exercise" lead="A short written task. Students submit an answer, then see the model answer.">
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
                    Add an exercise
                  </button>
                </div>
              )}
            </Card>

            <Card title="Download" lead="One worksheet for this lesson, shown at the end of it.">
              <ResourceManager
                course={course}
                lessonId={lesson.id}
                single
                resources={data.resources}
                allKeys={keys}
                onChange={(change) => changed((d) => ({ ...d, resources: change(d.resources) }))}
              />
            </Card>

            <Card title="Delete this lesson">
              <div className="adm-form-actions">
                <button type="button" className="btn btn--danger btn--sm" onClick={deleteLesson} disabled={busy}>
                  Delete lesson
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
