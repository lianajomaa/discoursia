/**
 * PROTECTED LEARNING MATERIAL
 * ---------------------------------------------------------------------------
 * Loads what is inside a lesson. The database decides who may see it (row
 * level security): when it returns nothing for a lesson that exists, the
 * learner does not have access, and the page shows the "paid plan" screen.
 *
 * Every hook returns { status, data, error, reload } where status is
 * 'loading' | 'ready' | 'locked' | 'error'.
 * ---------------------------------------------------------------------------
 */

import { useCallback, useEffect, useState } from 'react'
import { supabase } from './supabase'
import { useT } from '../i18n/index.jsx'
import { localize } from '../i18n/core'

// Rows are selected with '*' so the Arabic columns (…_ar) come along once
// database update 005 has run; until then they are simply missing.
// Each hook returns the text in the chosen language (English when the
// Arabic is empty).

/**
 * Runs `load` whenever `key` changes. The result is stored with the key it
 * belongs to, so an answer for a previous lesson is never shown for this one.
 */
function useLoader(key, load) {
  const [result, setResult] = useState({ key: null, status: 'loading', data: null, error: null })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (!key) return undefined
    let active = true
    load()
      .then((outcome) => active && setResult({ key, error: null, ...outcome }))
      .catch((error) => active && setResult({ key, status: 'error', data: null, error }))
    return () => {
      active = false
    }
    // `load` is rebuilt every render; the key says when to load again.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, attempt])

  const reload = useCallback(() => setAttempt((n) => n + 1), [])
  if (!key) return { status: 'ready', data: null, error: null, reload }
  if (result.key !== key) return { status: 'loading', data: null, error: null, reload }
  return { ...result, reload }
}

/**
 * Errors in plain words. Pages never show error.message to a student: they
 * pick a dictionary key here, so the wording says what to do next.
 */
export function isNetworkError(error) {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return true
  return /failed to fetch|networkerror|network request|load failed|offline/i.test(String(error?.message || error || ''))
}

/** 'learn.err.network' when the connection failed, otherwise `fallback`. */
export function errorKey(error, fallback = 'learn.err.load') {
  return isNetworkError(error) ? 'learn.err.network' : fallback
}

/** Lesson video, intro, objectives, the written lesson (body) and takeaways. */
export function useLessonContent(lessonDbId) {
  const { lang } = useT()
  return useLoader(lessonDbId ? `${lessonDbId}:${lang}` : null, async () => {
    const { data: raw, error } = await supabase
      .from('lesson_content')
      .select('*')
      .eq('lesson_id', lessonDbId)
      .maybeSingle()
    if (error) throw error
    if (!raw) return { status: 'locked', data: null }
    const data = localize(raw, lang)
    return {
      status: 'ready',
      data: {
        videoUrl: data.video_url || '',
        intro: data.intro || '',
        // the written lesson (update 008); missing before it has run
        body: data.body || '',
        objectives: data.objectives || [],
        takeaways: data.takeaways || [],
      },
    }
  })
}

/**
 * Questions and options only. Correct answers never leave the database;
 * submit_quiz marks the answers and returns the result.
 * `expected` is the question count from the catalogue: if the quiz has
 * questions but none come back, the learner does not have access.
 */
export function useQuizQuestions(quizDbId, expected) {
  const { lang } = useT()
  return useLoader(quizDbId ? `${quizDbId}:${expected}:${lang}` : null, async () => {
    const { data, error } = await supabase
      .from('quiz_questions')
      .select('*')
      .eq('quiz_id', quizDbId)
      .order('position')
      .order('id')
    if (error) throw error
    if (expected > 0 && data.length === 0) return { status: 'locked', data: [] }
    return {
      status: 'ready',
      data: data.map((q) => {
        const ar = lang === 'ar'
        // Arabic options are used only when there is one for every option,
        // so the answer positions never shift
        const options = ar && Array.isArray(q.options_ar) && q.options_ar.length === q.options.length && q.options_ar.every(Boolean) ? q.options_ar : q.options
        return { id: q.id, prompt: (ar && q.prompt_ar) || q.prompt, options }
      }),
    }
  })
}

/** Exercise scenario and task. */
export function useExercise(exerciseDbId) {
  const { lang } = useT()
  return useLoader(exerciseDbId ? `${exerciseDbId}:${lang}` : null, async () => {
    const { data, error } = await supabase
      .from('exercises')
      .select('*')
      .eq('id', exerciseDbId)
      .maybeSingle()
    if (error) throw error
    if (!data) return { status: 'locked', data: null }
    const row = localize(data, lang)
    return { status: 'ready', data: { title: row.title, scenario: row.scenario, task: row.task } }
  })
}

/**
 * Model answer. The database only shows it after the learner has submitted
 * their own response, so `submittedAt` is part of the key: it loads again
 * the moment they submit.
 */
export function useExerciseSolution(exerciseDbId, submittedAt) {
  const { lang } = useT()
  return useLoader(exerciseDbId && submittedAt ? `${exerciseDbId}:${submittedAt}:${lang}` : null, async () => {
    const { data: raw, error } = await supabase
      .from('exercise_solutions')
      .select('*')
      .eq('exercise_id', exerciseDbId)
      .maybeSingle()
    if (error) throw error
    const data = localize(raw, lang)
    return {
      status: 'ready',
      data: {
        modelAnswer: data?.model_answer || '',
        keyConsiderations: data?.key_considerations || [],
      },
    }
  })
}

/**
 * A short-lived download link for a file in the private "course-files"
 * bucket. Fails if the learner has no access to that resource.
 */
export async function resourceDownloadUrl(path) {
  if (!supabase) throw new Error('offline')
  const { data, error } = await supabase.storage.from('course-files').createSignedUrl(path, 60)
  if (error) throw error
  return data.signedUrl
}
