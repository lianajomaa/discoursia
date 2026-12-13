/**
 * Builds supabase/updates/006-arabic-content.sql from src/data/arabic.js.
 *
 *   node scripts/build-arabic.mjs
 *
 * Every statement is an UPDATE that fills an Arabic field only while it is
 * still empty ('' or '[]'), so running the file twice is harmless and it
 * never overwrites Arabic that Jana has already written in the admin.
 * Rows are found by the same keys as seed.sql (slug, "arw-l1", quiz key +
 * question position).
 *
 * Before writing, the Arabic is checked against src/data/courses.js and
 * plans.js: every key must exist and every list must have the same length,
 * so quiz options can never shift away from the correct answer.
 */

import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import { courses, paths } from '../src/data/courses.js'
import { plans, institutions } from '../src/data/plans.js'
import { arabic } from '../src/data/arabic.js'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const out = join(root, 'supabase', 'updates', '006-arabic-content.sql')

/* ---------------- SQL literal helpers ---------------- */

const text = (value) =>
  value === null || value === undefined ? 'null' : `'${String(value).replace(/'/g, "''")}'`
const json = (value) => `${text(JSON.stringify(value ?? []))}::jsonb`

const courseId = (slug) => `(select id from public.courses where slug = ${text(slug)})`
const lessonId = (slug, key) =>
  `(select id from public.lessons where course_id = ${courseId(slug)} and key = ${text(key)})`
const quizId = (slug, key) =>
  `(select id from public.quizzes where course_id = ${courseId(slug)} and key = ${text(key)})`
const questionId = (slug, quizKey, position) =>
  `(select id from public.quiz_questions where quiz_id = ${quizId(slug, quizKey)} and position = ${position})`
const exerciseId = (slug, lessonKey, key) =>
  `(select id from public.exercises where lesson_id = ${lessonId(slug, lessonKey)} and key = ${text(key)})`

/* ---------------- checks against the English ---------------- */

const problems = []
const need = (cond, message) => {
  if (!cond) problems.push(message)
}
const sameLength = (en, ar, where) =>
  need(
    Array.isArray(ar) && ar.length === (en || []).length,
    `${where}: English has ${(en || []).length} items, Arabic has ${Array.isArray(ar) ? ar.length : 'none'}`,
  )
const filled = (en, ar, where) => need(!en || (typeof ar === 'string' && ar.trim()), `${where}: Arabic missing`)

for (const p of paths) {
  const a = arabic.paths?.[p.id]
  need(a, `paths.${p.id}: missing`)
  if (a) for (const f of ['label', 'tagline', 'description', 'cta', 'heroTitle', 'heroSubtitle'])
    filled(p[f], a[f], `paths.${p.id}.${f}`)
}
for (const f of ['title', 'description', 'cta']) filled(institutions[f], arabic.institutions?.[f], `institutions.${f}`)
sameLength(institutions.features, arabic.institutions?.features, 'institutions.features')

for (const plan of plans) {
  const a = arabic.plans?.[plan.id]
  need(a, `plans.${plan.id}: missing`)
  if (!a) continue
  for (const f of ['name', 'tagline', 'cta', 'badge']) filled(plan[f], a[f], `plans.${plan.id}.${f}`)
  sameLength(plan.features, a.features, `plans.${plan.id}.features`)
  sameLength(plan.notIncluded, a.notIncluded, `plans.${plan.id}.notIncluded`)
}

function checkQuiz(en, ar, where) {
  need(ar, `${where}: missing`)
  if (!ar) return
  filled(en.title, ar.title, `${where}.title`)
  filled(en.description, ar.description, `${where}.description`)
  sameLength(en.questions, ar.questions, `${where}.questions`)
  ;(en.questions || []).forEach((q, i) => {
    const aq = ar.questions?.[i]
    if (!aq) return
    filled(q.prompt, aq.prompt, `${where}.questions[${i}].prompt`)
    filled(q.explanation, aq.explanation, `${where}.questions[${i}].explanation`)
    sameLength(q.options, aq.options, `${where}.questions[${i}].options`)
  })
}

for (const course of courses) {
  const s = course.slug
  const a = arabic.courses?.[s]
  need(a, `courses.${s}: missing`)
  if (!a) continue
  for (const f of ['title', 'subtitle', 'description', 'longDescription', 'level', 'duration'])
    filled(course[f], a[f], `${s}.${f}`)
  sameLength(course.outcomes, a.outcomes, `${s}.outcomes`)
  sameLength(course.includes, a.includes, `${s}.includes`)
  filled(course.certificate?.title, a.certificate?.title, `${s}.certificate.title`)
  filled(course.certificate?.description, a.certificate?.description, `${s}.certificate.description`)
  for (const r of course.resources || []) filled(r.title, a.resources?.[r.id], `${s}.resources.${r.id}`)
  for (const m of course.modules) {
    filled(m.title, a.modules?.[m.id], `${s}.modules.${m.id}`)
    for (const l of m.lessons) {
      const al = a.lessons?.[l.id]
      need(al, `${s}.lessons.${l.id}: missing`)
      if (!al) continue
      filled(l.title, al.title, `${l.id}.title`)
      filled(l.intro, al.intro, `${l.id}.intro`)
      sameLength(l.objectives, al.objectives, `${l.id}.objectives`)
      sameLength(l.takeaways, al.takeaways, `${l.id}.takeaways`)
      if (l.resource) filled(l.resource.title, al.resource, `${l.id}.resource`)
      if (l.quiz) checkQuiz(l.quiz, al.quiz, `${l.id}.quiz`)
      if (l.exercise) {
        const e = l.exercise
        const ae = al.exercise
        need(ae, `${l.id}.exercise: missing`)
        if (ae) {
          for (const f of ['title', 'scenario', 'task', 'modelAnswer']) filled(e[f], ae[f], `${l.id}.exercise.${f}`)
          sameLength(e.keyConsiderations, ae.keyConsiderations, `${l.id}.exercise.keyConsiderations`)
        }
      }
    }
  }
  if (course.finalAssessment) checkQuiz(course.finalAssessment, a.finalAssessment, `${s}.finalAssessment`)
}

if (problems.length) {
  console.error('Arabic does not match the English:\n  ' + problems.join('\n  '))
  process.exit(1)
}

/* ---------------- statements ---------------- */

const lines = []
const emit = (sql) => lines.push(sql)
let count = 0

/** Fill one text column while it is still ''. Skips empty Arabic. */
function setText(table, column, value, where) {
  if (!value || !String(value).trim()) return
  count++
  emit(`update public.${table} set ${column} = ${text(value)}
 where ${where} and ${column} = '';`)
}

/** Fill one jsonb list column while it is still '[]'. Skips empty lists. */
function setList(table, column, value, where) {
  if (!Array.isArray(value) || value.length === 0) return
  count++
  emit(`update public.${table} set ${column} = ${json(value)}
 where ${where} and ${column} = '[]'::jsonb;`)
}

emit(`-- =====================================================================
-- DISCOURSIA UPDATE 006: ARABIC COURSE CONTENT (FIRST DRAFT)
-- Generated by scripts/build-arabic.mjs from src/data/arabic.js. Do not
-- edit by hand: change src/data/arabic.js and run
-- "node scripts/build-arabic.mjs" again.
--
-- Run AFTER update 005 (which adds the *_ar columns), once, in the SQL
-- Editor. Safe to run twice; never overwrites Arabic already written in
-- the admin: each statement only fills a field that is still empty.
-- =====================================================================

begin;
`)

/* plans */
emit('-- Plans')
for (const plan of plans) {
  const a = arabic.plans[plan.id]
  const where = `id = ${text(plan.id)}`
  setText('plans', 'name_ar', a.name, where)
  setText('plans', 'tagline_ar', a.tagline, where)
  setList('plans', 'features_ar', a.features, where)
  setList('plans', 'not_included_ar', a.notIncluded, where)
  setText('plans', 'cta_ar', a.cta, where)
  setText('plans', 'badge_ar', a.badge, where)
}
emit('')

/* site settings */
emit('-- Site settings (public): audience paths and the universities strip')
for (const [key, value] of [
  ['paths_ar', arabic.paths],
  ['institutions_ar', arabic.institutions],
]) {
  count++
  emit(`insert into public.site_settings (key, value, is_public)
values (${text(key)}, ${text(JSON.stringify(value))}::jsonb, true)
on conflict (key) do nothing;`)
}
emit('')

function emitQuiz(slug, quiz, ar) {
  const where = `course_id = ${courseId(slug)} and key = ${text(quiz.id)}`
  setText('quizzes', 'title_ar', ar.title, where)
  setText('quizzes', 'description_ar', ar.description, where)
  ;(quiz.questions || []).forEach((q, i) => {
    const aq = ar.questions[i]
    const qWhere = `quiz_id = ${quizId(slug, quiz.id)} and position = ${i + 1}`
    setText('quiz_questions', 'prompt_ar', aq.prompt, qWhere)
    setList('quiz_questions', 'options_ar', aq.options, qWhere)
    setText('quiz_answer_keys', 'explanation_ar', aq.explanation,
      `question_id = ${questionId(slug, quiz.id, i + 1)}`)
  })
}

/* courses */
for (const course of courses) {
  const slug = course.slug
  const a = arabic.courses[slug]
  emit(`-- ---------------------------------------------------------------------
-- Course: ${course.title}
-- ---------------------------------------------------------------------`)
  const cWhere = `slug = ${text(slug)}`
  setText('courses', 'title_ar', a.title, cWhere)
  setText('courses', 'subtitle_ar', a.subtitle, cWhere)
  setText('courses', 'description_ar', a.description, cWhere)
  setText('courses', 'long_description_ar', a.longDescription, cWhere)
  setText('courses', 'level_ar', a.level, cWhere)
  setText('courses', 'duration_ar', a.duration, cWhere)
  setList('courses', 'outcomes_ar', a.outcomes, cWhere)
  setList('courses', 'includes_ar', a.includes, cWhere)
  setText('courses', 'certificate_title_ar', a.certificate?.title, cWhere)
  setText('courses', 'certificate_description_ar', a.certificate?.description, cWhere)

  for (const r of course.resources || []) {
    setText('resources', 'title_ar', a.resources[r.id],
      `course_id = ${courseId(slug)} and key = ${text(r.id)}`)
  }

  for (const m of course.modules) {
    setText('modules', 'title_ar', a.modules[m.id],
      `course_id = ${courseId(slug)} and key = ${text(m.id)}`)

    for (const l of m.lessons) {
      const al = a.lessons[l.id]
      setText('lessons', 'title_ar', al.title, `course_id = ${courseId(slug)} and key = ${text(l.id)}`)
      const lcWhere = `lesson_id = ${lessonId(slug, l.id)}`
      setText('lesson_content', 'intro_ar', al.intro, lcWhere)
      setList('lesson_content', 'objectives_ar', al.objectives, lcWhere)
      setList('lesson_content', 'takeaways_ar', al.takeaways, lcWhere)

      if (l.resource) {
        setText('resources', 'title_ar', al.resource,
          `course_id = ${courseId(slug)} and key = ${text(l.resource.id)}`)
      }
      if (l.quiz) emitQuiz(slug, l.quiz, al.quiz)
      if (l.exercise) {
        const e = l.exercise
        const ae = al.exercise
        const eWhere = `lesson_id = ${lessonId(slug, l.id)} and key = ${text(e.id)}`
        setText('exercises', 'title_ar', ae.title, eWhere)
        setText('exercises', 'scenario_ar', ae.scenario, eWhere)
        setText('exercises', 'task_ar', ae.task, eWhere)
        const sWhere = `exercise_id = ${exerciseId(slug, l.id, e.id)}`
        setText('exercise_solutions', 'model_answer_ar', ae.modelAnswer, sWhere)
        setList('exercise_solutions', 'key_considerations_ar', ae.keyConsiderations, sWhere)
      }
    }
  }

  if (course.finalAssessment) emitQuiz(slug, course.finalAssessment, a.finalAssessment)
  emit('')
}

emit('commit;\n')

emit(`-- Check: one row showing how much now has Arabic.
select
  (select count(*) from public.courses where title_ar <> '') as courses_with_arabic,
  (select count(*) from public.modules where title_ar <> '') as modules_with_arabic,
  (select count(*) from public.lessons where title_ar <> '') as lessons_with_arabic,
  (select count(*) from public.plans where name_ar <> '') as plans_with_arabic;
`)

writeFileSync(out, lines.join('\n'))
console.log(`Wrote ${out} (${count} statements)`)
