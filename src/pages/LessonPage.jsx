/**
 * LESSON PAGE  —  /courses/:slug/lessons/:lessonId
 * Design: docs/platform-upgrade.md, part 2.
 *
 * Slim navy bar · video stage · title · tabs (Overview, Knowledge check,
 * Exercise, Resources, My notes) · previous / ONE forward button "Next: …"
 * (with a quiet "Mark complete" beside the title) · Course content.
 * A lesson shows the tab of every part it has (lessonParts in
 * src/lib/lessonTools.js), even one still being written: that tab shows a
 * calm "Coming soon" card with the way on, never a blank or hidden tab.
 * The forward button leads into the knowledge check and the exercise
 * while they are still to do and have content, and marks the lesson
 * complete on the way.
 *
 * The outline comes from the catalogue; what is inside a lesson loads only
 * if the database allows it (a preview lesson, or a course the student's
 * plan has unlocked). Otherwise the "paid plan" screen is shown.
 */

import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { ArrowLeft, Check, FileText, PlayCircle } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useCatalog } from '../context/CatalogContext'
import { useProgress } from '../context/ProgressContext'
import { getLesson, getLessonNeighbours, videoEmbedUrl } from '../lib/courseHelpers'
import { useExercise, useLessonContent } from '../lib/learning'
import { exerciseIsEmpty, lessonForward, lessonParts, leavesFreeLesson, recordLessonView, stepLabel } from '../lib/lessonTools'
import LockedCourse from '../components/academy/LockedCourse'
import ResourceLink from '../components/academy/ResourceLink'
import LearnBar from '../components/learn/LearnBar'
import CourseContent from '../components/learn/CourseContent'
import VideoStage from '../components/learn/VideoStage'
import LessonText from '../components/learn/LessonText'
import KnowledgeCheck from '../components/learn/KnowledgeCheck'
import NotesPanel from '../components/learn/NotesPanel'
import Celebration from '../components/learn/Celebration'
import SaveProgress from '../components/learn/SaveProgress'
import NotFoundPanel from '../components/learn/NotFoundPanel'
import LoadError from '../components/learn/LoadError'
import ComingSoon from '../components/learn/ComingSoon'
import { useT } from '../i18n/index.jsx'

/** "a, b and c" in English, "a وb وc" in Arabic. */
function listInWords(items, lang) {
  if (items.length <= 1) return items.join('')
  return new Intl.ListFormat(lang === 'ar' ? 'ar' : 'en-GB', { type: 'conjunction' }).format(items)
}

/* ---------- tabs ---------- */

function Tabs({ tabs, active, onChange }) {
  const { t, isAr } = useT()
  const refs = useRef({})
  const move = (event, index) => {
    // right to left: the next tab is to the left
    const forward = isAr ? 'ArrowLeft' : 'ArrowRight'
    const back = isAr ? 'ArrowRight' : 'ArrowLeft'
    const step = event.key === forward ? 1 : event.key === back ? -1 : 0
    const to = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : index + step
    if (!step && event.key !== 'Home' && event.key !== 'End') return
    event.preventDefault()
    const tab = tabs[(to + tabs.length) % tabs.length]
    onChange(tab.id)
    refs.current[tab.id]?.focus()
  }
  return (
    <div className="ltabs" role="tablist" aria-label={t('learn.tabs.label')}>
      {tabs.map((tab, i) => (
        <button
          key={tab.id}
          ref={(node) => {
            refs.current[tab.id] = node
          }}
          type="button"
          role="tab"
          id={`tab-${tab.id}`}
          aria-selected={active === tab.id}
          aria-controls={`panel-${tab.id}`}
          tabIndex={active === tab.id ? 0 : -1}
          className={active === tab.id ? 'is-on' : ''}
          onClick={() => onChange(tab.id)}
          onKeyDown={(e) => move(e, i)}
        >
          {tab.label}
          {tab.done ? <Check size={13} strokeWidth={3} aria-label={t('learn.state.done')} /> : null}
        </button>
      ))}
    </div>
  )
}

function Overview({ lesson }) {
  const { t } = useT()
  const empty = !lesson.objectives.length && !lesson.intro && !lesson.body && !lesson.takeaways.length
  if (empty) {
    return (
      <div className="pt-empty">
        <p>{t('learn.overview.empty')}</p>
      </div>
    )
  }
  // Introduction, what you will learn, the written lesson, key takeaways
  return (
    <div className="lov">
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
      {lesson.takeaways.length ? (
        <section className="lov-take">
          <h2>{t('learn.overview.takeaways')}</h2>
          <ul>
            {lesson.takeaways.map((takeaway) => (
              <li key={takeaway}>
                <Check size={15} strokeWidth={2.5} aria-hidden="true" />
                {takeaway}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  )
}

function ExerciseTab({ course, lesson, empty, onward }) {
  const { getExercise } = useProgress()
  const { t, date } = useT()
  const saved = getExercise(course.slug, lesson.exercise.id)
  if (empty && !saved) {
    return (
      <ComingSoon
        kicker={t('learn.exTab.kicker')}
        title={lesson.exercise.title || t('learn.soon.exTitle')}
        text={t('learn.soon.exText')}
        action={onward}
      />
    )
  }
  return (
    <div className="lcard">
      <span className="pt-k">{t('learn.exTab.kicker')}</span>
      <h2>{lesson.exercise.title}</h2>
      <p>
        {saved
          ? t('learn.exTab.submitted', { date: date(saved.submittedAt, 'long') })
          : t('learn.exTab.intro')}
      </p>
      <Link to={`/courses/${course.slug}/lessons/${lesson.id}/exercise`} className="btn btn--ghost">
        {saved ? t('learn.exTab.review') : t('learn.exTab.start')}
        <span className="arw">&rarr;</span>
      </Link>
    </div>
  )
}

function ResourcesTab({ resources, onward }) {
  const { t } = useT()
  if (resources.every((resource) => !resource.file)) {
    return (
      <ComingSoon
        kicker={t('learn.tab.resources')}
        title={resources[0]?.title || t('learn.soon.resTitle')}
        text={t('learn.soon.resText')}
        action={onward}
      />
    )
  }
  return (
    <ul className="lres">
      {resources.map((resource) => (
        <li key={resource.id}>
          <span className="lres-ic" aria-hidden="true">
            <FileText size={18} />
          </span>
          <span className="lres-text">
            <strong>{resource.title}</strong>
            <span>{resource.type}</span>
          </span>
          <ResourceLink resource={resource} className="btn btn--ghost" noteClassName="res-note" />
        </li>
      ))}
    </ul>
  )
}

/* ---------- page ---------- */

function LessonPage() {
  const { slug, lessonId } = useParams()
  const navigate = useNavigate()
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
  const [celebrate, setCelebrate] = useState(false)
  // a visitor (signed out) in the free lesson: its end offers "Save your progress"
  const visitor = !user
  const [saving, setSaving] = useState(false)

  const opened = content.status === 'ready'
  const courseSlug = course?.slug
  const key = lesson?.id
  const dbId = lesson?.dbId

  // the resume point and the "most opened lessons" count, once per opened lesson
  useEffect(() => {
    if (!opened || !courseSlug || !key) return
    visitLesson(courseSlug, key)
    recordLessonView(dbId, Boolean(user))
  }, [opened, courseSlug, key, dbId, visitLesson, user])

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

  // Every part this lesson has gets its tab, written or not (My notes always).
  const parts = lessonParts(lesson)
  const exerciseEmpty = exerciseIsEmpty(exerciseBrief)
  const tabs = []
  if (opened) {
    tabs.push({ id: 'overview', label: t('learn.tab.overview') })
    if (parts.check) {
      tabs.push({ id: 'check', label: t('learn.tab.check'), done: Boolean(getQuizScore(course.slug, lesson.quiz.id)?.passed) })
    }
    if (parts.exercise) {
      tabs.push({ id: 'exercise', label: t('learn.tab.exercise'), done: Boolean(getExercise(course.slug, lesson.exercise.id)) })
    }
    if (parts.resource) tabs.push({ id: 'resources', label: t('learn.tab.resources') })
    tabs.push({ id: 'notes', label: t('learn.tab.notes') })
  }

  const asked = params.get('tab')
  const active = tabs.some((tab) => tab.id === asked) ? asked : 'overview'
  const setTab = (id) => setParams(id === 'overview' ? {} : { tab: id }, { replace: true })

  const { previous, next, index, total } = getLessonNeighbours(course, lesson.id)
  const complete = isLessonComplete(course.slug, lesson.id)
  const locked = content.status === 'locked'
  const moduleIndex = course.modules.findIndex((m) => m.id === lesson.moduleId)
  // No video yet: the written lesson is the main content, not an empty video box.
  const noVideo = opened && !videoEmbedUrl(lesson.videoUrl)

  const includes = []
  if (parts.check) includes.push(t('learn.lesson.includeCheck'))
  if (parts.exercise) includes.push(t('learn.lesson.includeExercise'))
  if (parts.resource) includes.push(t('learn.lesson.includeWorksheet'))

  // The one way forward. In the Knowledge check tab it goes past the check.
  const inCheck = active === 'check'
  // A check or exercise still being written is passed by (it shows "Coming soon").
  const step = lessonForward(course, lesson, progress, { skipCheck: inCheck, exerciseEmpty })
  const afterCheck = lessonForward(course, lesson, progress, { skipCheck: true, exerciseEmpty })
  // from inside the exercise tab, "on" means past the exercise
  const afterExercise = lessonForward(course, lesson, progress, { skipCheck: true, exerciseEmpty: true })

  // the button's words: a visitor's way out of the free lesson is "Save your progress"
  const label = (target) => (visitor && leavesFreeLesson(target) ? t('visitor.save.next') : stepLabel(target, t))

  const go = (target) => {
    // the lesson counts as done once the student moves on from it
    if (opened && !complete) completeLesson(course.slug, lesson.id)
    if (visitor && leavesFreeLesson(target)) {
      setSaving(true)
      return
    }
    if (target.kind === 'check') {
      setTab('check')
      const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
      window.requestAnimationFrame(() =>
        document.getElementById('lesson-tabs')?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
      )
      return
    }
    if (target.kind === 'certificate' && target.earned) {
      navigate(target.to)
      return
    }
    if (target.kind === 'certificate' || target.kind === 'done') {
      setCelebrate(true)
      return
    }
    navigate(target.to)
  }

  return (
    <>
      <LearnBar course={course} />
      <div className="lp">
        <main className="lp-main" id="lesson-main">
          {noVideo ? null : (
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
                // marking done without moving on (the forward button also marks it)
                <button type="button" className="link-btn lf-mark" onClick={() => completeLesson(course.slug, lesson.id)}>
                  {t('learn.lesson.markComplete')}
                </button>
              ) : null}
            </p>
            {visitor && opened ? <p className="vz-free">{t('visitor.lesson.free')}</p> : null}
            {noVideo ? (
              <p className="lp-novideo">
                <PlayCircle size={15} aria-hidden="true" />
                {lesson.body ? t('learn.video.soonWritten') : t('learn.video.soon')}
              </p>
            ) : null}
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
              <div id="lesson-tabs" className="lf-anchor">
                <Tabs tabs={tabs} active={active} onChange={setTab} />
              </div>
              <div
                className="lpanel"
                role="tabpanel"
                id={`panel-${active}`}
                aria-labelledby={`tab-${active}`}
                tabIndex={0}
                key={active}
              >
                {active === 'overview' ? <Overview lesson={lesson} /> : null}
                {active === 'notes' ? <NotesPanel course={course} lesson={lesson} userId={user?.id} /> : null}
                {active === 'check' && !parts.checkReady ? (
                  <ComingSoon
                    kicker={t('learn.tab.check')}
                    title={t('learn.soon.checkTitle')}
                    text={t('learn.soon.checkText')}
                    action={{ label: label(afterCheck), onClick: () => go(afterCheck) }}
                  />
                ) : null}
                {active === 'check' && parts.checkReady ? (
                  <KnowledgeCheck
                    key={lesson.quiz.dbId}
                    course={course}
                    quiz={lesson.quiz}
                    continueLabel={label(afterCheck)}
                    onContinue={() => go(afterCheck)}
                  />
                ) : null}
                {active === 'exercise' ? (
                  <ExerciseTab
                    course={course}
                    lesson={lesson}
                    empty={exerciseEmpty}
                    onward={{ label: label(afterExercise), onClick: () => go(afterExercise) }}
                  />
                ) : null}
                {active === 'resources' ? (
                  <ResourcesTab resources={[lesson.resource]} onward={{ label: label(step), onClick: () => go(step) }} />
                ) : null}
              </div>
            </>
          ) : null}

          <nav className="lp-foot" aria-label={t('learn.lesson.nav')}>
            {previous ? (
              <Link to={`/courses/${course.slug}/lessons/${previous.id}`} className="btn btn--ghost lp-prev">
                <ArrowLeft size={16} aria-hidden="true" />
                <span>
                  <small>{t('learn.previous')}</small>
                  {previous.title}
                </span>
              </Link>
            ) : (
              <span />
            )}
            {opened ? (
              // in the Knowledge check the check's own buttons lead; this one stays quiet
              <button type="button" className={`btn ${inCheck && parts.checkReady ? 'btn--ghost' : 'btn--solid'} lf-next`} onClick={() => go(step)}>
                <span>{label(step)}</span>
                <span className="arw" aria-hidden="true">&rarr;</span>
              </button>
            ) : content.status === 'loading' ? (
              <button type="button" className="btn btn--solid lf-next" disabled>
                {t('common.loading')}
              </button>
            ) : (
              // locked or not loaded: the screen above has the main button; these stay quiet
              <span className="lf-foot-quiet">
                {next ? (
                  <Link to={`/courses/${course.slug}/lessons/${next.id}`} className="btn btn--ghost lf-next">
                    <span>{t('learn.go.next', { step: next.title })}</span>
                    <span className="arw" aria-hidden="true">&rarr;</span>
                  </Link>
                ) : (
                  <Link to={`/courses/${course.slug}`} className="btn btn--ghost lf-next">
                    <span>{t('learn.lesson.outline')}</span>
                    <span className="arw" aria-hidden="true">&rarr;</span>
                  </Link>
                )}
              </span>
            )}
          </nav>
        </main>

        <CourseContent course={course} currentLessonId={lesson.id} />
      </div>
      {celebrate ? <Celebration course={course} onClose={() => setCelebrate(false)} /> : null}
      {saving ? <SaveProgress course={course} onClose={() => setSaving(false)} /> : null}
    </>
  )
}

export default LessonPage
