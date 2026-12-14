/**
 * LESSON PAGE  —  /courses/:slug/lessons/:lessonId
 * Design: docs/platform-upgrade.md, part 2.
 *
 * Slim navy bar · video stage · title · tabs (Overview, Knowledge check,
 * Exercise, Resources, My notes; a tab the lesson does not have is hidden)
 * · previous / ONE forward button "Next: …" · Course content.
 * The forward button leads into the knowledge check and the exercise
 * while they are still to do (lessonForward in src/lib/lessonTools.js),
 * and marks the lesson complete on the way.
 *
 * The outline comes from the catalogue; what is inside a lesson loads only
 * if the database allows it (a preview lesson, or a course the student's
 * plan has unlocked). Otherwise the "paid plan" screen is shown.
 */

import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { ArrowLeft, Check, FileText } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useCatalog } from '../context/CatalogContext'
import { useProgress } from '../context/ProgressContext'
import { getLesson, getLessonNeighbours, questionCount } from '../lib/courseHelpers'
import { useLessonContent } from '../lib/learning'
import { lessonForward, recordLessonView, stepLabel } from '../lib/lessonTools'
import LockedCourse from '../components/academy/LockedCourse'
import ResourceLink from '../components/academy/ResourceLink'
import LearnBar from '../components/learn/LearnBar'
import CourseContent from '../components/learn/CourseContent'
import VideoStage from '../components/learn/VideoStage'
import KnowledgeCheck from '../components/learn/KnowledgeCheck'
import NotesPanel from '../components/learn/NotesPanel'
import Celebration from '../components/learn/Celebration'
import NotFoundPanel from '../components/learn/NotFoundPanel'
import LoadError from '../components/learn/LoadError'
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
  const empty = !lesson.objectives.length && !lesson.intro && !lesson.takeaways.length
  if (empty) {
    return (
      <div className="pt-empty">
        <p>{t('learn.overview.empty')}</p>
      </div>
    )
  }
  return (
    <div className="lov">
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
      {lesson.intro ? <p className="lov-intro">{lesson.intro}</p> : null}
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

function ExerciseTab({ course, lesson }) {
  const { getExercise } = useProgress()
  const { t, date } = useT()
  const saved = getExercise(course.slug, lesson.exercise.id)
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

function ResourcesTab({ resources }) {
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
  const { visitLesson, completeLesson, uncompleteLesson, isLessonComplete, getQuizScore, getExercise } = progress
  const [celebrate, setCelebrate] = useState(false)

  const opened = content.status === 'ready'
  const courseSlug = course?.slug
  const key = lesson?.id
  const dbId = lesson?.dbId

  // the resume point and the "most opened lessons" count, once per opened lesson
  useEffect(() => {
    if (!opened || !courseSlug || !key) return
    visitLesson(courseSlug, key)
    recordLessonView(dbId)
  }, [opened, courseSlug, key, dbId, visitLesson])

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

  // Only the tabs this lesson really has (My notes always).
  const hasCheck = Boolean(lesson.quiz && questionCount(lesson.quiz) > 0)
  const hasResource = Boolean(lesson.resource?.file)
  const tabs = []
  if (opened) {
    tabs.push({ id: 'overview', label: t('learn.tab.overview') })
    if (hasCheck) {
      tabs.push({ id: 'check', label: t('learn.tab.check'), done: Boolean(getQuizScore(course.slug, lesson.quiz.id)?.passed) })
    }
    if (lesson.exercise) {
      tabs.push({ id: 'exercise', label: t('learn.tab.exercise'), done: Boolean(getExercise(course.slug, lesson.exercise.id)) })
    }
    if (hasResource) tabs.push({ id: 'resources', label: t('learn.tab.resources') })
    tabs.push({ id: 'notes', label: t('learn.tab.notes') })
  }

  const asked = params.get('tab')
  const active = tabs.some((tab) => tab.id === asked) ? asked : 'overview'
  const setTab = (id) => setParams(id === 'overview' ? {} : { tab: id }, { replace: true })

  const { previous, index, total } = getLessonNeighbours(course, lesson.id)
  const complete = isLessonComplete(course.slug, lesson.id)
  const locked = content.status === 'locked'
  const moduleIndex = course.modules.findIndex((m) => m.id === lesson.moduleId)

  const includes = []
  if (hasCheck) includes.push(t('learn.lesson.includeCheck'))
  if (lesson.exercise) includes.push(t('learn.lesson.includeExercise'))
  if (hasResource) includes.push(t('learn.lesson.includeWorksheet'))

  // The one way forward. In the Knowledge check tab it goes past the check.
  const inCheck = active === 'check'
  const step = lessonForward(course, lesson, progress, { skipCheck: inCheck })
  const afterCheck = lessonForward(course, lesson, progress, { skipCheck: true })

  const go = (target) => {
    // the lesson counts as done once the student moves on from it
    if (opened && !complete) completeLesson(course.slug, lesson.id)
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
          <VideoStage key={lesson.id} lesson={lesson} locked={locked} loading={content.status === 'loading'} />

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
              ) : null}
            </p>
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
                {active === 'check' ? (
                  <KnowledgeCheck
                    key={lesson.quiz.dbId}
                    course={course}
                    quiz={lesson.quiz}
                    continueLabel={stepLabel(afterCheck, t)}
                    onContinue={() => go(afterCheck)}
                  />
                ) : null}
                {active === 'exercise' ? <ExerciseTab course={course} lesson={lesson} /> : null}
                {active === 'resources' ? <ResourcesTab resources={[lesson.resource]} /> : null}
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
              <button type="button" className={`btn ${inCheck ? 'btn--ghost' : 'btn--solid'} lf-next`} onClick={() => go(step)}>
                <span>{stepLabel(step, t)}</span>
                <span className="arw" aria-hidden="true">&rarr;</span>
              </button>
            ) : content.status === 'loading' ? (
              <button type="button" className="btn btn--solid lf-next" disabled>
                {t('common.loading')}
              </button>
            ) : null}
          </nav>
        </main>

        <CourseContent course={course} currentLessonId={lesson.id} />
      </div>
      {celebrate ? <Celebration course={course} onClose={() => setCelebrate(false)} /> : null}
    </>
  )
}

export default LessonPage
