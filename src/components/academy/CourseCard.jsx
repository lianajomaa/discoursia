/**
 * COURSE CARD — home, path pages, the course list and later the dashboard.
 *
 * Reads its numbers from the course object, so a new course added in the
 * database renders correctly with no changes here. The whole card is one link (a real
 * anchor on the title, stretched over the card). Once a learner has started,
 * it shows a progress bar and the label changes to "Continue".
 */

import { Link } from 'react-router-dom'
import { ArrowRight, Award, BookOpen, Clock, GraduationCap } from 'lucide-react'
import { getCourseStats } from '../../lib/courseHelpers'
import { useProgress } from '../../context/ProgressContext'
import { useT } from '../../i18n/index.jsx'

function CourseCard({ course, featured = false }) {
  const { getCourseProgress, isEnrolled } = useProgress()
  const { t } = useT()

  const stats = getCourseStats(course)
  const progress = getCourseProgress(course)
  // Wording follows enrolment; the progress bar follows real progress.
  const enrolled = isEnrolled(course.slug)
  const started = progress.percent > 0

  const meta = [
    { icon: GraduationCap, label: course.level },
    { icon: Clock, label: course.duration.replace('Approximately', 'About') },
    { icon: BookOpen, label: t('site.count.lessons', { count: stats.lessons }) },
    { icon: Award, label: t('site.card.certificate') },
  ]

  return (
    <article className={featured ? 'xcard course course--featured' : 'xcard course'}>
      <div className="top">
        <span className="aud-tag">
          {course.audience === 'students' ? t('site.audience.students') : t('site.audience.professionals')}
        </span>
        <span className="ic" aria-hidden="true">
          <BookOpen size={19} />
        </span>
      </div>

      <h3>
        <Link to={`/courses/${course.slug}`}>{course.title}</Link>
      </h3>
      <p className="desc">{course.description}</p>

      <ul className="meta">
        {meta.map(({ icon: Icon, label }) => (
          <li key={label}>
            <Icon size={15} aria-hidden="true" />
            {label}
          </li>
        ))}
      </ul>

      {started ? (
        <div className="bar">
          <div className="row">
            <span>{t('site.card.complete', { percent: progress.percent })}</span>
            <span>
              {t('site.card.ofTotal', { done: progress.completed, total: progress.total })}
            </span>
          </div>
          <div
            className="track"
            role="progressbar"
            aria-valuenow={progress.percent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={t('site.card.progressAria', { title: course.title })}
          >
            <div className="fill" style={{ width: `${progress.percent}%` }} />
          </div>
        </div>
      ) : null}

      <div className="foot">
        <span>
          {progress.isComplete ? t('journey.card.done') : enrolled ? t('site.card.continue') : t('site.card.view')}
          {enrolled && !progress.isComplete && progress.resumeLesson ? (
            <span className="next"> · {t('site.card.next', { title: progress.resumeLesson.title })}</span>
          ) : null}
        </span>
        <span className="orb" aria-hidden="true">
          <ArrowRight size={16} />
        </span>
      </div>
    </article>
  )
}

export default CourseCard
