/**
 * FINAL ASSESSMENT  —  /courses/:slug/assessment
 *
 * Every question answered, then submitted at once to submit_quiz, which
 * returns only the score (no question-by-question feedback). It needs
 * course access. Passing it with every lesson done opens the celebration.
 */

import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getLessons, questionCount } from '../lib/courseHelpers'
import { useCatalog } from '../context/CatalogContext'
import { useProgress } from '../context/ProgressContext'
import LockedCourse from '../components/academy/LockedCourse'
import LearnBar from '../components/learn/LearnBar'
import CourseContent from '../components/learn/CourseContent'
import AssessmentQuiz from '../components/learn/AssessmentQuiz'
import Celebration from '../components/learn/Celebration'
import NotFoundPanel from '../components/learn/NotFoundPanel'

function AssessmentPage() {
  const { slug } = useParams()
  const { getCourse } = useCatalog()
  const course = getCourse(slug)
  const { status, submitQuiz, getAssessment, isLessonComplete, hasAccess } = useProgress()
  const [celebrate, setCelebrate] = useState(false)

  if (!course || !course.finalAssessment) {
    return <NotFoundPanel title="Assessment not found" text="This course does not have a final assessment." />
  }

  const assessment = course.finalAssessment
  const count = questionCount(assessment)
  const best = getAssessment(course.slug)
  const open = getLessons(course).filter((l) => !isLessonComplete(course.slug, l.id))

  const passed = () => {
    if (open.length === 0) setCelebrate(true)
  }

  return (
    <>
      <LearnBar course={course} exitLabel="Exit assessment" />
      <div className="lp">
        <main className="lp-main" id="lesson-main">
          <div className="lp-head">
            <p className="lp-module">Final assessment</p>
            <h1>{assessment.title}</h1>
            {assessment.description ? <p className="lp-lead">{assessment.description}</p> : null}
          </div>

          <dl className="as-facts">
            <div>
              <dt>Questions</dt>
              <dd>{count || '–'}</dd>
            </div>
            <div>
              <dt>Pass mark</dt>
              <dd>{assessment.passingScore}%</dd>
            </div>
            <div>
              <dt>Your best</dt>
              <dd>{best ? `${best.percentage}%${best.passed ? ' · passed' : ''}` : 'Not taken yet'}</dd>
            </div>
          </dl>

          {open.length > 0 && !best?.passed ? (
            <p className="as-nudge">
              {open.length === 1 ? 'One lesson is' : `${open.length} lessons are`} still open. You can take the
              assessment now, but the lessons cover what it asks, and the certificate needs every lesson done.
            </p>
          ) : null}

          {status === 'loading' ? (
            <div className="kc kc-note">Loading…</div>
          ) : !hasAccess(course.slug) ? (
            <LockedCourse course={course} what="final assessment" />
          ) : (
            <AssessmentQuiz
              key={assessment.dbId}
              quiz={assessment}
              onSubmit={(answers) => submitQuiz(course.slug, assessment.id, answers)}
              onPassed={passed}
              after={
                best?.passed && open.length === 0 && course.hasCertificate ? (
                  <Link to={`/certificate/${course.slug}`} className="btn btn--solid">
                    Get your certificate<span className="arw">&rarr;</span>
                  </Link>
                ) : best?.passed && open.length > 0 ? (
                  <Link to={`/courses/${course.slug}/lessons/${open[0].id}`} className="btn btn--solid">
                    Finish the open lessons<span className="arw">&rarr;</span>
                  </Link>
                ) : null
              }
            />
          )}
        </main>
        <CourseContent course={course} current="assessment" />
      </div>
      {celebrate ? <Celebration course={course} onClose={() => setCelebrate(false)} /> : null}
    </>
  )
}

export default AssessmentPage
