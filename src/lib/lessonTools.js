/**
 * LESSON TOOLS — notes, lesson views and knowledge-check rounds.
 * The database decides who may do what (update 003): a note is readable
 * only by the student who wrote it, views are written only through
 * record_lesson_view(), and first choices only by check_knowledge_answer().
 */

import { useCallback, useEffect, useRef, useState } from 'react'
import { supabase } from './supabase'
import { getLessons } from './courseHelpers'
import { currentLang, formatDate, translate } from '../i18n/core'

/** Counts a lesson open (at most once per 10 minutes, decided by the database). */
export async function recordLessonView(lessonDbId) {
  if (!supabase || !lessonDbId) return
  // A failed count must never get in the way of the lesson.
  await supabase.rpc('record_lesson_view', { p_lesson_id: lessonDbId }).then(
    () => {},
    () => {}
  )
}

/** The first choices already given in the round being taken now: question id -> chosen index. */
export async function loadRoundAnswers(quizDbId) {
  const { data, error } = await supabase
    .from('knowledge_answers')
    .select('question_id, chosen_index, is_correct')
    .eq('quiz_id', quizDbId)
  if (error) throw error
  return new Map((data || []).map((row) => [row.question_id, row]))
}

const SAVE_DELAY = 900

/**
 * The student's note for one lesson, saved automatically a moment after
 * typing stops. status: 'loading' | 'idle' | 'saving' | 'saved' | 'error'.
 */
export function useLessonNote(userId, lessonDbId) {
  const key = userId && lessonDbId ? `${userId}:${lessonDbId}` : null
  const [state, setState] = useState({ key: null, body: '', status: 'loading' })
  const exists = useRef(false)
  const pending = useRef(null) // { key, body } waiting to be saved
  const timer = useRef(null)

  // load
  useEffect(() => {
    if (!key) return undefined
    let active = true
    supabase
      .from('lesson_notes')
      .select('body')
      .eq('user_id', userId)
      .eq('lesson_id', lessonDbId)
      .maybeSingle()
      .then(({ data, error }) => {
        if (!active) return
        exists.current = Boolean(data)
        setState({ key, body: data?.body || '', status: error ? 'error' : 'idle' })
      })
    return () => {
      active = false
    }
  }, [key, userId, lessonDbId])

  const write = useCallback(
    async (body) => {
      const query = exists.current
        ? supabase.from('lesson_notes').update({ body }).eq('user_id', userId).eq('lesson_id', lessonDbId)
        : supabase.from('lesson_notes').insert({ user_id: userId, lesson_id: lessonDbId, body })
      let { error } = await query
      if (error?.code === '23505') {
        // saved from another tab a moment ago: update that one instead
        ;({ error } = await supabase.from('lesson_notes').update({ body }).eq('user_id', userId).eq('lesson_id', lessonDbId))
      }
      if (!error) exists.current = true
      return error
    },
    [userId, lessonDbId]
  )

  const flush = useCallback(async () => {
    window.clearTimeout(timer.current)
    const job = pending.current
    if (!job || job.key !== key) return
    pending.current = null
    setState((s) => (s.key === job.key ? { ...s, status: 'saving' } : s))
    const error = await write(job.body)
    setState((s) => (s.key === job.key && !pending.current ? { ...s, status: error ? 'error' : 'saved' } : s))
  }, [key, write])

  const change = useCallback(
    (body) => {
      pending.current = { key, body }
      setState((s) => ({ ...s, body, status: 'idle' }))
      window.clearTimeout(timer.current)
      timer.current = window.setTimeout(flush, SAVE_DELAY)
    },
    [key, flush]
  )

  // leaving the lesson (or the page) saves what is waiting
  useEffect(() => {
    const save = () => {
      if (pending.current) flush()
    }
    window.addEventListener('beforeunload', save)
    return () => {
      window.removeEventListener('beforeunload', save)
      save()
    }
  }, [flush])

  if (!key || state.key !== key) return { body: '', status: 'loading', change, retry: flush }
  return {
    body: state.body,
    status: state.status,
    change,
    retry: () => {
      pending.current = { key, body: state.body }
      flush()
    },
  }
}

/**
 * Downloads every note the student wrote in a course as a text file.
 * Returns the number of notes included (0 = nothing downloaded).
 */
export async function downloadCourseNotes(course, userId) {
  const lessons = getLessons(course)
  const ids = lessons.map((l) => l.dbId)
  const { data, error } = await supabase
    .from('lesson_notes')
    .select('lesson_id, body, updated_at')
    .eq('user_id', userId)
    .in('lesson_id', ids)
  if (error) throw error
  const byLesson = new Map((data || []).filter((n) => n.body.trim()).map((n) => [n.lesson_id, n]))
  if (byLesson.size === 0) return 0

  // headings and the date follow the language on screen
  const lang = currentLang()
  const lines = [
    translate(lang, 'learn.file.title', { course: course.title }),
    translate(lang, 'learn.file.downloaded', { date: formatDate(new Date(), 'long', lang) }),
    '',
  ]
  lessons.forEach((lesson, index) => {
    const note = byLesson.get(lesson.dbId)
    if (!note) return
    const moduleNumber = course.modules.findIndex((m) => m.id === lesson.moduleId) + 1
    lines.push(
      '',
      translate(lang, 'learn.file.lesson', { module: moduleNumber, lesson: index + 1, title: lesson.title }),
      '-'.repeat(60),
      note.body.trim(),
      ''
    )
  })

  const blob = new Blob([lines.join('\r\n')], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `${course.slug}-notes.txt`
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  return byLesson.size
}
