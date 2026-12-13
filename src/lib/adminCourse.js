/**
 * Loads one course with everything inside it, for the admin course,
 * lesson and assessment editors. Admins can read drafts and protected
 * tables (row level security).
 *
 * Also small helpers for the Arabic content fields (database update 005).
 */

import { supabase } from './supabase'
import { coursePrefix, must } from './admin'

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
