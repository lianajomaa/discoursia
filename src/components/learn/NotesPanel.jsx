/**
 * MY NOTES — a private note for this lesson. It saves itself a moment
 * after typing stops. "Download my notes" gives every note in the course
 * as one text file. The database lets only the writer read a note.
 */

import { useState } from 'react'
import { Check, Download, Lock } from 'lucide-react'
import { downloadCourseNotes, useLessonNote } from '../../lib/lessonTools'

function NotesPanel({ course, lesson, userId }) {
  const note = useLessonNote(userId, lesson.dbId)
  const [download, setDownload] = useState({ busy: false, message: '' })

  const save = async () => {
    setDownload({ busy: true, message: '' })
    try {
      const count = await downloadCourseNotes(course, userId)
      setDownload({ busy: false, message: count ? '' : 'You have no notes in this course yet.' })
    } catch {
      setDownload({ busy: false, message: 'Your notes could not be downloaded. Please try again.' })
    }
  }

  const status = {
    loading: 'Loading…',
    saving: 'Saving…',
    saved: (
      <>
        <Check size={14} aria-hidden="true" /> Saved
      </>
    ),
    error: (
      <>
        Not saved.{' '}
        <button type="button" className="link-btn" onClick={note.retry}>
          Try again
        </button>
      </>
    ),
    idle: note.body ? 'Saves automatically' : '',
  }[note.status]

  return (
    <div className="notes">
      <div className="notes-head">
        <label htmlFor={`note-${lesson.id}`}>Your notes for this lesson</label>
        <span className="notes-private">
          <Lock size={13} aria-hidden="true" /> Only you can see it
        </span>
      </div>
      <textarea
        id={`note-${lesson.id}`}
        className="notes-box"
        value={note.body}
        onChange={(e) => note.change(e.target.value)}
        disabled={note.status === 'loading'}
        maxLength={20000}
        rows={9}
        placeholder="Key ideas, questions, examples from your own work…"
      />
      <div className="notes-foot">
        <span className={`notes-status is-${note.status}`} role="status" aria-live="polite">
          {status}
        </span>
        <button type="button" className="btn btn--ghost" onClick={save} disabled={download.busy}>
          <Download size={15} aria-hidden="true" />
          {download.busy ? 'Preparing…' : 'Download my notes'}
        </button>
      </div>
      {download.message ? <p className="notes-msg">{download.message}</p> : null}
    </div>
  )
}

export default NotesPanel
