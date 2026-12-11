/**
 * The slim navy bar at the top of every learning page: back to the course,
 * course progress, and a way out to My learning.
 */

import { Link } from 'react-router-dom'
import { ArrowLeft, LogOut } from 'lucide-react'
import { useProgress } from '../../context/ProgressContext'
import { ProgressBar } from '../academy/Progress'

function LearnBar({ course, exitLabel = 'Exit lesson' }) {
  const { getCourseProgress } = useProgress()
  const progress = getCourseProgress(course)
  return (
    <header className="lbar">
      <div className="lbar-in">
        <Link to={`/courses/${course.slug}`} className="lbar-back">
          <ArrowLeft size={16} aria-hidden="true" />
          <span className="lbar-course">{course.title}</span>
        </Link>
        <div className="lbar-prog">
          <ProgressBar value={progress.percent} tone="dark" label="Course progress" />
          <span>
            <span className="lbar-steps">
              {progress.completed} of {progress.total} ·{' '}
            </span>
            {progress.percent}%
          </span>
        </div>
        <Link to="/dashboard" className="lbar-exit">
          <LogOut size={15} aria-hidden="true" />
          <span>{exitLabel}</span>
        </Link>
      </div>
    </header>
  )
}

export default LearnBar
