/**
 * NOTES AND FILES (part 9) — a side panel open at every step of a lesson.
 * What used to be the "My notes" and "Resources" tabs: the student's private
 * note (NotesPanel, saved automatically) and the lesson's worksheet plus the
 * course files. A drawer from the side on every screen size, so the lesson
 * keeps its width; Escape or the scrim closes it and focus returns.
 * Part 10: "Ask about this lesson" (signed-in students) opens the Help
 * form with this lesson attached (/help?lesson=<lesson uuid>#message).
 */

import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { FileText, X } from 'lucide-react'
import ResourceLink from '../academy/ResourceLink'
import NotesPanel from './NotesPanel'
import { useT } from '../../i18n/index.jsx'

function FileList({ files }) {
  const { t } = useT()
  if (!files.length) return <p className="lp-panel-empty">{t('flow.panel.noFiles')}</p>
  return (
    <ul className="lres lp-panel-files">
      {files.map((resource) => (
        <li key={resource.id}>
          <span className="lres-ic" aria-hidden="true">
            <FileText size={18} />
          </span>
          <span className="lres-text">
            <strong>{resource.title}</strong>
            <span>{resource.type}</span>
          </span>
          <ResourceLink resource={resource} className="btn btn--ghost" noteClassName="res-note" />
        </li>
      ))}
    </ul>
  )
}

function LessonPanel({ open, tab, onTab, onClose, course, lesson, userId }) {
  const { t } = useT()
  const closeRef = useRef(null)
  const closeFn = useRef(onClose)
  useEffect(() => {
    closeFn.current = onClose
  })

  useEffect(() => {
    if (!open) return undefined
    const opener = document.activeElement
    closeRef.current?.focus()
    const onKey = (event) => {
      if (event.key === 'Escape') closeFn.current()
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
      if (opener && typeof opener.focus === 'function') opener.focus()
    }
  }, [open])

  if (!open) return null
  const lessonFiles = lesson.resource ? [lesson.resource] : []
  const courseFiles = course.resources || []
  const tabs = [
    { id: 'notes', label: t('learn.tab.notes') },
    { id: 'files', label: t('flow.panel.files') },
  ]

  return (
    <div className="cc-drawer lp-panel" role="dialog" aria-modal="true" aria-labelledby="lp-panel-h">
      <button type="button" className="cc-scrim" aria-label={t('common.close')} tabIndex={-1} onClick={onClose} />
      <div className="cc-panel lp-panel-in">
        <div className="cc-panel-top">
          <div className="cc-head">
            <h2 id="lp-panel-h">{t('flow.panel.title')}</h2>
          </div>
          <button type="button" ref={closeRef} className="cc-close" onClick={onClose} aria-label={t('flow.panel.close')}>
            <X size={18} />
          </button>
        </div>
        <div className="lp-panel-tabs" role="tablist" aria-label={t('flow.panel.title')}>
          {tabs.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              id={`lp-panel-tab-${item.id}`}
              aria-selected={tab === item.id}
              aria-controls={`lp-panel-${item.id}`}
              className={tab === item.id ? 'is-on' : ''}
              onClick={() => onTab(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
        <div className="lp-panel-body" role="tabpanel" id={`lp-panel-${tab}`} aria-labelledby={`lp-panel-tab-${tab}`}>
          {tab === 'notes' ? (
            <NotesPanel course={course} lesson={lesson} userId={userId} />
          ) : (
            <>
              <h3 className="lp-panel-h3">{t('flow.panel.lessonFiles')}</h3>
              <FileList files={lessonFiles} />
              {courseFiles.length ? (
                <>
                  <h3 className="lp-panel-h3">{t('flow.panel.courseFiles')}</h3>
                  <FileList files={courseFiles} />
                </>
              ) : null}
            </>
          )}
        </div>
        {userId && lesson.dbId ? (
          <div className="hp-ask">
            <h3>{t('help.panel.h')}</h3>
            <p>{t('help.panel.text')}</p>
            <Link className="btn btn--ghost btn--sm" to={`/help?lesson=${lesson.dbId}#message`}>
              {t('help.panel.ask')}
              <span className="arw" aria-hidden="true">&rarr;</span>
            </Link>
          </div>
        ) : null}
      </div>
    </div>
  )
}

export default LessonPanel
