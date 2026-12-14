/**
 * Something did not load: say so in plain words (the connection, or "try
 * again in a moment") and offer Try again. Never shows the raw error.
 */

import { errorKey } from '../../lib/learning'
import { useT } from '../../i18n/index.jsx'

function LoadError({ error, onRetry, fallback = 'learn.err.load', className = 'kc kc-note' }) {
  const { t } = useT()
  return (
    <div className={className} role="alert">
      {t(errorKey(error, fallback))}{' '}
      {onRetry ? (
        <button type="button" className="link-btn" onClick={onRetry}>
          {t('common.tryAgain')}
        </button>
      ) : null}
    </div>
  )
}

export default LoadError
