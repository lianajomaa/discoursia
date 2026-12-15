/**
 * LEARNER PROGRESS
 * ---------------------------------------------------------------------------
 * Enrolments, completed lessons, quiz results, exercise responses, the resume
 * point, certificates and the learner's plan, stored in Supabase.
 *
 * Pages use it through useProgress(), with the same functions as the old
 * localStorage version, so they barely changed. What is different:
 *   - quizzes are marked by the database: submitQuiz() replaces
 *     saveQuizScore() / saveAssessment();
 *   - issueCertificate() asks the database, which checks every rule;
 *   - the plan (`subscription`), access (`hasAccess`) and unlockCourse().
 *
 * The database is the authority. Changes show at once on screen and are
 * undone, with a message, if the database refuses them.
 *
 * Signed out (a visitor in a free preview lesson, part 8): the same API
 * reads and writes the browser instead (src/lib/visitor.js), and the first
 * signed-in load moves that work into the account.
 * ---------------------------------------------------------------------------
 */

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from './AuthContext'
import { useCatalog } from './CatalogContext'
import { currentLang, translate } from '../i18n/core'
import { getCompletableItems, getLesson, getLessons } from '../lib/courseHelpers'
import {
  checkVisitorAnswer, hasVisitorWork, importVisitorWork, onVisitorChange, readVisitor, readWelcome,
  updateVisitor, visitorProgressData,
} from '../lib/visitor'

const ProgressContext = createContext(null)

const EMPTY = {
  enrollments: new Map(), // course id   -> { enrolledAt, lastLessonId, lastStep, fullAccess, completedAt, updatedAt }
  lessons: new Map(), //     lesson id   -> completedAt
  attempts: new Map(), //    quiz id     -> best { score, total, percentage, passed, answeredAt }
  submissions: new Map(), // exercise id -> { response, submittedAt }
  certificates: new Map(), // course id  -> certificate row
  subscription: null, //     the active plan, or null
}

/** Best attempt wins: a pass beats a fail, then the higher score. */
function better(a, b) {
  if (!a) return b
  if (!b) return a
  if (a.passed !== b.passed) return a.passed ? a : b
  return b.percentage >= a.percentage ? b : a
}

function toAttempt(row) {
  return {
    score: row.score,
    total: row.total,
    percentage: row.percentage,
    passed: row.passed,
    answeredAt: row.created_at,
  }
}

function isCurrent(subscription) {
  if (!subscription) return false
  const now = Date.now()
  return (
    new Date(subscription.startsAt).getTime() <= now &&
    (!subscription.endsAt || new Date(subscription.endsAt).getTime() > now)
  )
}

// enrollments.last_step arrives with update 010; until it is run the step
// is simply not kept (the lesson is, as before).
const ENROLLMENT_COLUMNS = 'course_id, enrolled_at, last_lesson_id, full_access, completed_at, updated_at'
const isMissingStep = (error) => /last_step/i.test(String(error?.message || ''))

async function loadEnrollments(userId) {
  const withStep = await supabase
    .from('enrollments')
    .select(`${ENROLLMENT_COLUMNS}, last_step`)
    .eq('user_id', userId)
  if (!withStep.error || !isMissingStep(withStep.error)) return { ...withStep, stepColumn: !withStep.error }
  const plain = await supabase.from('enrollments').select(ENROLLMENT_COLUMNS).eq('user_id', userId)
  return { ...plain, stepColumn: false }
}

async function loadProgress(userId) {
  // Always ask for this user's rows: an admin is allowed to read everyone's,
  // and their own portal must not fill up with other students' progress.
  const results = await Promise.all([
    loadEnrollments(userId),
    supabase.from('lesson_progress').select('lesson_id, completed_at').eq('user_id', userId),
    supabase
      .from('quiz_attempts')
      .select('quiz_id, score, total, percentage, passed, created_at')
      .eq('user_id', userId),
    supabase
      .from('exercise_submissions')
      .select('exercise_id, response, submitted_at')
      .eq('user_id', userId),
    supabase.from('certificates').select('*').eq('user_id', userId),
    supabase
      .from('subscriptions')
      .select('id, plan_id, status, starts_at, ends_at, plans(name, course_limit, includes_certificate)')
      .eq('user_id', userId)
      .eq('status', 'active')
      .order('starts_at', { ascending: false })
      .limit(1),
  ])
  const failed = results.find((r) => r.error)
  if (failed) throw failed.error
  const [enr, prog, att, subm, cert, subs] = results.map((r) => r.data)

  const attempts = new Map()
  for (const row of att) attempts.set(row.quiz_id, better(attempts.get(row.quiz_id), toAttempt(row)))

  const s = subs[0]
  return {
    stepColumn: results[0].stepColumn,
    enrollments: new Map(
      enr.map((e) => [
        e.course_id,
        {
          enrolledAt: e.enrolled_at,
          lastLessonId: e.last_lesson_id,
          lastStep: e.last_step || null,
          fullAccess: e.full_access,
          completedAt: e.completed_at,
          updatedAt: e.updated_at || e.enrolled_at,
        },
      ])
    ),
    lessons: new Map(prog.map((p) => [p.lesson_id, p.completed_at])),
    attempts,
    submissions: new Map(
      subm.map((x) => [x.exercise_id, { response: x.response, submittedAt: x.submitted_at }])
    ),
    certificates: new Map(cert.map((c) => [c.course_id, c])),
    subscription: s
      ? {
          id: s.id,
          planId: s.plan_id,
          planName: s.plans?.name || s.plan_id,
          courseLimit: s.plans ? s.plans.course_limit : null,
          includesCertificate: Boolean(s.plans?.includes_certificate),
          startsAt: s.starts_at,
          endsAt: s.ends_at,
        }
      : null,
  }
}

/**
 * A failed save in plain words for the student (never the raw error):
 * the connection, or "try again".
 */
function describe(error) {
  const text = String(error?.message || '')
  const offline = typeof navigator !== 'undefined' && navigator.onLine === false
  if (offline || /failed to fetch|network|load failed/i.test(text)) {
    return translate(currentLang(), 'app.sync.offline')
  }
  return translate(currentLang(), 'app.sync.failed')
}

export function ProgressProvider({ children }) {
  const { user, profile, refreshProfile, isAdmin } = useAuth()
  const catalog = useCatalog()
  const userId = user?.id ?? null
  const catalogReady = catalog.status === 'ready'

  // Stored with the user it belongs to, so nothing leaks between accounts.
  const [store, setStore] = useState({ userId: null, status: 'idle', data: EMPTY, error: null })
  const [attempt, setAttempt] = useState(0)
  const [syncError, setSyncError] = useState('')
  // a visitor's work in this browser (signed out)
  const [visitorStore, setVisitorStore] = useState(readVisitor)
  useEffect(() => onVisitorChange(() => setVisitorStore(readVisitor())), [])
  const visitorData = useMemo(() => visitorProgressData(visitorStore), [visitorStore])

  useEffect(() => {
    if (!userId || !supabase) return undefined
    let active = true
    loadProgress(userId)
      .then((data) => active && setStore({ userId, status: 'ready', data, error: null }))
      .catch((error) => active && setStore({ userId, status: 'error', data: EMPTY, error }))
    return () => {
      active = false
    }
  }, [userId, attempt])

  const mine = Boolean(userId) && store.userId === userId
  const data = !userId ? visitorData : mine ? store.data : EMPTY
  const status = !userId ? 'signed-out' : mine ? store.status : 'loading'

  /** Change the stored data (only if it still belongs to this user). */
  const update = useCallback(
    (change) =>
      setStore((s) => (s.userId === userId ? { ...s, data: { ...s.data, ...change(s.data) } } : s)),
    [userId]
  )

  const fail = useCallback((error) => setSyncError(describe(error)), [])
  const reload = useCallback(() => setAttempt((n) => n + 1), [])

  /* ---------------- a visitor's work moves into the account ---------------- */

  // The first signed-in load after sign-up (or any sign-in in a browser
  // that has visitor work) moves it into the account, once.
  const importing = useRef(false)
  const catalogCourses = catalog.courses
  useEffect(() => {
    if (!userId || !catalogReady || !profile || importing.current || !supabase) return
    if (!hasVisitorWork() && !readWelcome()) return
    importing.current = true
    importVisitorWork({ userId, profile, courses: catalogCourses })
      .then((moved) => {
        if (moved) {
          reload()
          refreshProfile()
        }
      })
      .catch(() => {})
      .finally(() => {
        importing.current = false
      })
  }, [userId, catalogReady, profile, catalogCourses, reload, refreshProfile])

  /* ---------------- looking things up ---------------- */

  const { getCourse, getCourseById } = catalog
  const findLesson = useCallback(
    (slug, key) => {
      const course = getCourse(slug)
      return course ? { course, lesson: getLesson(course, key) } : { course: null, lesson: null }
    },
    [getCourse]
  )
  const findQuiz = useCallback(
    (slug, key) => {
      const course = getCourse(slug)
      if (!course) return null
      if (course.finalAssessment?.id === key) return course.finalAssessment
      return getLessons(course).find((l) => l.quiz?.id === key)?.quiz || null
    },
    [getCourse]
  )
  const findExercise = useCallback(
    (slug, key) => {
      const course = getCourse(slug)
      return course ? getLessons(course).find((l) => l.exercise?.id === key)?.exercise || null : null
    },
    [getCourse]
  )

  /* ---------------- learner ---------------- */

  const learner = useMemo(() => ({ name: profile?.full_name || '' }), [profile])

  const setLearnerName = useCallback(
    async (name) => {
      if (!userId) return { error: new Error('not_signed_in') }
      const { error } = await supabase.from('profiles').update({ full_name: name.trim() }).eq('id', userId)
      if (!error) await refreshProfile()
      return { error }
    },
    [userId, refreshProfile]
  )

  /* ---------------- enrolment and resume point ---------------- */

  /**
   * Make sure an enrolment exists, optionally moving the resume point: the
   * lesson and (part 9) the step of it the student is on. A step of
   * undefined keeps the saved step for the same lesson, and clears it when
   * the lesson changes.
   */
  const stepColumn = useRef(true)
  const touchEnrollment = useCallback(
    async (course, lessonDbId, step) => {
      if (!course) return
      if (!userId) {
        // a visitor: only the free lesson's resume point, in the browser
        if (lessonDbId) updateVisitor((s) => ({ ...s, last: { ...s.last, [course.id]: lessonDbId } }))
        return
      }
      const existing = data.enrollments.get(course.id)
      const sameLesson = existing && (!lessonDbId || existing.lastLessonId === lessonDbId)
      if (sameLesson && (step === undefined || existing.lastStep === step)) return
      const nextStep = step !== undefined ? step : sameLesson ? existing?.lastStep || null : null

      const before = data.enrollments
      const now = new Date().toISOString()
      update((d) => {
        const enrollments = new Map(d.enrollments)
        const current = enrollments.get(course.id)
        enrollments.set(course.id, {
          enrolledAt: current?.enrolledAt || now,
          fullAccess: current?.fullAccess || false,
          completedAt: current?.completedAt || null,
          lastLessonId: lessonDbId || current?.lastLessonId || null,
          lastStep: nextStep,
          updatedAt: now,
        })
        return { enrollments }
      })

      const write = (withStep) => {
        const fields = { last_lesson_id: lessonDbId || existing?.lastLessonId || null }
        if (withStep) fields.last_step = nextStep
        return existing
          ? supabase.from('enrollments').update(fields).eq('user_id', userId).eq('course_id', course.id)
          : supabase.from('enrollments').insert({ user_id: userId, course_id: course.id, ...fields })
      }
      const withStep = stepColumn.current && data.stepColumn !== false
      let result = await write(withStep)
      if (result.error && withStep && isMissingStep(result.error)) {
        // update 010 not run yet: keep the lesson, leave the step out
        stepColumn.current = false
        result = await write(false)
      }

      // 23505 = already enrolled (another tab got there first): fine.
      if (result.error && result.error.code !== '23505') {
        update(() => ({ enrollments: before }))
        fail(result.error)
      }
    },
    [userId, data.enrollments, data.stepColumn, update, fail]
  )

  const enroll = useCallback((slug) => touchEnrollment(getCourse(slug)), [touchEnrollment, getCourse])

  const isEnrolled = useCallback(
    (slug) => {
      const course = getCourse(slug)
      return Boolean(course && data.enrollments.has(course.id))
    },
    [getCourse, data.enrollments]
  )

  /** The student opened a lesson (on a step: watch, practice, check or apply). */
  const visitLesson = useCallback(
    (slug, key, step) => {
      const { course, lesson } = findLesson(slug, key)
      if (lesson) touchEnrollment(course, lesson.dbId, step)
    },
    [findLesson, touchEnrollment]
  )

  /* ---------------- lessons ---------------- */

  const completeLesson = useCallback(
    async (slug, key) => {
      const { course, lesson } = findLesson(slug, key)
      if (!lesson || data.lessons.has(lesson.dbId)) return
      if (!userId) {
        if (lesson.isPreview) {
          updateVisitor((s) => ({
            ...s,
            lessons: { ...s.lessons, [lesson.dbId]: new Date().toISOString() },
            last: { ...s.last, [course.id]: lesson.dbId },
          }))
        }
        return
      }
      update((d) => ({ lessons: new Map(d.lessons).set(lesson.dbId, new Date().toISOString()) }))
      touchEnrollment(course, lesson.dbId)
      const { error } = await supabase
        .from('lesson_progress')
        .insert({ user_id: userId, lesson_id: lesson.dbId })
      if (error && error.code !== '23505') {
        update((d) => {
          const lessons = new Map(d.lessons)
          lessons.delete(lesson.dbId)
          return { lessons }
        })
        fail(error)
      }
    },
    [userId, findLesson, data.lessons, update, touchEnrollment, fail]
  )

  const uncompleteLesson = useCallback(
    async (slug, key) => {
      const { lesson } = findLesson(slug, key)
      if (!lesson || !data.lessons.has(lesson.dbId)) return
      if (!userId) {
        updateVisitor((s) => {
          const lessons = { ...s.lessons }
          delete lessons[lesson.dbId]
          return { ...s, lessons }
        })
        return
      }
      const when = data.lessons.get(lesson.dbId)
      update((d) => {
        const lessons = new Map(d.lessons)
        lessons.delete(lesson.dbId)
        return { lessons }
      })
      const { error } = await supabase
        .from('lesson_progress')
        .delete()
        .eq('user_id', userId)
        .eq('lesson_id', lesson.dbId)
      if (error) {
        update((d) => ({ lessons: new Map(d.lessons).set(lesson.dbId, when) }))
        fail(error)
      }
    },
    [userId, findLesson, data.lessons, update, fail]
  )

  const isLessonComplete = useCallback(
    (slug, key) => {
      const { lesson } = findLesson(slug, key)
      return Boolean(lesson && data.lessons.has(lesson.dbId))
    },
    [findLesson, data.lessons]
  )

  /* ---------------- quizzes and the final assessment ---------------- */

  /**
   * Sends the chosen options (one number per question, in order) to the
   * database, which marks them. Returns { data, error }; data has score,
   * total, percentage, passed and per-question results.
   */
  const submitQuiz = useCallback(
    async (slug, quizKey, answers) => {
      const quiz = findQuiz(slug, quizKey)
      if (!quiz) return { data: null, error: new Error('quiz_not_found') }
      if (!userId) return { data: null, error: new Error('sign_in_required') }
      const { data: result, error } = await supabase.rpc('submit_quiz', {
        p_quiz_id: quiz.dbId,
        p_answers: answers,
      })
      if (error) return { data: null, error }
      if (currentLang() === 'ar' && Array.isArray(result?.results)) {
        result.results = result.results.map((x) => (x.explanation_ar ? { ...x, explanation: x.explanation_ar } : x))
      }
      update((d) => ({
        attempts: new Map(d.attempts).set(
          quiz.dbId,
          better(d.attempts.get(quiz.dbId), {
            score: result.score,
            total: result.total,
            percentage: result.percentage,
            passed: result.passed,
            answeredAt: new Date().toISOString(),
          })
        ),
      }))
      return { data: result, error: null }
    },
    [findQuiz, update, userId]
  )

  /**
   * One knowledge-check answer at a time (check_knowledge_answer). Returns
   * { data, error }; data has is_correct, explanation, first_try,
   * counted_correct, and result (score etc.) once the last question of the
   * round is answered. The first choice per question is what counts.
   */
  const checkKnowledgeAnswer = useCallback(
    async (slug, quizKey, questionId, chosenIndex) => {
      const quiz = findQuiz(slug, quizKey)
      if (!quiz) return { data: null, error: new Error('quiz_not_found') }
      // a visitor in the free lesson: marked by check_preview_answer, kept in the browser
      const { data: answer, error } = userId
        ? await supabase.rpc('check_knowledge_answer', {
            p_question_id: questionId,
            p_chosen_index: chosenIndex,
          })
        : await checkVisitorAnswer(quiz, questionId, chosenIndex)
      if (error) return { data: null, error }
      // the Arabic explanation, when Arabic is on and one has been written
      if (answer && currentLang() === 'ar' && answer.explanation_ar) answer.explanation = answer.explanation_ar
      const result = answer?.result
      if (result && userId) {
        update((d) => ({
          attempts: new Map(d.attempts).set(
            quiz.dbId,
            better(d.attempts.get(quiz.dbId), {
              score: result.score,
              total: result.total,
              percentage: result.percentage,
              passed: result.passed,
              answeredAt: new Date().toISOString(),
            })
          ),
        }))
      }
      return { data: answer, error: null }
    },
    [findQuiz, update, userId]
  )

  const getQuizScore = useCallback(
    (slug, quizKey) => {
      const quiz = findQuiz(slug, quizKey)
      return (quiz && data.attempts.get(quiz.dbId)) || null
    },
    [findQuiz, data.attempts]
  )

  const getAssessment = useCallback(
    (slug) => {
      const final = getCourse(slug)?.finalAssessment
      return (final && data.attempts.get(final.dbId)) || null
    },
    [getCourse, data.attempts]
  )

  /* ---------------- exercises ---------------- */

  const saveExercise = useCallback(
    async (slug, exerciseKey, response) => {
      const exercise = findExercise(slug, exerciseKey)
      if (!exercise) return { error: new Error('exercise_not_found') }
      if (!userId) {
        // a visitor: the answer stays in this browser until they sign up
        updateVisitor((s) => ({
          ...s,
          exercises: { ...s.exercises, [exercise.dbId]: { response, submittedAt: new Date().toISOString() } },
        }))
        return { error: null }
      }
      const exists = data.submissions.has(exercise.dbId)
      const { data: row, error } = exists
        ? await supabase
            .from('exercise_submissions')
            .update({ response })
            .eq('user_id', userId)
            .eq('exercise_id', exercise.dbId)
            .select('response, submitted_at')
            .single()
        : await supabase
            .from('exercise_submissions')
            .insert({ user_id: userId, exercise_id: exercise.dbId, response })
            .select('response, submitted_at')
            .single()
      if (error) return { error }
      update((d) => ({
        submissions: new Map(d.submissions).set(exercise.dbId, {
          response: row.response,
          submittedAt: row.submitted_at,
        }),
      }))
      return { error: null }
    },
    [userId, findExercise, data.submissions, update]
  )

  const getExercise = useCallback(
    (slug, exerciseKey) => {
      const exercise = findExercise(slug, exerciseKey)
      return (exercise && data.submissions.get(exercise.dbId)) || null
    },
    [findExercise, data.submissions]
  )

  /* ---------------- progress ---------------- */

  /**
   * Progress for one course (pass the course object from the catalogue).
   * Returns { percent, completed, total, nextLesson, resumeLesson, isComplete }
   */
  const getCourseProgress = useCallback(
    (course) => {
      if (!course) {
        return { percent: 0, completed: 0, total: 0, nextLesson: null, resumeLesson: null, resumeStep: null, lastActiveAt: null, isComplete: false }
      }
      const lessons = getLessons(course)
      const items = getCompletableItems(course)
      const passed = Boolean(course.finalAssessment && data.attempts.get(course.finalAssessment.dbId)?.passed)
      const done = (lessonKey) => {
        const lesson = lessons.find((l) => l.id === lessonKey)
        return Boolean(lesson && data.lessons.has(lesson.dbId))
      }

      const completed = items.filter((item) => (item.type === 'lesson' ? done(item.id) : passed)).length
      const total = items.length
      const percent = total > 0 ? Math.round((completed / total) * 100) : 0
      const nextLesson = lessons.find((l) => !data.lessons.has(l.dbId)) || null
      const enrollment = data.enrollments.get(course.id)
      const lastId = enrollment?.lastLessonId
      const lastLesson = lessons.find((l) => l.dbId === lastId) || null
      const resumeLesson = lastLesson || nextLesson || lessons[0] || null
      // the step of the lesson left (part 9), only for that very lesson
      const resumeStep = lastLesson ? enrollment?.lastStep || null : null
      const lastActiveAt = enrollment?.updatedAt || enrollment?.enrolledAt || null

      return {
        percent, completed, total, nextLesson, resumeLesson, resumeStep, lastActiveAt,
        isComplete: total > 0 && completed === total,
      }
    },
    [data.attempts, data.lessons, data.enrollments]
  )

  /* ---------------- plan and access ---------------- */

  const subscription = isCurrent(data.subscription) ? data.subscription : null

  const unlockedSlugs = useMemo(
    () =>
      [...data.enrollments.entries()]
        .filter(([, e]) => e.fullAccess)
        .map(([courseId]) => getCourseById(courseId)?.slug)
        .filter(Boolean),
    [data.enrollments, getCourseById]
  )

  /** Same rule as has_course_access() in the database, for the interface. */
  const hasAccess = useCallback(
    (slug) => isAdmin || (Boolean(subscription) && unlockedSlugs.includes(slug)),
    [isAdmin, subscription, unlockedSlugs]
  )

  /** Can the current plan open this course? { ok, reason: 'no_plan' | 'limit' } */
  const canUnlock = useCallback(
    (slug) => {
      if (hasAccess(slug)) return { ok: true, reason: null }
      if (!subscription) return { ok: false, reason: 'no_plan' }
      const limit = subscription.courseLimit
      if (limit !== null && unlockedSlugs.length >= limit) return { ok: false, reason: 'limit' }
      return { ok: true, reason: null }
    },
    [hasAccess, subscription, unlockedSlugs]
  )

  const unlockCourse = useCallback(
    async (slug) => {
      const course = getCourse(slug)
      if (!course) return { error: new Error('course_not_found') }
      const { error } = await supabase.rpc('unlock_course', { p_course_id: course.id })
      if (error) return { error }
      update((d) => {
        const enrollments = new Map(d.enrollments)
        const current = enrollments.get(course.id)
        enrollments.set(course.id, {
          enrolledAt: current?.enrolledAt || new Date().toISOString(),
          lastLessonId: current?.lastLessonId || null,
          lastStep: current?.lastStep || null,
          completedAt: current?.completedAt || null,
          updatedAt: new Date().toISOString(),
          fullAccess: true,
        })
        return { enrollments }
      })
      return { error: null }
    },
    [getCourse, update]
  )

  /* ---------------- certificates ---------------- */

  const toCertificate = useCallback(
    (row) => {
      const course = getCourseById(row.course_id)
      return {
        id: row.serial,
        serial: row.serial,
        courseSlug: course?.slug || '',
        courseTitle: row.course_title,
        learnerName: row.learner_name,
        issuedAt: row.issued_at,
        revokedAt: row.revoked_at,
      }
    },
    [getCourseById]
  )

  /**
   * Asks the database for the certificate. It checks every rule (all lessons,
   * final passed, plan includes certificates, a name on the profile) and
   * returns the same certificate on later calls. Returns { data, error }.
   */
  const issueCertificate = useCallback(
    async (course) => {
      if (!course) return { data: null, error: new Error('course_not_found') }
      const { data: row, error } = await supabase.rpc('issue_certificate', { p_course_id: course.id })
      if (error) return { data: null, error }
      update((d) => ({ certificates: new Map(d.certificates).set(row.course_id, row) }))
      return { data: toCertificate(row), error: null }
    },
    [update, toCertificate]
  )

  const getCertificate = useCallback(
    (slug) => {
      const course = getCourse(slug)
      const row = course && data.certificates.get(course.id)
      return row ? toCertificate(row) : null
    },
    [getCourse, data.certificates, toCertificate]
  )

  const certificates = useMemo(
    () => [...data.certificates.values()].map(toCertificate).filter((c) => c.courseSlug),
    [data.certificates, toCertificate]
  )

  /** Slugs of every course the learner has started. */
  const enrolledSlugs = useMemo(
    () => [...data.enrollments.keys()].map((id) => getCourseById(id)?.slug).filter(Boolean),
    [data.enrollments, getCourseById]
  )

  const value = useMemo(
    () => ({
      status: catalogReady ? status : 'loading',
      error: mine ? store.error : null,
      reload,
      syncError,
      clearSyncError: () => setSyncError(''),
      learner,
      setLearnerName,
      certificates,
      enrolledSlugs,
      enroll,
      isEnrolled,
      visitLesson,
      completeLesson,
      uncompleteLesson,
      isLessonComplete,
      submitQuiz,
      checkKnowledgeAnswer,
      getQuizScore,
      getAssessment,
      saveExercise,
      getExercise,
      getCourseProgress,
      subscription,
      unlockedSlugs,
      hasAccess,
      canUnlock,
      unlockCourse,
      issueCertificate,
      getCertificate,
    }),
    [
      catalogReady, status, mine, store.error, reload, syncError, learner, setLearnerName,
      certificates, enrolledSlugs, enroll, isEnrolled, visitLesson, completeLesson,
      uncompleteLesson, isLessonComplete, submitQuiz, checkKnowledgeAnswer, getQuizScore, getAssessment,
      saveExercise, getExercise, getCourseProgress, subscription, unlockedSlugs, hasAccess,
      canUnlock, unlockCourse, issueCertificate, getCertificate,
    ]
  )

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>
}

/** Hook used by every academy page. */
// eslint-disable-next-line react-refresh/only-export-components
export function useProgress() {
  const context = useContext(ProgressContext)
  if (!context) throw new Error('useProgress must be used inside <ProgressProvider>')
  return context
}
