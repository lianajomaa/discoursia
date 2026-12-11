/**
 * Holds back pages that need the course catalogue until it has loaded, and
 * shows a clear message with a retry button if it could not be loaded.
 * Used as a layout route in App.jsx.
 */

import { Outlet } from 'react-router-dom'
import { useCatalog } from '../context/CatalogContext'
import { AuthLoading } from './auth/AuthParts'

export function LoadProblem({ title = 'We could not load this page.', onRetry }) {
  return (
    <section className="band band--paper auth-band">
      <div className="wrap">
        <div className="auth">
          <div className="auth-card">
            <h2>{title}</h2>
            <p className="sub">
              Please check your internet connection and try again. If it keeps happening,
              we are probably already on it.
            </p>
            {onRetry ? (
              <div className="auth-actions">
                <button type="button" className="btn btn--solid" onClick={onRetry}>
                  Try again
                </button>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  )
}

function CatalogGate({ children }) {
  const { status, reload } = useCatalog()
  if (status === 'loading') return <AuthLoading label="Loading courses…" />
  if (status === 'error') return <LoadProblem title="We could not load the courses." onRetry={reload} />
  return children ?? <Outlet />
}

export default CatalogGate
