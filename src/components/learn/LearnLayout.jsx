/**
 * LEARNING LAYOUT — lessons, exercises and the final assessment.
 * No site header or footer: each page shows the slim navy LearnBar, so the
 * lesson has the screen to itself.
 */

import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { useProgress } from '../../context/ProgressContext'

function LearnLayout() {
  const { pathname } = useLocation()
  const { syncError, clearSyncError } = useProgress()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <div className="learn">
      <a className="skip-link" href="#lesson-main">
        Skip to the lesson
      </a>
      <Outlet />
      {syncError ? (
        <div className="toast" role="alert">
          <span>{syncError}</span>
          <button type="button" onClick={clearSyncError} aria-label="Dismiss">
            ×
          </button>
        </div>
      ) : null}
    </div>
  )
}

export default LearnLayout
