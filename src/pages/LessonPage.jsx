/**
 * LESSON PAGE  —  /courses/:slug/lessons/:lessonId
 * Design: docs/platform-upgrade.md, parts 2 and 9.
 *
 * A guided sequence (part 9): slim navy bar · title · a step bar with the
 * names of the home page strip — Watch (video and/or the written lesson),
 * Practice (exercise or worksheet), Check (knowledge check), Apply (key
 * takeaways) — skipping any step the lesson does not have. ONE Next button
 * moves forward, Back goes to the previous step; the last step finishes the
 * lesson and opens the lesson-complete (or module-complete) screen. Notes
 * and files open in a side panel at every step. The step is in the address
 * (?step=) and saved on the enrolment, so Continue reopens it anywhere.
 * Old ?tab= links still work: they map to a step or open the panel.
 *
 * A part still being written shows a calm "Coming soon" card with the way
 * on, never a blank or hidden step. The outline comes from the catalogue;
 * what is inside a lesson loads only if the database allows it (a preview
 * lesson, or a course the student's plan has unlocked). Otherwise the
 * "paid plan" screen is shown.
 */

import { useEffect, useRef, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { ArrowLeft, Check, FileText, NotebookPen, PlayCircle } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useCatalog } from '../context/CatalogContext'
import { useProgress } from '../context/ProgressContext'
import { getLesson, getLessonNeighbours, videoEmbedUrl } from '../lib/courseHelpers'
import { useExercise, useLessonContent } from '../lib/learning'
import {
  exerciseIsEmpty, lessonEnding, lessonParts, lessonSteps, nearestStep, recordLessonView, stepFromTab, stepLabel,
} from '../lib/lessonTools'
import { useLessonEnd } from '../lib/useLessonEnd'
import LockedCourse from '../components/academy/LockedCourse'
import ResourceLink from '../components/academy/ResourceLink'
import LearnBar from '../components/learn/LearnBar'
import CourseContent from '../components/learn/CourseContent'
import VideoStage from '../components/learn/VideoStage'
import LessonText from '../components/learn/LessonText'
import KnowledgeCheck from '../components/learn/KnowledgeCheck'
import LessonPanel from '../components/learn/LessonPanel'
import NotFoundPanel from '../components/learn/NotFoundPanel'
import LoadError from '../components/learn/LoadError'
import ComingSoon from '../components/learn/ComingSoon'
import { useT } from '../i18n/index.jsx'

/** "a, b and c" in English, "a وb وc" in Arabic. */
function listInWords(items, lang) {
  if (items.length <= 1) return items.join('')
  return new Intl.ListFormat(lang === 'ar' ? 'ar' : 'en-GB', { type: 'conjunction' }).format(items)
}

/* ---------- the step bar ---------- */

function StepBar({ steps, active, done, onChange }) {
  const { t } = useT()
  const at = steps.indexOf(active)
  return (
    <nav className="lsteps" aria-label={t('flow.steps.label')}>
      <ol>
        {steps.map((step, i) => {
          const state = step === active ? 'is-on' : done[step] ? 'is-done' : i < at ? 'is-past' : ''
          return (
            <li key={step} className={state}>
              <button type="button" onClick={() => onChange(step)} aria-current={step === active ? 'step' : undefined}>
                <span className="lsteps-n" aria-hidden="true">
                  {done[step] && step !== active ? <Check size={13} strokeWidth={3} /> : i + 1}
                </span>
                <span className="lsteps-t">{t(`site.home.step.${step}`)}</span>
                {done[step] ? <span className="sr-only"> ({t('learn.state.done')})</span> : null}
              </button>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

/* ---------- the steps ---------- */

/** Watch: the video, then the introduction, what you will learn and the written lesson. */
function WatchStep({ lesson, noVideo }) {
  const { t } = useT()
  const empty = !lesson.objectives.length && !lesson.intro && !lesson.body
  return (
    <div className="lov">
      {noVideo ? null : <VideoStage key={lesson.id} lesson={lesson} />}
      {noVideo ? (
        <p className="lp-novideo">
          <PlayCircle size={15} aria-hidden="true" />
          {lesson.body ? t('learn.video.soonWritten') : t('learn.video.soon')}
        </p>
      ) : null}
      {empty ? (
        <div className="pt-empty">
          <p>{t('learn.overview.empty')}</p>
        </div>
      ) : null}
      {lesson.intro ? <p className="lov-intro">{lesson.intro}</p> : null}
      {lesson.objectives.length ? (
        <section className="lov-goals">
          <h2>{t('learn.overview.goals')}</h2>
          <ol>
            {lesson.objectives.map((objective, i) => (
              <li key={objective}>
                <span aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                {objective}
              </li>
            ))}
          </ol>
        </section>
      ) : null}
      {lesson.body ? (
        <section className="lov-body" aria-labelledby="lesson-written">
          <h2 id="lesson-written">{t('learn.overview.written')}</h2>
          <LessonText text={lesson.body} />
        </section>
      ) : null}
    </div>
  )
}

/** Practice: the exercise (on its own page) and the worksheet. */
function PracticeStep({ course, lesson, exerciseEmpty }) {
  const { getExercise } = useProgress()
  const { t, date } = useT()
  const saved = lesson.exercise ? getExercise(course.slug, lesson.exercise.id) : null
  return (
    <div className="lov">
      {lesson.exercise ? (
        exerciseEmpty && !saved ? (
          <ComingSoon kicker={t('learn.exTab.kicker')} title={lesson.exercise.title || t('learn.soon.exTitle')} text={t('learn.soon.exText')} />
        ) : (
          <div className="lcard">
            <span className="pt-k">{t('learn.exTab.kicker')}</span>
            <h2>{lesson.exercise.title}</h2>
            <p>{saved ? t('learn.exTab.submitted', { date: date(saved.submittedAt, 'long') }) : t('learn.exTab.intro')}</p>
            <Link to={`/courses/${course.slug}/lessons/${lesson.id}/exercise`} className="btn btn--ghost">
              {saved ? t('learn.exTab.review') : t('learn.exTab.start')}
              <span className="arw">&rarr;</span>
            </Link>
          </div>
        )
      ) : null}
      {lesson.resource ? (
        <section className="lp-worksheet" aria-labelledby="lp-worksheet-h">
          <h2 id="lp-worksheet-h">{t('learn.lesson.includeWorksheet')}</h2>
          {lesson.resource.file ? null : <p className="lp-panel-empty">{t('learn.soon.resText')}</p>}
          <ul className="lres">
            <li>
              <span className="lres-ic" aria-hidden="true">
                <FileText size={18} />
              </span>
              <span className="lres-text">
                <strong>{lesson.resource.title}</strong>
                <span>{lesson.resource.type}</span>
              </span>
              <ResourceLink resource={lesson.resource} className="btn btn--ghost" noteClassName="res-note" />
            </li>
          </ul>
        </section>
      ) : null}
    </div>
  )
}

/** Apply: the key takeaways, to use straight away. */
function ApplyStep({ lesson }) {
  const { t } = useT()
  return (
    <div className="lov">
      <section className="lov-take">
        <h2>{t('learn.overview.takeaways')}</h2>
        <p className="lp-apply-lead">{t('flow.apply.lead')}</p>
        <ul>
          {lesson.takeaways.map((takeaway) => (
            <li key={takeaway}>
              <Check size={15} strokeWidth={2.5} aria-hidden="true" />
              {takeaway}
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}

/* ---------- page ---------- */

function LessonPage() {
  const { slug, lessonId } = useParams()
  const [params, setParams] = useSearchParams()
  const { user } = useAuth()
  const { t, lang } = useT()
  const { getCourse } = useCatalog()
  const course = getCourse(slug)
  const found = course ? getLesson(course, lessonId) : null
  const content = useLessonContent(found?.dbId)
  const lesson = found && content.data ? { ...found, ...content.data } : found

  const progress = useProgress()
  // the exercise brief, only to know whether it is still being written
  const exerciseBrief = useExercise(content.status === 'ready' ? found?.exercise?.dbId : null)
  const { visitLesson, completeLesson, uncompleteLesson, isLessonComplete, getQuizScore, getExercise } = progress
  // a visitor (signed out) in the free lesson: its end offers "Save your progress"
  const visitor = !user
  // finishing the lesson: the lesson-, module- or course-complete screen (or Save your progress)
  const lessonEnd = useLessonEnd(course, found)
  // notes and files: an old ?tab=notes or ?tab=resources link opens the panel
  const [panel, setPanel] = useState(() => stepFromTab(params.get('tab')).panel)
  const [panelTab, setPanelTab] = useState(() => stepFromTab(params.get('tab')).panel || 'notes')
  const stepTop = useRef(null)

  const opened = content.status === 'ready'
  const steps = lesson ? lessonSteps(lesson) : ['watch']
  const asked = params.get('step') || stepFromTab(params.get('tab')).step
  const active = nearestStep(steps, asked)

  const courseSlug = course?.slug
  const key = lesson?.id
  const dbId = lesson?.dbId

  // the "most opened lessons" count, once per opened lesson
  useEffect(() => {
    if (!opened || !dbId) return
    recordLessonView(dbId, Boolean(user))
  }, [opened, dbId, user])

  // the resume point: this lesson AND the step the student is on (part 9)
  useEffect(() => {
    if (!opened || !courseSlug || !key) return
    visitLesson(courseSlug, key, active)
  }, [opened, courseSlug, key, active, visitLesson])

  if (!course || !lesson) {
    return (
      <NotFoundPanel
        title={t('learn.missing.lessonTitle')}
        text={t('learn.missing.lessonText')}
        to={course ? `/courses/${course.slug}` : '/courses'}
        cta={course ? t('learn.missing.backToCourse') : undefined}
      />
    )
  }

  const parts = lessonParts(lesson)
  const exerciseEmpty = exerciseIsEmpty(exerciseBrief)
  const { previous, index, total } = getLessonNeighbours(course, lesson.id)
  const complete = isLessonComplete(course.slug, lesson.id)
  const locked = content.status === 'locked'
  const moduleIndex = course.modules.findIndex((m) => m.id === lesson.moduleId)
  // No video yet: the written lesson is the main content, not an empty video box.
  const noVideo = opened && !videoEmbedUrl(lesson.videoUrl)

  const includes = []
  if (parts.check) includes.push(t('learn.lesson.includeCheck'))
  if (parts.exercise) includes.push(t('learn.lesson.includeExercise'))
  if (parts.resource) includes.push(t('learn.lesson.includeWorksheet'))

  // which steps are behind the student
  const done = {
    watch: complete || steps.indexOf(active) > 0,
    practice: Boolean((lesson.exercise && getExercise(course.slug, lesson.exercise.id)) || (complete && !lesson.exercise)),
    check: Boolean(lesson.quiz && getQuizScore(course.slug, lesson.quiz.id)),
    apply: complete,
  }

  const at = steps.indexOf(active)
  const nextStep = steps[at + 1] || null
  const prevStep = at > 0 ? steps[at - 1] : null
  // what finishing the lesson leads to (this lesson counted as done)
  const end = lessonEnding(course, lesson.id, progress)
  const stepName = (step) => t(`site.home.step.${step}`)
  const forwardLabel = nextStep ? t('learn.go.next', { step: stepName(nextStep) }) : lessonEnd.label

  const setStep = (step) => {
    setParams(step === 'watch' ? {} : { step }, { replace: false })
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    window.requestAnimationFrame(() => stepTop.current?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }))
  }

  const forward = () => (nextStep ? setStep(nextStep) : lessonEnd.finish())
  // in the Knowledge check, the check's own buttons lead; the footer one stays quiet
  const checkLeads = active === 'check' && parts.checkReady

  const openPanel = (tab) => {
    setPanelTab(tab)
    setPanel(tab)
  }

  return (
    <>
      <LearnBar course={course} />
      <div className="lp">
        <main className="lp-main" id="lesson-main">
          {opened ? null : (
            <VideoStage key={lesson.id} lesson={lesson} locked={locked} loading={content.status === 'loading'} />
          )}

          <div className="lp-head">
            <p className="lp-module">{t('learn.lesson.module', { n: moduleIndex + 1, title: lesson.moduleTitle })}</p>
            <h1>{lesson.title}</h1>
            <p className="lp-meta">
              <span>{t('learn.lesson.position', { n: index + 1, total })}</span>
              {lesson.durationMinutes ? <span>{t('common.minutes', { count: lesson.durationMinutes })}</span> : null}
              {includes.length ? <span>{t('learn.lesson.includes', { list: listInWords(includes, lang) })}</span> : null}
              {complete ? (
                <span className="lp-done">
                  <Check size={13} strokeWidth={3} aria-hidden="true" /> {t('learn.lesson.completed')}
                  <button type="button" className="link-btn" onClick={() => uncompleteLesson(course.slug, lesson.id)}>
                    {t('learn.lesson.undo')}
                  </button>
                </span>
              ) : opened ? (
                // marking done without going through every step (Finish also marks it)
                <button type="button" className="link-btn lf-mark" onClick={() => completeLesson(course.slug, lesson.id)}>
                  {t('learn.lesson.markComplete')}
                </button>
              ) : null}
            </p>
            {visitor && opened ? <p className="vz-free">{t('visitor.lesson.free')}</p> : null}
          </div>

          {progress.status === 'error' ? (
            <LoadError error={progress.error} onRetry={progress.reload} fallback="learn.err.progress" className="pt-empty lf-note" />
          ) : null}

          {content.status === 'error' ? (
            <LoadError error={content.error} onRetry={content.reload} fallback="learn.lesson.loadError" className="pt-empty lf-note" />
          ) : null}

          {locked ? <LockedCourse course={course} onUnlocked={content.reload} /> : null}

          {opened ? (
            <>
              <div className="lsteps-row lf-anchor" ref={stepTop}>
                <StepBar steps={steps} active={active} done={done} onChange={setStep} />
                <button type="button" className="lp-panel-open" onClick={() => openPanel(panelTab)} aria-haspopup="dialog">
                  <NotebookPen size={16} aria-hidden="true" />
                  <span>{t('flow.panel.open')}</span>
                </button>
              </div>
              <div className="lpanel lstep" key={active}>
                <p className="lstep-k">
                  {t('flow.steps.of', { n: at + 1, total: steps.length })} · {stepName(active)}
                </p>
                {active === 'watch' ? <WatchStep lesson={lesson} noVideo={noVideo} /> : null}
                {active === 'practice' ? <PracticeStep course={course} lesson={lesson} exerciseEmpty={exerciseEmpty} /> : null}
                {active === 'check' && !parts.checkReady ? (
                  <ComingSoon kicker={t('learn.tab.check')} title={t('learn.soon.checkTitle')} text={t('learn.soon.checkText')} />
                ) : null}
                {active === 'check' && parts.checkReady ? (
                  <KnowledgeCheck
                    key={lesson.quiz.dbId}
                    course={course}
                    quiz={lesson.quiz}
                    continueLabel={forwardLabel}
                    onContinue={forward}
                  />
                ) : null}
                {active === 'apply' ? <ApplyStep lesson={lesson} /> : null}
              </div>
            </>
          ) : null}

          <nav className="lp-foot" aria-label={t('learn.lesson.nav')}>
            {opened && prevStep ? (
              <button type="button" className="btn btn--ghost lp-prev" onClick={() => setStep(prevStep)}>
                <ArrowLeft size={16} aria-hidden="true" />
                <span>
                  <small>{t('common.back')}</small>
                  {stepName(prevStep)}
                </span>
              </button>
            ) : previous ? (
              <Link to={`/courses/${course.slug}/lessons/${previous.id}`} className="btn btn--ghost lp-prev">
                <ArrowLeft size={16} aria-hidden="true" />
                <span>
                  <small>{t('learn.previous')}</small>
                  {previous.title}
                </span>
              </Link>
            ) : (
              <Link to={`/courses/${course.slug}`} className="btn btn--ghost lp-prev">
                <ArrowLeft size={16} aria-hidden="true" />
                <span>
                  <small>{t('common.back')}</small>
                  {t('flow.end.map')}
                </span>
              </Link>
            )}
            {opened ? (
              <button type="button" className={`btn ${checkLeads ? 'btn--ghost' : 'btn--solid'} lf-next`} onClick={forward}>
                <span>{forwardLabel}</span>
                <span className="arw" aria-hidden="true">&rarr;</span>
              </button>
            ) : content.status === 'loading' ? (
              <button type="button" className="btn btn--solid lf-next" disabled>
                {t('common.loading')}
              </button>
            ) : (
              // locked or not loaded: the screen above has the main button; this one stays quiet
              <span className="lf-foot-quiet">
                <Link
                  to={end.after.kind === 'lesson' ? end.after.to : `/courses/${course.slug}`}
                  className="btn btn--ghost lf-next"
                >
                  <span>{end.after.kind === 'lesson' ? stepLabel(end.after, t) : t('learn.lesson.outline')}</span>
                  <span className="arw" aria-hidden="true">&rarr;</span>
                </Link>
              </span>
            )}
          </nav>
        </main>

        <CourseContent course={course} currentLessonId={lesson.id} />
      </div>
      {opened ? (
        <LessonPanel
          open={Boolean(panel)}
          tab={panelTab}
          onTab={setPanelTab}
          onClose={() => setPanel(null)}
          course={course}
          lesson={lesson}
          userId={user?.id}
        />
      ) : null}
      {lessonEnd.screens}
    </>
  )
}

export default LessonPage
