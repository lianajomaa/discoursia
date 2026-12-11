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

/** Lesson video, intro, objectives and takeaways. */
export function useLessonContent(lessonDbId) {
  return useLoader(lessonDbId, async () => {
    const { data, error } = await supabase
      .from('lesson_content')
      .select('video_url, intro, objectives, takeaways')
      .eq('lesson_id', lessonDbId)
      .maybeSingle()
    if (error) throw error
    if (!data) return { status: 'locked', data: null }
    return {
      status: 'ready',
      data: {
        videoUrl: data.video_url || '',
        intro: data.intro || '',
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
  return useLoader(quizDbId ? `${quizDbId}:${expected}` : null, async () => {
    const { data, error } = await supabase
      .from('quiz_questions')
      .select('id, position, prompt, options')
      .eq('quiz_id', quizDbId)
      .order('position')
      .order('id')
    if (error) throw error
    if (expected > 0 && data.length === 0) return { status: 'locked', data: [] }
    return { status: 'ready', data: data.map((q) => ({ id: q.id, prompt: q.prompt, options: q.options })) }
  })
}

/** Exercise scenario and task. */
export function useExercise(exerciseDbId) {
  return useLoader(exerciseDbId, async () => {
    const { data, error } = await supabase
      .from('exercises')
      .select('title, scenario, task')
      .eq('id', exerciseDbId)
      .maybeSingle()
    if (error) throw error
    if (!data) return { status: 'locked', data: null }
    return { status: 'ready', data }
  })
}

/**
 * Model answer. The database only shows it after the learner has submitted
 * their own response, so `submittedAt` is part of the key: it loads again
 * the moment they submit.
 */
export function useExerciseSolution(exerciseDbId, submittedAt) {
  return useLoader(exerciseDbId && submittedAt ? `${exerciseDbId}:${submittedAt}` : null, async () => {
    const { data, error } = await supabase
      .from('exercise_solutions')
      .select('model_answer, key_considerations')
      .eq('exercise_id', exerciseDbId)
      .maybeSingle()
    if (error) throw error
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
  const { data, error } = await supabase.storage.from('course-files').createSignedUrl(path, 60)
  if (error) throw error
  return data.signedUrl
}
