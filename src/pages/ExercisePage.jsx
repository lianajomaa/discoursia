/**
 * PRACTICAL EXERCISE  —  /courses/:slug/lessons/:lessonId/exercise
 *
 * The student writes a response, submits it, and only then sees the model
 * answer. The database enforces that: it hands out the model answer only
 * after their own response is saved. Returning brings the response back.
 */

import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Check } from 'lucide-react'
import { getLesson } from '../lib/courseHelpers'
import { errorKey, useExercise, useExerciseSolution } from '../lib/learning'
import { exerciseIsEmpty, leavesFreeLesson, stepAfterLesson, stepLabel } from '../lib/lessonTools'
import { useAuth } from '../context/AuthContext'
import SaveProgress from '../components/learn/SaveProgress'
import { useCatalog } from '../context/CatalogContext'
import { useProgress } from '../context/ProgressContext'
import LockedCourse from '../components/academy/LockedCourse'
import LearnBar from '../components/learn/LearnBar'
import CourseContent from '../components/learn/CourseContent'
import NotFoundPanel from '../components/learn/NotFoundPanel'
import LoadError from '../components/learn/LoadError'
import Celebration from '../components/learn/Celebration'
import LessonText from '../components/learn/LessonText'
import ComingSoon from '../components/learn/ComingSoon'
import { useT } from '../i18n/index.jsx'

function ExercisePage() {
  const { slug, lessonId } = useParams()
  const navigate = useNavigate()
  const { t, date, num } = useT()
  const { getCourse } = useCatalog()
  const course = getCourse(slug)
  const lesson = course ? getLesson(course, lessonId) : null
  const outline = lesson?.exercise || null

  const progress = useProgress()
  const { saveExercise, getExercise, completeLesson } = progress
  const brief = useExercise(outline?.dbId)
  const saved = outline && course ? getExercise(course.slug, outline.id) : null
  const solution = useExerciseSolution(outline?.dbId, saved?.submittedAt)

  const [draft, setDraft] = useState(null)
  const response = draft ?? saved?.response ?? ''
  const submitted = Boolean(saved)
  const [busy, setBusy] = useState(false)
  const [saveError, setSaveError] = useState('')
  const [celebrate, setCelebrate] = useState(false)
  // a visitor (signed out) in the free lesson: moving on offers "Save your progress"
  const { user } = useAuth()
  const [saving, setSaving] = useState(false)

  if (!course || !lesson || !outline) {
    return (
      <NotFoundPanel
        title={t('learn.missing.exerciseTitle')}
        text={t('learn.missing.exerciseText')}
        to={course ? `/courses/${course.slug}` : '/courses'}
        cta={t('learn.missing.backToCourse')}
      />
    )
  }

  const lessonPath = `/courses/${course.slug}/lessons/${lesson.id}`
  // the one way forward after this exercise
  const step = stepAfterLesson(course, lesson.id, progress)
  // the exercise exists but its brief is still being written: "Coming soon", and on
  const comingSoon = exerciseIsEmpty(brief) && !submitted
  const dirty = draft !== null && draft.trim() !== (saved?.response || '')

  const submit = async (event) => {
    event.preventDefault()
    if (!response.trim()) return
    setBusy(true)
    setSaveError('')
    const { error } = await saveExercise(course.slug, outline.id, response.trim())
    setBusy(false)
    if (error) {
      setSaveError(t(errorKey(error, 'learn.ex.saveError')))
      return
    }
    setDraft(null)
  }

  const visitorEnd = !user && leavesFreeLesson(step)
  const continueOn = () => {
    completeLesson(course.slug, lesson.id)
    if (visitorEnd) {
      setSaving(true)
      return
    }
    if (step.kind === 'certificate' && !step.earned) setCelebrate(true)
    else if (step.kind === 'done') setCelebrate(true)
    else navigate(step.to)
  }

  const modelAnswer = solution.data?.modelAnswer || ''
  const considerations = solution.data?.keyConsiderations || []

  return (
    <>
      <LearnBar course={course} exitLabel={t('learn.bar.exitExercise')} />
      <div className="lp">
        <main className="lp-main" id="lesson-main">
          <Link to={lessonPath} className="lp-backlink">
            <ArrowLeft size={15} aria-hidden="true" /> {t('learn.ex.backTo', { title: lesson.title })}
          </Link>
          <div className="lp-head">
            <p className="lp-module">{t('learn.exTab.kicker')}</p>
            <h1>{outline.title}</h1>
            <p className="lp-meta">
              <span>{lesson.moduleTitle}</span>
              {submitted ? (
                <span className="lp-done">
                  <Check size={13} strokeWidth={3} aria-hidden="true" /> {t('learn.ex.submittedOn', { date: date(saved.submittedAt, 'long') })}
                </span>
              ) : null}
            </p>
          </div>

          {brief.status === 'locked' ? <LockedCourse course={course} what="exercise" onUnlocked={brief.reload} /> : null}
          {brief.status === 'loading' ? <div className="kc kc-note">{t('learn.ex.loading')}</div> : null}
          {brief.status === 'error' ? (
            <LoadError error={brief.error} onRetry={brief.reload} fallback="learn.ex.loadError" />
          ) : null}

          {comingSoon ? (
            <ComingSoon
              kicker={t('learn.exTab.kicker')}
              title={t('learn.soon.exTitle')}
              text={t('learn.soon.exText')}
            />
          ) : null}

          {brief.status === 'ready' && !comingSoon ? (
            <>
              <section className="ex-brief">
                <div className="ex-block">
                  <h2>{t('learn.ex.situation')}</h2>
                  {brief.data.scenario ? <LessonText text={brief.data.scenario} /> : <p>{t('learn.ex.situationMissing')}</p>}
                </div>
                <div className="ex-block">
                  <h2>{t('learn.ex.task')}</h2>
                  {brief.data.task ? <LessonText text={brief.data.task} /> : <p>{t('learn.ex.taskMissing')}</p>}
                </div>
              </section>

              <form className="ex-form" onSubmit={submit}>
                <label htmlFor="exercise-response">{t('learn.ex.response')}</label>
                <textarea
                  id="exercise-response"
                  className="notes-box"
                  dir="auto"
                  value={response}
                  onChange={(e) => setDraft(e.target.value)}
                  maxLength={20000}
                  rows={11}
                  placeholder={t('learn.ex.placeholder')}
                />
                <div className="notes-foot">
                  <span className="notes-status" role="status" aria-live="polite">
                    {saveError ? (
                      <span className="kc-error">{saveError}</span>
                    ) : submitted && !dirty ? (
                      <>
                        <Check size={14} aria-hidden="true" /> {t('learn.status.saved')}
                      </>
                    ) : dirty && submitted ? (
                      t('learn.ex.unsaved')
                    ) : (
                      t('learn.ex.chars', { count: response.trim().length, n: num(response.trim().length) })
                    )}
                  </span>
                  <button type="submit" className={`btn ${submitted ? 'btn--ghost' : 'btn--solid'}`} disabled={!response.trim() || busy || (submitted && !dirty)}>
                    {busy ? t('learn.status.saving') : submitted ? t('learn.ex.saveChanges') : t('learn.ex.submit')}
                  </button>
                </div>
              </form>

              {submitted ? (
                <section className="ex-answer" aria-labelledby="model-answer">
                  <h2 id="model-answer">{t('learn.ex.compare')}</h2>
                  {solution.status === 'loading' ? (
                    <p className="notes-msg">{t('learn.ex.loadingModel')}</p>
                  ) : modelAnswer || considerations.length ? (
                    <>
                      {modelAnswer ? <div className="ex-model"><LessonText text={modelAnswer} /></div> : null}
                      {considerations.length ? (
                        <div className="lov-take">
                          <h3>{t('learn.ex.considerations')}</h3>
                          <ul>
                            {considerations.map((point) => (
                              <li key={point}>
                                <Check size={15} strokeWidth={2.5} aria-hidden="true" />
                                {point}
                              </li>
                            ))}
                          </ul>
                        </div>
                      ) : null}
                    </>
                  ) : (
                    <div className="pt-empty">
                      <p>{t('learn.ex.modelMissing')}</p>
                    </div>
                  )}
                </section>
              ) : (
                <div className="ex-wait">
                  <span aria-hidden="true">{t('learn.ex.waitMark')}</span>
                  <p>{t('learn.ex.wait')}</p>
                </div>
              )}
            </>
          ) : null}

          <nav className="lp-foot" aria-label={t('learn.ex.nav')}>
            <Link to={lessonPath} className="btn btn--ghost lp-prev">
              <ArrowLeft size={16} aria-hidden="true" />
              <span>
                <small>{t('common.back')}</small>
                {lesson.title}
              </span>
            </Link>
            {brief.status === 'ready' ? (
              // before the response is in, moving on is possible but quiet: Submit leads
              <button type="button" className={`btn ${submitted || comingSoon ? 'btn--solid' : 'btn--ghost'} lf-next`} onClick={continueOn}>
                <span>{visitorEnd ? t('visitor.save.next') : stepLabel(step, t)}</span>
                <span className="arw" aria-hidden="true">&rarr;</span>
              </button>
            ) : null}
          </nav>
        </main>
        <CourseContent course={course} currentLessonId={lesson.id} />
      </div>
      {celebrate ? <Celebration course={course} onClose={() => setCelebrate(false)} /> : null}
      {saving ? <SaveProgress course={course} onClose={() => setSaving(false)} /> : null}
    </>
  )
}

export default ExercisePage
