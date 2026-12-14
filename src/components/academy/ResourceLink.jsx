/**
 * Download button for a worksheet or workbook in the private "course-files"
 * bucket. A click asks the database for a link valid for 60 seconds; the
 * database only gives one to a learner with access to that resource.
 */

import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Download } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { isNetworkError, resourceDownloadUrl } from '../../lib/learning'
import { useT } from '../../i18n/index.jsx'

// noteClassName: style for "Coming soon" and errors (the lesson pages pass
// their own; the course page keeps the original look)
function ResourceLink({ resource, className = '', noteClassName = 'text-[12px] text-navy/45' }) {
  const { user } = useAuth()
  const { t } = useT()
  const { pathname } = useLocation()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  if (!resource.file) return <span className={noteClassName}>{t('portal.res.soon')}</span>

  if (!user) {
    return (
      <Link to={`/signin?next=${encodeURIComponent(pathname)}`} className={className}>
        <Download size={14} aria-hidden="true" />
        {t('learn.res.signIn')}
      </Link>
    )
  }

  const download = async () => {
    setBusy(true)
    setError('')
    try {
      const url = await resourceDownloadUrl(resource.file)
      window.location.assign(url)
    } catch (failure) {
      // the connection, or (most often) a file that comes with a paid plan
      setError(t(isNetworkError(failure) ? 'learn.err.network' : 'learn.res.paid'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <span className={noteClassName === 'text-[12px] text-navy/45' ? 'inline-flex flex-col items-start gap-1' : 'res-wrap'}>
      <button type="button" onClick={download} disabled={busy} className={className}>
        <Download size={14} aria-hidden="true" />
        {busy ? t('portal.res.preparing') : t('portal.res.download', { type: resource.type })}
      </button>
      {error ? <span className={noteClassName === 'text-[12px] text-navy/45' ? 'text-[12px] text-navy/55' : noteClassName}>{error}</span> : null}
    </span>
  )
}

export default ResourceLink
