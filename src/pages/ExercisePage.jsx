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
import { getLesson, getLessonNeighbours, questionCount } from '../lib/courseHelpers'
import { useExercise, useExerciseSolution } from '../lib/learning'
import { useCatalog } from '../context/CatalogContext'
import { useProgress } from '../context/ProgressContext'
import LockedCourse from '../components/academy/LockedCourse'
import LearnBar from '../components/learn/LearnBar'
import CourseContent from '../components/learn/CourseContent'
import NotFoundPanel from '../components/learn/NotFoundPanel'

const longDate = (iso) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })

function ExercisePage() {
  const { slug, lessonId } = useParams()
  const navigate = useNavigate()
  const { getCourse } = useCatalog()
  const course = getCourse(slug)
  const lesson = course ? getLesson(course, lessonId) : null
  const outline = lesson?.exercise || null

  const { saveExercise, getExercise, completeLesson, getAssessment } = useProgress()
  const brief = useExercise(outline?.dbId)
  const saved = outline && course ? getExercise(course.slug, outline.id) : null
  const solution = useExerciseSolution(outline?.dbId, saved?.submittedAt)

  const [draft, setDraft] = useState(null)
  const response = draft ?? saved?.response ?? ''
  const submitted = Boolean(saved)
  const [busy, setBusy] = useState(false)
  const [saveError, setSaveError] = useState('')

  if (!course || !lesson || !outline) {
    return (
      <NotFoundPanel
        title="Exercise not found"
        text="This lesson does not have a practical exercise."
        to={course ? `/courses/${course.slug}` : '/courses'}
        cta="Back to the course"
      />
    )
  }

  const { next } = getLessonNeighbours(course, lesson.id)
  const lessonPath = `/courses/${course.slug}/lessons/${lesson.id}`
  const final = course.finalAssessment && questionCount(course.finalAssessment) > 0
  const dirty = draft !== null && draft.trim() !== (saved?.response || '')

  const submit = async (event) => {
    event.preventDefault()
    if (!response.trim()) return
    setBusy(true)
    setSaveError('')
    const { error } = await saveExercise(course.slug, outline.id, response.trim())
    setBusy(false)
    if (error) {
      setSaveError('Your response could not be saved. Please try again.')
      return
    }
    setDraft(null)
  }

  const continueOn = () => {
    completeLesson(course.slug, lesson.id)
    if (next) navigate(`/courses/${course.slug}/lessons/${next.id}`)
    else if (final && !getAssessment(course.slug)?.passed) navigate(`/courses/${course.slug}/assessment`)
    else navigate(lessonPath)
  }

  const modelAnswer = solution.data?.modelAnswer || ''
  const considerations = solution.data?.keyConsiderations || []

  return (
    <>
      <LearnBar course={course} exitLabel="Exit exercise" />
      <div className="lp">
        <main className="lp-main" id="lesson-main">
          <Link to={lessonPath} className="lp-backlink">
            <ArrowLeft size={15} aria-hidden="true" /> Back to the lesson: {lesson.title}
          </Link>
          <div className="lp-head">
            <p className="lp-module">Practical exercise</p>
            <h1>{outline.title}</h1>
            <p className="lp-meta">
              <span>{lesson.moduleTitle}</span>
              {submitted ? (
                <span className="lp-done">
                  <Check size={13} strokeWidth={3} aria-hidden="true" /> Submitted {longDate(saved.submittedAt)}
                </span>
              ) : null}
            </p>
          </div>

          {brief.status === 'locked' ? <LockedCourse course={course} what="exercise" onUnlocked={brief.reload} /> : null}
          {brief.status === 'loading' ? <div className="kc kc-note">Loading the exercise…</div> : null}
          {brief.status === 'error' ? (
            <div className="kc kc-note">
              The exercise could not be loaded.{' '}
              <button type="button" className="link-btn" onClick={brief.reload}>
                Try again
              </button>
            </div>
          ) : null}

          {brief.status === 'ready' ? (
            <>
              <section className="ex-brief">
                <div className="ex-block">
                  <h2>The situation</h2>
                  <p>{brief.data.scenario || 'The scenario for this exercise is being written.'}</p>
                </div>
                <div className="ex-block">
                  <h2>Your task</h2>
                  <p>{brief.data.task || 'The instructions for this exercise are being written.'}</p>
                </div>
              </section>

              <form className="ex-form" onSubmit={submit}>
                <label htmlFor="exercise-response">Your response</label>
                <textarea
                  id="exercise-response"
                  className="notes-box"
                  value={response}
                  onChange={(e) => setDraft(e.target.value)}
                  maxLength={20000}
                  rows={11}
                  placeholder="Write your answer here…"
                />
                <div className="notes-foot">
                  <span className="notes-status" role="status" aria-live="polite">
                    {saveError ? (
                      <span className="kc-error">{saveError}</span>
                    ) : submitted && !dirty ? (
                      <>
                        <Check size={14} aria-hidden="true" /> Saved
                      </>
                    ) : dirty && submitted ? (
                      'You have changes that are not saved'
                    ) : (
                      `${response.trim().length} characters`
                    )}
                  </span>
                  <button type="submit" className="btn btn--solid" disabled={!response.trim() || busy || (submitted && !dirty)}>
                    {busy ? 'Saving…' : submitted ? 'Save changes' : 'Submit my response'}
                  </button>
                </div>
              </form>

              {submitted ? (
                <section className="ex-answer" aria-labelledby="model-answer">
                  <h2 id="model-answer">Compare with the model answer</h2>
                  {solution.status === 'loading' ? (
                    <p className="notes-msg">Loading the model answer…</p>
                  ) : modelAnswer || considerations.length ? (
                    <>
                      {modelAnswer ? <div className="ex-model">{modelAnswer}</div> : null}
                      {considerations.length ? (
                        <div className="lov-take">
                          <h3>Key considerations</h3>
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
                      <p>A model answer for this exercise is being written. Your response is saved.</p>
                    </div>
                  )}
                </section>
              ) : (
                <div className="ex-wait">
                  <span aria-hidden="true">?</span>
                  <p>The model answer appears here once you submit your own. Give it a real try first: that is where the learning happens.</p>
                </div>
              )}
            </>
          ) : null}

          <nav className="lp-foot" aria-label="Exercise navigation">
            <Link to={lessonPath} className="btn btn--ghost lp-prev">
              <ArrowLeft size={16} aria-hidden="true" />
              <span>
                <small>Back</small>
                {lesson.title}
              </span>
            </Link>
            {submitted ? (
              <button type="button" className="btn btn--solid" onClick={continueOn}>
                {next ? 'Next lesson' : final ? 'Go to the final assessment' : 'Back to the lesson'}
                <span className="arw">&rarr;</span>
              </button>
            ) : (
              <span />
            )}
          </nav>
        </main>
        <CourseContent course={course} currentLessonId={lesson.id} />
      </div>
    </>
  )
}

export default ExercisePage
