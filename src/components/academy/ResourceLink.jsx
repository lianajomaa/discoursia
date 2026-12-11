/**
 * Download button for a worksheet or workbook in the private "course-files"
 * bucket. A click asks the database for a link valid for 60 seconds; the
 * database only gives one to a learner with access to that resource.
 */

import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Download } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { resourceDownloadUrl } from '../../lib/learning'

function ResourceLink({ resource, className = '' }) {
  const { user } = useAuth()
  const { pathname } = useLocation()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  if (!resource.file) return <span className="text-[12px] text-navy/45">Coming soon</span>

  if (!user) {
    return (
      <Link to={`/signin?next=${encodeURIComponent(pathname)}`} className={className}>
        <Download size={14} aria-hidden="true" />
        Sign in to download
      </Link>
    )
  }

  const download = async () => {
    setBusy(true)
    setError('')
    try {
      const url = await resourceDownloadUrl(resource.file)
      window.location.assign(url)
    } catch {
      setError('Available with a paid plan')
    } finally {
      setBusy(false)
    }
  }

  return (
    <span className="inline-flex flex-col items-start gap-1">
      <button type="button" onClick={download} disabled={busy} className={className}>
        <Download size={14} aria-hidden="true" />
        {busy ? 'Preparing…' : `Download ${resource.type}`}
      </button>
      {error ? <span className="text-[12px] text-navy/55">{error}</span> : null}
    </span>
  )
}

export default ResourceLink
