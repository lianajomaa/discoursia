/**
 * The slim navy bar at the top of every learning page: back to the course,
 * course progress, and a way out to My learning.
 */

import { Link } from 'react-router-dom'
import { ArrowLeft, LogOut } from 'lucide-react'
import { useProgress } from '../../context/ProgressContext'
import { useAuth } from '../../context/AuthContext'
import { ProgressBar } from '../academy/Progress'
import LanguageSwitch from '../LanguageSwitch'
import { useT } from '../../i18n/index.jsx'

function LearnBar({ course, exitLabel }) {
  const { getCourseProgress } = useProgress()
  const { user } = useAuth()
  const { t } = useT()
  const progress = getCourseProgress(course)
  return (
    <header className="lbar">
      <div className="lbar-in">
        <Link to={`/courses/${course.slug}`} className="lbar-back" data-short={t('learn.bar.short')}>
          <ArrowLeft size={16} aria-hidden="true" />
          <span className="lbar-course">{course.title}</span>
        </Link>
        <div className="lbar-prog">
          <ProgressBar value={progress.percent} tone="dark" label={t('learn.bar.progress')} />
          <span>
            <span className="lbar-steps">{t('learn.bar.steps', { done: progress.completed, total: progress.total })}</span>
            {progress.percent}%
          </span>
        </div>
        <LanguageSwitch tone="dark" className="lbar-lang" />
        {/* a visitor (free lesson) has no My learning yet: back to the course page */}
        <Link to={user ? '/dashboard' : `/courses/${course.slug}`} className="lbar-exit">
          <LogOut size={15} aria-hidden="true" />
          <span>{exitLabel || t('learn.bar.exitLesson')}</span>
        </Link>
      </div>
    </header>
  )
}

export default LearnBar
