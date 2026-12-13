/**
 * CATALOGUE
 * ---------------------------------------------------------------------------
 * Courses, modules, lessons, packages and public site settings, loaded from
 * Supabase once when the site opens and rebuilt into the shape the pages have
 * always used (see the SHAPE comment in src/data/courses.js).
 *
 * Only public information is here: titles, structure, prices. What is INSIDE
 * a lesson (video, text, questions, exercise brief) is protected by the
 * database and loaded by the lesson pages themselves (src/lib/learning.js).
 *
 * If the Supabase keys are missing, the starting data in src/data is used so
 * the public pages still work.
 *
 * Admins: the database also returns draft courses and lessons to them. Lists
 * (courses, getCoursesByAudience) stay published-only so the site looks the
 * same to them as to visitors; getCourse() also finds drafts, so "Preview"
 * from the admin dashboard opens unfinished courses and lessons.
 * ---------------------------------------------------------------------------
 */

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from './AuthContext'
import { useT } from '../i18n/index.jsx'
import { localize, translate } from '../i18n/core'
import { courses as seedCourses, paths as seedPaths } from '../data/courses'
import { plans as seedPlans, institutions as seedInstitutions, currency as seedCurrency } from '../data/plans'

const CatalogContext = createContext(null)

/* ------------------------------------------------------------------ *
 * Turning database rows into the page shape
 * ------------------------------------------------------------------ */

const byPosition = (a, b) => (a.position ?? 0) - (b.position ?? 0)

function toResource(row) {
  return {
    id: row.key,
    dbId: row.id,
    title: row.title,
    type: row.type,
    file: row.file_path || '', // a path in the private "course-files" bucket
  }
}

function toQuiz(row, counts) {
  return {
    id: row.key,
    dbId: row.id,
    kind: row.kind,
    title: row.title,
    description: row.description || '',
    passingScore: row.passing_score ?? 70,
    questionCount: Number(counts[row.id] ?? 0),
    questions: [], // loaded on the quiz page, only when the database allows
  }
}

// Rows are built for one language: Arabic fields (title_ar ...) replace the
// English ones when Arabic is on and they are not empty.
function buildCourses(rawRows, { drafts = false, lang = 'en' } = {}) {
  const L = (list) => (list || []).map((row) => localize(row, lang))
  const rows = {
    courses: L(rawRows.courses),
    modules: L(rawRows.modules),
    lessons: L(rawRows.lessons),
    resources: L(rawRows.resources),
    quizzes: L(rawRows.quizzes),
    extras: rawRows.extras ? { ...rawRows.extras, exercises: L(rawRows.extras.exercises) } : rawRows.extras,
  }
  const { courses, modules, lessons, resources, quizzes, extras } = rows
  const visible = (status) => status === 'published' || (drafts && status === 'draft')
  const counts = extras?.question_counts || {}
  const exercisesByLesson = new Map((extras?.exercises || []).map((e) => [e.lesson_id, e]))

  return courses
    .filter((c) => visible(c.status))
    .map((c) => {
      const courseLessons = lessons.filter((l) => l.course_id === c.id && visible(l.status))
      const courseResources = resources.filter((r) => r.course_id === c.id).sort(byPosition)
      const courseQuizzes = quizzes.filter((q) => q.course_id === c.id)
      const final = courseQuizzes.find((q) => q.kind === 'final_assessment')

      const builtModules = modules
        .filter((m) => m.course_id === c.id)
        .sort(byPosition)
        .map((m) => ({
          id: m.key,
          dbId: m.id,
          title: m.title,
          lessons: courseLessons
            .filter((l) => l.module_id === m.id)
            .sort(byPosition)
            .map((l) => {
              const resource = courseResources.find((r) => r.lesson_id === l.id)
              const quiz = courseQuizzes.find((q) => q.lesson_id === l.id)
              const exercise = exercisesByLesson.get(l.id)
              return {
                id: l.key,
                dbId: l.id,
                title: l.title,
                durationMinutes: l.duration_minutes,
                isPreview: l.is_preview,
                status: l.status,
                // protected content: filled in on the lesson page
                videoUrl: '',
                intro: '',
                objectives: [],
                takeaways: [],
                resource: resource ? toResource(resource) : null,
                quiz: quiz ? toQuiz(quiz, counts) : null,
                exercise: exercise ? { id: exercise.key, dbId: exercise.id, title: exercise.title } : null,
              }
            }),
        }))
        .filter((m) => m.lessons.length > 0)

      return {
        id: c.id,
        slug: c.slug,
        status: c.status,
        audience: c.audience,
        title: c.title,
        subtitle: c.subtitle || '',
        description: c.description || '',
        longDescription: c.long_description || '',
        level: c.level || '',
        duration: c.duration || '',
        durationHours: c.duration_hours == null ? null : Number(c.duration_hours),
        hasCertificate: c.has_certificate,
        coverUrl: c.cover_url || '',
        outcomes: c.outcomes || [],
        includes: c.includes || [],
        resources: courseResources.filter((r) => !r.lesson_id).map(toResource),
        modules: builtModules,
        finalAssessment: final ? toQuiz(final, counts) : null,
        certificate: {
          title: c.certificate_title || translate(lang, 'app.certificateTitle'),
          description: c.certificate_description || '',
        },
      }
    })
}

function toPlan(row) {
  return {
    id: row.id,
    name: row.name,
    price: Number(row.price_kwd),
    tagline: row.tagline || '',
    features: row.features || [],
    notIncluded: row.not_included || [],
    cta: row.cta || '',
    badge: row.badge || '',
    highlighted: row.highlighted,
    courseLimit: row.course_limit, // null = every course
    includesCertificate: row.includes_certificate,
  }
}

/** The starting data, shaped like the database version (no-keys fallback). */
function seedCatalog() {
  const limits = { free: 0, 'basic-student': 1, 'pro-student': 2, 'premium-student': null }
  // as in seed.sql: the first lesson of each course is the free preview
  const courses = seedCourses.map((course) => ({
    ...course,
    id: course.slug,
    modules: course.modules.map((m, mi) => ({
      ...m,
      lessons: m.lessons.map((l, li) => ({ ...l, isPreview: mi === 0 && li === 0 })),
    })),
  }))
  return {
    courses,
    plans: seedPlans.map((p) => ({
      ...p,
      courseLimit: limits[p.id] ?? null,
      includesCertificate: p.id !== 'free',
    })),
    settings: { paths: seedPaths, institutions: seedInstitutions, currency: seedCurrency },
  }
}

/* ------------------------------------------------------------------ *
 * Loading
 * ------------------------------------------------------------------ */

async function fetchCatalog() {
  const check = (result, what) => {
    if (result.error) {
      const error = new Error(`Could not load ${what}: ${result.error.message}`)
      error.cause = result.error
      throw error
    }
    return result.data
  }

  const [courses, modules, lessons, resources, quizzes, plans, settings, extras] = await Promise.all([
    supabase.from('courses').select('*').order('sort_order'),
    // '*' so the Arabic columns come along once update 005 has run (and
    // nothing breaks before it has)
    supabase.from('modules').select('*'),
    supabase.from('lessons').select('*'),
    supabase.from('resources').select('*'),
    supabase.from('quizzes').select('*'),
    supabase.from('plans').select('*').eq('is_active', true).order('sort_order'),
    supabase.from('site_settings').select('key, value').eq('is_public', true),
    supabase.rpc('catalog_extras'),
  ])

  const settingsMap = Object.fromEntries(check(settings, 'settings').map((s) => [s.key, s.value]))

  const rows = {
    courses: check(courses, 'courses'),
    modules: check(modules, 'modules'),
    lessons: check(lessons, 'lessons'),
    resources: check(resources, 'resources'),
    quizzes: check(quizzes, 'quizzes'),
    // Exercise titles and question counts. If supabase/updates/001 has not
    // been run yet, the courses still load; those two details stay hidden.
    extras: extras.error ? (console.warn('catalog_extras unavailable:', extras.error.message), {}) : extras.data,
  }
  // built per language in the provider
  return { rows, planRows: check(plans, 'packages'), settings: settingsMap }
}

export function CatalogProvider({ children }) {
  const { isAdmin } = useAuth()
  const { lang } = useT()
  const [state, setState] = useState(() =>
    supabase
      ? { status: 'loading', error: null, data: null }
      : { status: 'ready', error: null, data: seedCatalog() }
  )
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (!supabase) return undefined
    let active = true
    fetchCatalog()
      .then((data) => active && setState({ status: 'ready', error: null, data }))
      .catch((error) => active && setState((s) => ({ status: s.data ? 'ready' : 'error', error, data: s.data })))
    return () => {
      active = false
    }
    // load again when an admin signs in: they also see drafts
  }, [attempt, isAdmin])

  const reload = useCallback(() => {
    setState((s) => (s.data ? s : { status: 'loading', error: null, data: null }))
    setAttempt((n) => n + 1)
  }, [])

  const value = useMemo(() => {
    let data = state.data || { courses: [], plans: [], settings: {} }
    if (data.rows) {
      data = {
        courses: buildCourses(data.rows, { lang }),
        // drafts only come back for admins (row level security)
        allCourses: buildCourses(data.rows, { drafts: true, lang }),
        plans: data.planRows.map((row) => toPlan(localize(row, lang))),
        settings: data.settings,
      }
    }
    const { courses, plans, settings } = data
    const lookup = data.allCourses || courses
    // Arabic copies of the audience paths and institutions, when present
    const basePaths = settings.paths || seedPaths
    const pathsAr = lang === 'ar' ? settings.paths_ar : null
    const paths = pathsAr
      ? basePaths.map((p) => {
          const ar = Array.isArray(pathsAr) ? pathsAr.find((x) => x.id === p.id) : pathsAr[p.id]
          return ar ? { ...p, ...Object.fromEntries(Object.entries(ar).filter(([, v]) => v)) } : p
        })
      : basePaths
    const baseInstitutions = settings.institutions || seedInstitutions
    const institutionsAr = lang === 'ar' ? settings.institutions_ar : null
    const courseBySlug = new Map(lookup.map((c) => [c.slug, c]))
    const courseById = new Map(lookup.map((c) => [c.id, c]))

    return {
      status: state.status,
      error: state.error,
      reload,
      courses,
      plans,
      paths,
      institutions: institutionsAr ? { ...baseInstitutions, ...institutionsAr } : baseInstitutions,
      currency: settings.currency || 'KWD',
      settings,
      getCourse: (slug) => courseBySlug.get(slug) || null,
      getCourseById: (id) => courseById.get(id) || null,
      getCoursesByAudience: (audience) => courses.filter((c) => c.audience === audience),
      getPath: (id) => paths.find((p) => p.id === id) || null,
      getPlan: (id) => plans.find((p) => p.id === id) || null,
    }
  }, [state, reload, lang])

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCatalog() {
  const context = useContext(CatalogContext)
  if (!context) throw new Error('useCatalog must be used inside <CatalogProvider>')
  return context
}
