/**
 * Loads one course with everything inside it, for the admin course,
 * lesson and assessment editors. Admins can read drafts and protected
 * tables (row level security).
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
          .select('id, lesson_id, key, title')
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
