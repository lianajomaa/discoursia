/**
 * Loads one course with everything inside it, for the admin course,
 * lesson and assessment editors. Admins can read drafts and protected
 * tables (row level security).
 *
 * Also small helpers for the Arabic content fields (database update 005).
 */

import { supabase } from './supabase'
import { coursePrefix, must, slugify } from './admin'

export async function loadCourseTree(courseId) {
  const [course, modules, lessons, quizzes, resources] = await Promise.all([
    supabase.from('courses').select('*').eq('id', courseId).maybeSingle(),
    supabase.from('modules').select('*').eq('course_id', courseId).order('position').order('created_at'),
    supabase.from('lessons').select('*').eq('course_id', courseId).order('position').order('created_at'),
    supabase.from('quizzes').select('*').eq('course_id', courseId),
    supabase.from('resources').select('*').eq('course_id', courseId).order('position'),
  ])
  const lessonRows = must(lessons)
  const exercises = lessonRows.length
    ? must(
        await supabase
          .from('exercises')
          .select('*')
          .in('lesson_id', lessonRows.map((l) => l.id))
      )
    : []
  return {
    course: must(course),
    modules: must(modules),
    lessons: lessonRows,
    quizzes: must(quizzes),
    resources: must(resources),
    exercises,
  }
}

/** Every key already used in the course, to make new ones from. */
export function treeKeys(tree) {
  return [
    ...tree.modules.map((m) => m.key),
    ...tree.lessons.map((l) => l.key),
    ...tree.quizzes.map((q) => q.key),
    ...tree.resources.map((r) => r.key),
    ...tree.exercises.map((e) => e.key),
  ]
}

export function treePrefix(tree) {
  return coursePrefix(tree.course.slug, treeKeys(tree))
}

/* ---------------- Arabic content fields ---------------- */

/**
 * True when the table behind this row has the Arabic column, i.e. update
 * 005 has been run (rows are loaded with select('*')). With no row to look
 * at, the fallback is used (for example the course row's answer).
 */
export function hasAr(row, column = 'title_ar', fallback = false) {
  if (!row) return fallback
  return Object.prototype.hasOwnProperty.call(row, column)
}

/** True when the English has text and the Arabic has none. */
export function arabicMissing(en, ar) {
  const filled = (v) => (Array.isArray(v) ? v.some((x) => String(x ?? '').trim()) : String(v ?? '').trim() !== '')
  return filled(en) && !filled(ar)
}

/* ---------------- Web addresses and lesson content ---------------- */

/**
 * A web address made from the title, never asked for: "Prompt Basics" ->
 * "prompt-basics", or "prompt-basics-2" when that one is taken. Titles with
 * no Latin letters (an Arabic title) become "course", "course-2" ...
 */
export function uniqueSlug(title, taken = []) {
  const base = (slugify(title) || 'course').slice(0, 72).replace(/-+$/, '') || 'course'
  const used = new Set(taken)
  if (!used.has(base)) return base
  let n = 2
  while (used.has(`${base}-${n}`)) n += 1
  return `${base}-${n}`
}

/**
 * For the course editor: the course tree plus, per lesson, whether it has a
 * video or an introduction, and how many questions each quiz has.
 */
export async function loadCourseOverview(courseId) {
  const tree = await loadCourseTree(courseId)
  const lessonIds = tree.lessons.map((l) => l.id)
  const quizIds = tree.quizzes.map((q) => q.id)
  const [content, questions] = await Promise.all([
    lessonIds.length
      ? supabase.from('lesson_content').select('lesson_id, video_url, intro').in('lesson_id', lessonIds)
      : { data: [] },
    quizIds.length ? supabase.from('quiz_questions').select('quiz_id').in('quiz_id', quizIds) : { data: [] },
  ])
  const hasContent = new Set(
    must(content)
      .filter((c) => String(c.video_url || '').trim() || String(c.intro || '').trim())
      .map((c) => c.lesson_id)
  )
  const questionCount = {}
  for (const q of must(questions)) questionCount[q.quiz_id] = (questionCount[q.quiz_id] || 0) + 1
  return { ...tree, hasContent, questionCount }
}

/** Lessons in the order students meet them (module order, then lesson order). */
export function orderedLessons(tree) {
  const modules = [...tree.modules].sort((a, b) => a.position - b.position)
  return modules.flatMap((m) =>
    tree.lessons.filter((l) => l.module_id === m.id).sort((a, b) => a.position - b.position)
  )
}

/**
 * "This course is ready when..." Each item: { id, done, missing: [lessons], anchor
 * (the lesson section the missing lessons link to),
 * tip: true for advice that does not block }. Needs loadCourseOverview data.
 */
export function courseChecklist(tree) {
  const { course } = tree
  const lessons = orderedLessons(tree)
  const final = tree.quizzes.find((q) => q.kind === 'final_assessment')
  const noContent = lessons.filter((l) => !tree.hasContent?.has(l.id))
  const hidden = lessons.filter((l) => l.status !== 'published')
  const items = [
    { id: 'details', done: Boolean(String(course.title || '').trim() && String(course.description || '').trim()) },
    { id: 'lessons', done: lessons.length > 0 },
    { id: 'content', done: lessons.length > 0 && noContent.length === 0, missing: noContent },
    { id: 'visible', done: lessons.length > 0 && hidden.length === 0, missing: hidden },
    { id: 'final', done: Boolean(final && (tree.questionCount?.[final.id] || 0) > 0), final },
  ]
  // advice that does not block: only shown when the course has such parts
  const parts = lessons.map((l) => ({ lesson: l, ...lessonParts(tree, l) }))
  const withQuiz = parts.filter((p) => p.quiz)
  const withExercise = parts.filter((p) => p.exercise)
  const withFiles = parts.filter((p) => p.files.count > 0)
  if (withQuiz.length) {
    const missing = withQuiz.filter((p) => p.quiz.count === 0).map((p) => p.lesson)
    items.push({ id: 'kcQuestions', tip: true, done: missing.length === 0, missing, anchor: 'knowledge-check' })
  }
  if (withExercise.length) {
    const missing = withExercise.filter((p) => !p.exercise.written).map((p) => p.lesson)
    items.push({ id: 'exercises', tip: true, done: missing.length === 0, missing, anchor: 'exercise' })
  }
  if (withFiles.length) {
    const missing = withFiles.filter((p) => p.files.waiting > 0).map((p) => p.lesson)
    items.push({ id: 'files', tip: true, done: missing.length === 0, missing, anchor: 'files' })
  }
  if (hasAr(course)) items.push({ id: 'arabic', tip: true, done: Boolean(String(course.title_ar || '').trim()) })
  return items
}

/**
 * What one lesson has besides its video and text, for the status tags in
 * the course outline: knowledge check (null = none; count = questions),
 * exercise (null = none; written = the task is filled in) and files
 * (count, and how many are listed but have no file uploaded yet).
 * Needs loadCourseOverview data for the question counts.
 */
export function lessonParts(tree, lesson) {
  const quiz = tree.quizzes.find((q) => q.kind === 'knowledge_check' && q.lesson_id === lesson.id)
  const exercise = tree.exercises.find((e) => e.lesson_id === lesson.id)
  const files = tree.resources.filter((r) => r.lesson_id === lesson.id)
  return {
    quiz: quiz ? { count: tree.questionCount?.[quiz.id] || 0 } : null,
    exercise: exercise ? { written: Boolean(String(exercise.task || '').trim()) } : null,
    files: { count: files.length, waiting: files.filter((r) => !String(r.file_path || '').trim()).length },
  }
}

/** True when every item that blocks is done. */
export const checklistComplete = (items) => items.every((i) => i.tip || i.done)
