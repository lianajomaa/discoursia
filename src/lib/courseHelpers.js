/**
 * COURSE HELPERS
 * ---------------------------------------------------------------------------
 * Pure functions that walk a course object, so no page has to. They work on
 * the course shape built by CatalogContext from the database (the same shape
 * src/data/courses.js has always had).
 *
 * In the catalogue, `id` on a module, lesson, quiz, exercise or resource is
 * its KEY ("pe-l1"), which keeps URLs stable. The database row id is `dbId`.
 * ---------------------------------------------------------------------------
 */

import { formatMoney } from '../i18n/core'

/** Every lesson in a course, flattened in order, each tagged with its module. */
export function getLessons(course) {
  if (!course) return []
  return course.modules.flatMap((module) =>
    module.lessons.map((lesson) => ({
      ...lesson,
      moduleId: module.id,
      moduleTitle: module.title,
    }))
  )
}

export function getLesson(course, lessonId) {
  return getLessons(course).find((l) => l.id === lessonId) || null
}

/** The lesson before and after a given lesson, for prev/next navigation. */
export function getLessonNeighbours(course, lessonId) {
  const lessons = getLessons(course)
  const index = lessons.findIndex((l) => l.id === lessonId)
  if (index === -1) return { previous: null, next: null, index: -1, total: lessons.length }
  return {
    previous: index > 0 ? lessons[index - 1] : null,
    next: index < lessons.length - 1 ? lessons[index + 1] : null,
    index,
    total: lessons.length,
  }
}

/** How many questions a quiz has, whether or not the questions are loaded. */
export function questionCount(quiz) {
  if (!quiz) return 0
  return quiz.questionCount ?? quiz.questions?.length ?? 0
}

/** Course statistics, derived rather than hardcoded, so they stay accurate. */
export function getCourseStats(course) {
  if (!course) return { lessons: 0, quizzes: 0, exercises: 0, modules: 0 }
  const lessons = getLessons(course)
  return {
    modules: course.modules.length,
    lessons: lessons.length,
    // knowledge checks + the final assessment
    quizzes: lessons.filter((l) => l.quiz).length + (course.finalAssessment ? 1 : 0),
    exercises: lessons.filter((l) => l.exercise).length,
  }
}

/**
 * Everything a learner must complete, used for the progress percentage.
 * The final assessment counts only once it has questions, the same rule the
 * database uses before it issues a certificate.
 */
export function getCompletableItems(course) {
  if (!course) return []
  const items = getLessons(course).map((l) => ({ type: 'lesson', id: l.id }))
  if (course.finalAssessment && questionCount(course.finalAssessment) > 0) {
    items.push({ type: 'assessment', id: course.finalAssessment.id })
  }
  return items
}

/** The first preview lesson of a course, if any (free to open when signed in). */
export function getPreviewLesson(course) {
  return getLessons(course).find((l) => l.isPreview) || null
}

/** "3.000 KWD": KWD has three decimals; Kuwaiti customers notice "3.00". */
/** "5.000 KWD", or "5.000 د.ك" in Arabic. */
export function kwd(amount) {
  return formatMoney(amount)
}

/**
 * Turns an ordinary YouTube or Vimeo link (the one copied from the address
 * bar or the Share button) into the link that plays inside the page.
 * Anything else (an embed link already, or a video file) is left alone.
 */
export function videoEmbedUrl(url) {
  const value = String(url || '').trim()
  let m = value.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/i)
  if (m) return `https://www.youtube-nocookie.com/embed/${m[1]}`
  m = value.match(/vimeo\.com\/(?:video\/)?(\d+)(?:\/([\da-f]+))?/i)
  if (m && !/player\.vimeo\.com/i.test(value)) {
    return `https://player.vimeo.com/video/${m[1]}${m[2] ? `?h=${m[2]}` : ''}`
  }
  return value
}
