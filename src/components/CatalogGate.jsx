/**
 * Holds back pages that need the course catalogue until it has loaded, and
 * shows a clear message with a retry button if it could not be loaded.
 * Used as a layout route in App.jsx.
 */

import { Outlet } from 'react-router-dom'
import { useCatalog } from '../context/CatalogContext'
import { AuthLoading } from './auth/AuthParts'
import { useT } from '../i18n/index.jsx'

export function LoadProblem({ title, onRetry }) {
  const { t } = useT()
  return (
    <section className="band band--paper auth-band">
      <div className="wrap">
        <div className="auth">
          <div className="auth-card">
            <h2>{title ?? t('portal.load.title')}</h2>
            <p className="sub">{t('portal.load.text')}</p>
            {onRetry ? (
              <div className="auth-actions">
                <button type="button" className="btn btn--solid" onClick={onRetry}>
                  {t('common.tryAgain')}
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
  const { t } = useT()
  if (status === 'loading') return <AuthLoading label={t('portal.load.courses')} />
  if (status === 'error') return <LoadProblem title={t('portal.load.coursesTitle')} onRetry={reload} />
  return children ?? <Outlet />
}

export default CatalogGate
