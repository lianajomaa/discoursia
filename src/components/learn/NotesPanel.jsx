/**
 * MY NOTES — a private note for this lesson. It saves itself a moment
 * after typing stops. "Download my notes" gives every note in the course
 * as one text file. The database lets only the writer read a note.
 */

import { useState } from 'react'
import { Check, Download, Lock } from 'lucide-react'
import { downloadCourseNotes, useLessonNote, useVisitorNote } from '../../lib/lessonTools'
import { errorKey } from '../../lib/learning'
import { useT } from '../../i18n/index.jsx'

function NotesPanel({ course, lesson, userId }) {
  const { t } = useT()
  const accountNote = useLessonNote(userId, lesson.dbId)
  // a visitor in the free lesson: the note stays in this browser until sign-up
  const visitorNote = useVisitorNote(lesson.dbId)
  const note = userId ? accountNote : visitorNote
  const [download, setDownload] = useState({ busy: false, message: '' })

  const save = async () => {
    setDownload({ busy: true, message: '' })
    try {
      const count = await downloadCourseNotes(course, userId)
      setDownload({ busy: false, message: count ? '' : t('learn.notes.none') })
    } catch (failure) {
      setDownload({ busy: false, message: t(errorKey(failure, 'learn.notes.downloadError')) })
    }
  }

  const status = {
    loading: t('common.loading'),
    saving: t('learn.status.saving'),
    saved: (
      <>
        <Check size={14} aria-hidden="true" /> {t('learn.status.saved')}
      </>
    ),
    error: (
      <>
        {t('learn.notes.notSaved')}{' '}
        <button type="button" className="link-btn" onClick={note.retry}>
          {t('common.tryAgain')}
        </button>
      </>
    ),
    loadError: (
      <>
        {t('learn.notes.loadError')}{' '}
        <button type="button" className="link-btn" onClick={note.retry}>
          {t('common.tryAgain')}
        </button>
      </>
    ),
    idle: note.body ? t('learn.notes.auto') : '',
  }[note.status]

  return (
    <div className="notes">
      <div className="notes-head">
        <label htmlFor={`note-${lesson.id}`}>{t('learn.notes.label')}</label>
        <span className="notes-private">
          <Lock size={13} aria-hidden="true" /> {userId ? t('learn.notes.private') : t('visitor.notes.private')}
        </span>
      </div>
      <textarea
        id={`note-${lesson.id}`}
        className="notes-box"
        dir="auto"
        value={note.body}
        onChange={(e) => note.change(e.target.value)}
        disabled={note.status === 'loading' || note.status === 'loadError'}
        maxLength={20000}
        rows={9}
        placeholder={t('learn.notes.placeholder')}
      />
      <div className="notes-foot">
        <span className={`notes-status is-${note.status}`} role="status" aria-live="polite">
          {status}
        </span>
        <button type="button" className="btn btn--ghost" onClick={save} disabled={download.busy}>
          <Download size={15} aria-hidden="true" />
          {download.busy ? t('learn.notes.preparing') : t('learn.notes.download')}
        </button>
      </div>
      {download.message ? <p className="notes-msg">{download.message}</p> : null}
    </div>
  )
}

export default NotesPanel
