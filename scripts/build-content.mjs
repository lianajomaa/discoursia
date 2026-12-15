/**
 * Builds the course content update and the review document from the
 * drafts in content/courses/<course>/:
 *
 *   lessons.mjs      intro, what you will learn, written lesson, takeaways
 *   assessments.mjs  knowledge checks, exercises, final assessment
 *   resources.mjs    what goes inside each PDF (see build-resources.mjs)
 *
 *   node scripts/build-content.mjs
 *
 * Writes:
 *   supabase/updates/008-course-content.sql  (fills EMPTY fields only;
 *                                              safe to run twice)
 *   docs/content-review.md                    (everything, for Jana)
 *
 * Nothing already written in the admin is ever overwritten: every text is
 * set only where the field is still empty, and a knowledge check or final
 * assessment gets its questions only while it has none. A knowledge check
 * or exercise that src/data/courses.js has but the database lacks (the ones
 * added to the free first lessons after seeding) is created first, with
 * "on conflict do nothing".
 */

import { writeFileSync } from 'node:fs'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { dirname, join } from 'node:path'
import { courses } from '../src/data/courses.js'
import { arabic } from '../src/data/arabic.js'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const FOLDERS = { 'academic-research-writing': 'arw', 'prompt-engineering': 'pe' }

const load = async (folder, file) => import(pathToFileURL(join(root, 'content', 'courses', folder, file)).href)

/* ---------------- checks: the draft must be complete ---------------- */

const problems = []
const need = (ok, what) => ok || problems.push(what)
const words = (text) => String(text || '').split(/\s+/).filter(Boolean).length

function checkQuestion(q, where) {
  need(Number.isInteger(q.correct) && q.correct >= 0 && q.correct <= 3, `${where}: correct must be 0 to 3`)
  for (const lang of ['en', 'ar']) {
    const side = q[lang] || {}
    need(String(side.prompt || '').trim(), `${where} ${lang}: prompt`)
    need(Array.isArray(side.options) && side.options.length === 4 && side.options.every((o) => String(o).trim()), `${where} ${lang}: four options`)
    need(String(side.explanation || '').trim(), `${where} ${lang}: explanation`)
  }
}

/* ---------------- SQL helpers ---------------- */

// Every text is dollar-quoted ($c$ ... $c$): an apostrophe inside the text,
// or one changed on the way to the SQL Editor (a curly ’ pasted as '), can
// never end the text early and turn lesson words into SQL.
const q = (text) => {
  const s = String(text ?? '')
  if (s.includes('$c$')) throw new Error(`Text contains "$c$": ${s.slice(0, 60)}`)
  return `$c$${s}$c$`
}
const j = (value) => `${q(JSON.stringify(value))}::jsonb`
const courseId = (slug) => `(select id from public.courses where slug = ${q(slug)})`
const lessonId = (slug, key) =>
  `(select l.id from public.lessons l join public.courses c on c.id = l.course_id where c.slug = ${q(slug)} and l.key = ${q(key)})`
const exerciseId = (slug, key) =>
  `(select e.id from public.exercises e join public.lessons l on l.id = e.lesson_id join public.courses c on c.id = l.course_id where c.slug = ${q(slug)} and e.key = ${q(key)})`

/** "set column = value where … and column is still empty" */
function fill(table, column, value, where, isList = false) {
  if (isList ? !value?.length : !String(value ?? '').trim()) return ''
  const v = isList ? j(value) : q(value)
  const empty = isList ? `${column} = '[]'::jsonb` : `${column} = ''`
  return `update public.${table} set ${column} = ${v}\n where ${where} and ${empty};\n`
}

function questionsSql(slug, quizKey, questions) {
  const rows = questions
    .map((x, i) =>
      `    (${i + 1}, ${q(x.en.prompt)}, ${j(x.en.options)}, ${q(x.ar.prompt)}, ${j(x.ar.options)}, ${x.correct}, ${q(x.en.explanation)}, ${q(x.ar.explanation)})`
    )
    .join(',\n')
  return `-- ${quizKey}: ${questions.length} questions, only while it has none
with target as (
  select qz.id from public.quizzes qz join public.courses c on c.id = qz.course_id
   where c.slug = ${q(slug)} and qz.key = ${q(quizKey)}
     and not exists (select 1 from public.quiz_questions x where x.quiz_id = qz.id)
), src (pos, prompt, options, prompt_ar, options_ar, correct, explanation, explanation_ar) as (
  values
${rows}
), added as (
  insert into public.quiz_questions (quiz_id, position, prompt, options, prompt_ar, options_ar)
  select t.id, s.pos, s.prompt, s.options, s.prompt_ar, s.options_ar from target t cross join src s
  returning id, position
)
insert into public.quiz_answer_keys (question_id, correct_index, explanation, explanation_ar)
select a.id, s.correct, s.explanation, s.explanation_ar from added a join src s on s.pos = a.position;
`
}

/* ---------------- review document helpers ---------------- */

const md = []
const bullets = (list) => list.map((x) => `- ${x}`).join('\n')
const quote = (text) => String(text || '').split('\n').map((l) => `> ${l}`).join('\n')
const LETTERS = ['A', 'B', 'C', 'D']

function reviewQuestions(list) {
  return list
    .map((x, i) => {
      const en = x.en.options.map((o, k) => `   ${LETTERS[k]}. ${o}${k === x.correct ? '  ✔' : ''}`).join('\n')
      const ar = x.ar.options.map((o, k) => `   ${LETTERS[k]}. ${o}${k === x.correct ? '  ✔' : ''}`).join('\n')
      return `${i + 1}. ${x.en.prompt}\n${en}\n   Why: ${x.en.explanation}\n\n   ${x.ar.prompt}\n${ar}\n   السبب: ${x.ar.explanation}`
    })
    .join('\n\n')
}

/* ---------------- build ---------------- */

const sql = []
md.push(`# Course content: first draft for review

Everything below was written as a first draft for Jana to review and correct.
It reaches the site through supabase/updates/008-course-content.sql, which only
fills fields that are still empty, so anything already written or corrected in
the admin is never replaced. To correct a text after the update has run, edit
it in the admin (Courses > course > lesson).

Generated by \`node scripts/build-content.mjs\` from content/courses/. The
downloadable files are in content/resources/ (made by \`node scripts/build-resources.mjs\`).

Things to check first:
- Facts and advice: is everything accurate and in line with how you teach it?
- Examples: do they fit students and professionals in Kuwait and the Gulf?
- Knowledge checks and final assessments: is the marked answer (✔) right, and
  is each wrong answer clearly wrong?
- Arabic: wording and terms.
- No statistics, quotes, studies, citations, real people or real companies were
  used on purpose; any example source or name is invented for practice.
`)

for (const course of courses) {
  const folder = FOLDERS[course.slug]
  const { default: lessons, course: about } = await load(folder, 'lessons.mjs')
  const { quizzes, exercises, final } = await load(folder, 'assessments.mjs')
  const { default: files } = await load(folder, 'resources.mjs')
  const ar = arabic.courses?.[course.slug] || arabic[course.slug] || {}
  const slug = course.slug
  const where = `slug = ${q(slug)}`

  sql.push(`-- ---------------------------------------------------------------------\n-- ${course.title}\n-- ---------------------------------------------------------------------\n`)
  sql.push(fill('courses', 'subtitle', about.en.subtitle, where))
  sql.push(fill('courses', 'subtitle_ar', about.ar.subtitle, where))
  sql.push(fill('courses', 'long_description', about.en.longDescription, where))
  sql.push(fill('courses', 'long_description_ar', about.ar.longDescription, where))

  md.push(`\n---\n\n# ${course.title}\n\n**Subtitle:** ${about.en.subtitle}\n\n**العنوان الفرعي:** ${about.ar.subtitle}\n\n**About the course:**\n\n${about.en.longDescription}\n\n**عن الدورة:**\n\n${about.ar.longDescription}\n`)

  course.modules.forEach((module, mi) => {
    md.push(`\n## Module ${mi + 1}: ${module.title}\n`)
    for (const lesson of module.lessons) {
      const draft = lessons[lesson.id]
      need(draft, `${lesson.id}: lesson missing`)
      if (!draft) continue
      for (const lang of ['en', 'ar']) {
        const d = draft[lang] || {}
        need(String(d.intro || '').trim(), `${lesson.id} ${lang}: intro`)
        need(d.objectives?.length >= 3 && d.objectives.length <= 4, `${lesson.id} ${lang}: 3-4 objectives`)
        need(d.takeaways?.length >= 3 && d.takeaways.length <= 4, `${lesson.id} ${lang}: 3-4 takeaways`)
        need(String(d.body || '').includes('## '), `${lesson.id} ${lang}: body with sub-headings`)
        need(!/`/.test(JSON.stringify(d)), `${lesson.id} ${lang}: no backticks`)
      }
      const id = lessonId(slug, lesson.id)
      sql.push(`-- ${lesson.id} ${lesson.title}\ninsert into public.lesson_content (lesson_id)\nselect ${id} where ${id} is not null\non conflict (lesson_id) do nothing;\n`)
      const w = `lesson_id = ${id}`
      sql.push(fill('lesson_content', 'intro', draft.en.intro, w))
      sql.push(fill('lesson_content', 'intro_ar', draft.ar.intro, w))
      sql.push(fill('lesson_content', 'objectives', draft.en.objectives, w, true))
      sql.push(fill('lesson_content', 'objectives_ar', draft.ar.objectives, w, true))
      sql.push(fill('lesson_content', 'body', draft.en.body, w))
      sql.push(fill('lesson_content', 'body_ar', draft.ar.body, w))
      sql.push(fill('lesson_content', 'takeaways', draft.en.takeaways, w, true))
      sql.push(fill('lesson_content', 'takeaways_ar', draft.ar.takeaways, w, true))

      const arTitle = ar.lessons?.[lesson.id]?.title || ''
      md.push(`\n### ${lesson.id.toUpperCase()} · ${lesson.title}${arTitle ? ` · ${arTitle}` : ''}\n`)
      md.push(`*About ${words(draft.en.body)} words in the written lesson.*\n`)
      md.push(`**Introduction**\n\n${draft.en.intro}\n\n**What you will learn**\n\n${bullets(draft.en.objectives)}\n\n**Written lesson**\n\n${quote(draft.en.body)}\n\n**Key takeaways**\n\n${bullets(draft.en.takeaways)}\n`)
      md.push(`**المقدمة**\n\n${draft.ar.intro}\n\n**ما ستتعلّمه**\n\n${bullets(draft.ar.objectives)}\n\n**الدرس المكتوب**\n\n${quote(draft.ar.body)}\n\n**أهم ما تخرج به**\n\n${bullets(draft.ar.takeaways)}\n`)

      if (lesson.quiz) {
        // Create the check first if the live database was seeded without it
        // (arw-q0, pe-q0 were added to the free first lessons later).
        const qTitleAr = ar.lessons?.[lesson.id]?.quiz?.title || ''
        sql.push(
          `-- ${lesson.quiz.id} ${lesson.quiz.title}: created if missing\n` +
            `insert into public.quizzes (course_id, lesson_id, kind, key, title, title_ar, description, passing_score)\n` +
            `select ${courseId(slug)}, ${id}, 'knowledge_check', ${q(lesson.quiz.id)}, ${q(lesson.quiz.title)}, ${q(qTitleAr)}, '', ${lesson.quiz.passingScore || 70}\n` +
            ` where ${id} is not null\non conflict do nothing;\n`
        )
        sql.push(fill('quizzes', 'title_ar', qTitleAr, `key = ${q(lesson.quiz.id)} and course_id = ${courseId(slug)}`))
        const list = quizzes[lesson.quiz.id] || []
        need(list.length === 4, `${lesson.quiz.id}: 4 questions`)
        list.forEach((x, i) => checkQuestion(x, `${lesson.quiz.id} q${i + 1}`))
        if (list.length) sql.push(questionsSql(slug, lesson.quiz.id, list))
        md.push(`\n#### Knowledge check (${lesson.quiz.id})\n\n${reviewQuestions(list)}\n`)
      }
      if (lesson.exercise) {
        const ex = exercises[lesson.exercise.id]
        need(ex, `${lesson.exercise.id}: exercise missing`)
        if (ex) {
          for (const lang of ['en', 'ar']) {
            for (const f of ['scenario', 'task', 'modelAnswer']) need(String(ex[lang]?.[f] || '').trim(), `${lesson.exercise.id} ${lang}: ${f}`)
            need(ex[lang]?.keyPoints?.length >= 3, `${lesson.exercise.id} ${lang}: key points`)
          }
          const e = exerciseId(slug, lesson.exercise.id)
          const ew = `id = ${e}`
          // Created first if missing (arw-e0, pe-e0 were added later).
          const eTitleAr = ar.lessons?.[lesson.id]?.exercise?.title || ''
          sql.push(
            `-- ${lesson.exercise.id} ${lesson.exercise.title}: created if missing\n` +
              `insert into public.exercises (lesson_id, key, title, title_ar)\n` +
              `select ${id}, ${q(lesson.exercise.id)}, ${q(lesson.exercise.title)}, ${q(eTitleAr)}\n` +
              ` where ${id} is not null\non conflict do nothing;\n`
          )
          sql.push(fill('exercises', 'title_ar', eTitleAr, ew))
          sql.push(fill('exercises', 'scenario', ex.en.scenario, ew))
          sql.push(fill('exercises', 'scenario_ar', ex.ar.scenario, ew))
          sql.push(fill('exercises', 'task', ex.en.task, ew))
          sql.push(fill('exercises', 'task_ar', ex.ar.task, ew))
          sql.push(`insert into public.exercise_solutions (exercise_id)\nselect ${e} where ${e} is not null\non conflict (exercise_id) do nothing;\n`)
          const sw = `exercise_id = ${e}`
          sql.push(fill('exercise_solutions', 'model_answer', ex.en.modelAnswer, sw))
          sql.push(fill('exercise_solutions', 'model_answer_ar', ex.ar.modelAnswer, sw))
          sql.push(fill('exercise_solutions', 'key_considerations', ex.en.keyPoints, sw, true))
          sql.push(fill('exercise_solutions', 'key_considerations_ar', ex.ar.keyPoints, sw, true))
          md.push(`\n#### Exercise: ${lesson.exercise.title} (${lesson.exercise.id})\n\n**Scenario**\n\n${ex.en.scenario}\n\n**Task**\n\n${ex.en.task}\n\n**Model answer**\n\n${quote(ex.en.modelAnswer)}\n\n**A good answer covers**\n\n${bullets(ex.en.keyPoints)}\n\n**السيناريو**\n\n${ex.ar.scenario}\n\n**المهمة**\n\n${ex.ar.task}\n\n**الإجابة النموذجية**\n\n${quote(ex.ar.modelAnswer)}\n\n**ما تغطيه الإجابة الجيدة**\n\n${bullets(ex.ar.keyPoints)}\n`)
        }
      }
      if (lesson.resource) {
        md.push(`\n#### Worksheet: ${lesson.resource.title} (${lesson.resource.id})\n\nPDF in English: content/resources/${slug}/${lesson.resource.id}.pdf (outline under "Files" below).\n`)
      }
    }
  })

  // final assessment
  const fa = course.finalAssessment
  need(final.questions.length === 10, `${fa.id}: 10 questions`)
  final.questions.forEach((x, i) => checkQuestion(x, `${fa.id} q${i + 1}`))
  const fw = `key = ${q(fa.id)} and course_id = ${courseId(slug)}`
  sql.push(`-- ${fa.id} ${fa.title}\n`)
  sql.push(fill('quizzes', 'description', final.description.en, fw))
  sql.push(fill('quizzes', 'description_ar', final.description.ar, fw))
  sql.push(questionsSql(slug, fa.id, final.questions))
  const proposed = final.proposed
    ? `\n**Suggested new description** (the current English says students write prompts, but the test is multiple choice; change it in the admin if you agree):\n\n${final.proposed.en}\n\n${final.proposed.ar}\n`
    : ''
  md.push(`\n## Final assessment: ${fa.title} (pass mark ${fa.passingScore}%)\n\n${final.description.en}\n\n${final.description.ar}\n${proposed}\n${reviewQuestions(final.questions)}\n`)

  // the files
  md.push(`\n## Files (PDF, English)\n`)
  const all = [...course.resources, ...course.modules.flatMap((m) => m.lessons.filter((l) => l.resource).map((l) => ({ ...l.resource, lesson: l.id })))]
  for (const r of all) {
    const spec = files[r.id]
    const outline = spec ? spec.blocks.filter((b) => b.h).map((b) => b.h) : ['(made from the lesson takeaways: one page per module)']
    md.push(`\n### ${r.title} (${r.id}${r.lesson ? `, lesson ${r.lesson}` : ', whole course'})\n\ncontent/resources/${slug}/${r.id}.pdf\n\n${bullets(outline)}\n`)
  }
}

if (problems.length) {
  console.error(`The draft is not complete:\n- ${problems.join('\n- ')}`)
  process.exit(1)
}

const out = `-- =====================================================================
-- DISCOURSIA UPDATE 008: COURSE CONTENT (FIRST DRAFT, ENGLISH AND ARABIC)
-- Generated by scripts/build-content.mjs from content/courses/. Do not edit
-- by hand: change the drafts and run "node scripts/build-content.mjs".
--
-- Adds the written lesson (lesson_content.body and body_ar) and fills every
-- lesson, knowledge check, exercise and final assessment of both courses.
-- Run AFTER update 005 (Arabic columns). Safe to run twice: each text is set
-- only where the field is still empty, and a check or final assessment gets
-- questions only while it has none. Nothing written in the admin is replaced.
-- Review list: docs/content-review.md
-- =====================================================================

begin;

-- The written lesson: shown on the lesson page under the video (or as the
-- main content while there is no video).
alter table public.lesson_content
  add column if not exists body    text not null default '' check (char_length(body) <= 20000),
  add column if not exists body_ar text not null default '' check (char_length(body_ar) <= 20000);

${sql.filter(Boolean).join('\n')}
commit;

-- Check: one row, all true.
select
  not exists (
    select 1 from public.lessons l
      join public.courses c on c.id = l.course_id
      left join public.lesson_content lc on lc.lesson_id = l.id
     where c.slug in ('academic-research-writing', 'prompt-engineering')
       and (lc.lesson_id is null or lc.body = '' or lc.body_ar = '' or lc.intro = '')
  ) as lessons_written,
  not exists (
    select 1 from public.quizzes qz
      join public.courses c on c.id = qz.course_id
     where c.slug in ('academic-research-writing', 'prompt-engineering')
       and (select count(*) from public.quiz_questions x where x.quiz_id = qz.id) < 4
  ) as questions_written,
  not exists (
    select 1 from public.exercises e
      join public.lessons l on l.id = e.lesson_id
      join public.courses c on c.id = l.course_id
     where c.slug in ('academic-research-writing', 'prompt-engineering')
       and (e.scenario = '' or e.task = '')
  ) as exercises_written;
`
writeFileSync(join(root, 'supabase', 'updates', '008-course-content.sql'), out)
writeFileSync(join(root, 'docs', 'content-review.md'), md.join('\n'))
console.log('Wrote supabase/updates/008-course-content.sql and docs/content-review.md')
