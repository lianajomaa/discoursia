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
import ComingSoon from '../components/learn/ComingSoon'
import { useT } from '../i18n/index.jsx'

function AssessmentPage() {
  const { slug } = useParams()
  const { t } = useT()
  const { getCourse } = useCatalog()
  const course = getCourse(slug)
  const { status, submitQuiz, getAssessment, isLessonComplete, hasAccess } = useProgress()
  const [celebrate, setCelebrate] = useState(false)

  if (!course || !course.finalAssessment) {
    return <NotFoundPanel title={t('learn.missing.assessmentTitle')} text={t('learn.missing.assessmentText')} />
  }

  const assessment = course.finalAssessment
  const count = questionCount(assessment)
  const best = getAssessment(course.slug)
  const open = getLessons(course).filter((l) => !isLessonComplete(course.slug, l.id))

  // no questions yet: "Coming soon", with the way on (an open lesson, the certificate, or the course)
  const soonAction =
    open.length > 0
      ? { label: t('learn.go.next', { step: open[0].title }), to: `/courses/${course.slug}/lessons/${open[0].id}` }
      : course.hasCertificate
        ? { label: t('learn.go.next', { step: t('learn.go.certificate') }), to: `/certificate/${course.slug}` }
        : { label: t('learn.missing.backToCourse'), to: `/courses/${course.slug}` }

  const passed = () => {
    if (open.length === 0) setCelebrate(true)
  }

  return (
    <>
      <LearnBar course={course} exitLabel={t('learn.bar.exitAssessment')} />
      <div className="lp">
        <main className="lp-main" id="lesson-main">
          <div className="lp-head">
            <p className="lp-module">{t('learn.finalAssessment')}</p>
            <h1>{assessment.title}</h1>
            {assessment.description ? <p className="lp-lead">{assessment.description}</p> : null}
          </div>

          <dl className="as-facts">
            <div>
              <dt>{t('learn.as.questions')}</dt>
              <dd>{count || '–'}</dd>
            </div>
            <div>
              <dt>{t('learn.as.passMark')}</dt>
              <dd>{assessment.passingScore}%</dd>
            </div>
            <div>
              <dt>{t('learn.as.best')}</dt>
              <dd>{best ? (best.passed ? t('learn.as.bestPassed', { n: best.percentage }) : `${best.percentage}%`) : t('learn.as.notTaken')}</dd>
            </div>
          </dl>

          {open.length > 0 && !best?.passed ? (
            <p className="as-nudge">
              {t('learn.as.nudge', { count: open.length })}{' '}
              <Link to={`/courses/${course.slug}/lessons/${open[0].id}`} className="link-btn">
                {t('learn.as.finishOpen')}
              </Link>
            </p>
          ) : null}

          {status === 'loading' ? (
            <div className="kc kc-note">{t('common.loading')}</div>
          ) : count === 0 ? (
            <ComingSoon
              kicker={t('learn.finalAssessment')}
              title={t('learn.soon.finalTitle')}
              text={t('learn.soon.finalText')}
              action={soonAction}
              primary
            />
          ) : !hasAccess(course.slug) ? (
            <LockedCourse course={course} what="final" />
          ) : (
            <AssessmentQuiz
              key={assessment.dbId}
              quiz={assessment}
              onSubmit={(answers) => submitQuiz(course.slug, assessment.id, answers)}
              onPassed={passed}
              after={
                // one way forward once passed: an open lesson, the certificate, or My learning
                open.length > 0 ? (
                  <Link to={`/courses/${course.slug}/lessons/${open[0].id}`} className="btn btn--solid lf-next">
                    <span>{t('learn.go.next', { step: open[0].title })}</span>
                    <span className="arw" aria-hidden="true">&rarr;</span>
                  </Link>
                ) : course.hasCertificate ? (
                  <Link to={`/certificate/${course.slug}`} className="btn btn--solid lf-next">
                    <span>{t('learn.go.next', { step: t('learn.go.certificate') })}</span>
                    <span className="arw" aria-hidden="true">&rarr;</span>
                  </Link>
                ) : (
                  <Link to="/dashboard" className="btn btn--solid">
                    {t('learn.celebrate.back')}
                    <span className="arw" aria-hidden="true">&rarr;</span>
                  </Link>
                )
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
