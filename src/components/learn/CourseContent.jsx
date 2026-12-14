/**
 * COURSE CONTENT — every module and lesson with its state, then a dark card
 * for the final assessment and the certificate.
 *   tick = done · ring = the page you are on · empty = not started · lock
 * On a phone it is a "Course content" button that opens a panel.
 */

import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Award, Check, ChevronRight, ListOrdered, Lock, X } from 'lucide-react'
import { useProgress } from '../../context/ProgressContext'
import { finalParts, lessonParts } from '../../lib/lessonTools'
import { useT } from '../../i18n/index.jsx'

/**
 * Dictionary keys of the tags a lesson shows: every part it has, even one
 * still being written (the lesson page then shows "Coming soon").
 */
function lessonTags(lesson) {
  const parts = lessonParts(lesson)
  const tags = []
  if (parts.check) tags.push('learn.tag.check')
  if (parts.exercise) tags.push('learn.tag.exercise')
  if (parts.resource) tags.push('learn.tag.worksheet')
  return tags
}

function ContentList({ course, currentLessonId, current, onNavigate }) {
  const { isLessonComplete, getAssessment, getCertificate, getCourseProgress, hasAccess } = useProgress()
  const { t } = useT()
  const open = hasAccess(course.slug)
  // the final assessment is always listed when the course has one; without questions it reads "Coming soon"
  const finalState = finalParts(course)
  const final = finalState.listed ? course.finalAssessment : null
  const passed = Boolean(getAssessment(course.slug)?.passed)
  const certificate = getCertificate(course.slug)
  const progress = getCourseProgress(course)
  const numbers = new Map(course.modules.flatMap((m) => m.lessons).map((l, i) => [l.id, i + 1]))

  return (
    <div className="cc-list">
      {course.modules.map((module, moduleIndex) => (
        <section key={module.id} className="cc-mod" aria-labelledby={`cc-mod-${module.id}`}>
          <p className="cc-mod-k">{t('learn.cc.module', { n: moduleIndex + 1 })}</p>
          <h3 className="cc-mod-t" id={`cc-mod-${module.id}`}>
            {module.title}
          </h3>
          <ol>
            {module.lessons.map((lesson) => {
              const done = isLessonComplete(course.slug, lesson.id)
              const here = lesson.id === currentLessonId
              const locked = !open && !lesson.isPreview
              const state = done ? 'done' : here ? 'here' : locked ? 'locked' : 'todo'
              const tags = lessonTags(lesson)
              return (
                <li key={lesson.id}>
                  <Link
                    to={`/courses/${course.slug}/lessons/${lesson.id}`}
                    onClick={onNavigate}
                    className={`cc-lesson is-${state}${here ? ' is-current' : ''}`}
                    aria-current={here ? 'page' : undefined}
                  >
                    <span className="cc-st" aria-hidden="true">
                      {done ? <Check size={11} strokeWidth={3} /> : locked ? <Lock size={11} /> : null}
                    </span>
                    <span className="cc-body">
                      <span className="cc-title">
                        <span className="cc-num">{numbers.get(lesson.id)}.</span> {lesson.title}
                      </span>
                      <span className="cc-meta">
                        {lesson.durationMinutes ? <span>{t('common.minutes', { count: lesson.durationMinutes })}</span> : null}
                        {tags.map((tag) => (
                          <span key={tag} className="cc-tag">
                            {t(tag)}
                          </span>
                        ))}
                        {lesson.isPreview && !open ? <span className="cc-tag is-free">{t('learn.tag.free')}</span> : null}
                      </span>
                      <span className="sr-only">
                        {done ? ` ${t('learn.state.done')}` : here ? ` ${t('learn.state.here')}` : locked ? ` ${t('learn.state.locked')}` : ''}
                      </span>
                    </span>
                  </Link>
                </li>
              )
            })}
          </ol>
        </section>
      ))}

      {final || course.hasCertificate ? (
        <div className="cc-final">
          {final ? (
            <Link
              to={`/courses/${course.slug}/assessment`}
              onClick={onNavigate}
              className={`cc-final-row${current === 'assessment' ? ' is-current' : ''}`}
              aria-current={current === 'assessment' ? 'page' : undefined}
            >
              <span className={`cc-final-st${passed ? ' is-done' : ''}`} aria-hidden="true">
                {passed ? <Check size={12} strokeWidth={3} /> : !open ? <Lock size={11} /> : null}
              </span>
              <span>
                <strong>{t('learn.finalAssessment')}</strong>
                <span>
                  {passed
                    ? t('learn.result.passed')
                    : finalState.ready
                      ? t('learn.cc.passMark', { n: final.passingScore })
                      : t('learn.soon.short')}
                </span>
              </span>
              <ChevronRight size={16} aria-hidden="true" />
            </Link>
          ) : null}
          {course.hasCertificate ? (
            <Link to={`/certificate/${course.slug}`} onClick={onNavigate} className="cc-final-row">
              <span className={`cc-final-st${certificate ? ' is-done' : ''}`} aria-hidden="true">
                {certificate ? <Check size={12} strokeWidth={3} /> : <Award size={12} />}
              </span>
              <span>
                <strong>{t('learn.cc.certificate')}</strong>
                <span>
                  {certificate ? t('learn.cc.earned') : progress.isComplete ? t('learn.cc.ready') : t('learn.cc.whenDone')}
                </span>
              </span>
              <ChevronRight size={16} aria-hidden="true" />
            </Link>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}

function CourseContent({ course, currentLessonId = null, current = null }) {
  const { getCourseProgress } = useProgress()
  const { t } = useT()
  const progress = getCourseProgress(course)
  const [open, setOpen] = useState(false)
  const closeRef = useRef(null)
  const openerRef = useRef(null)

  useEffect(() => {
    if (!open) return undefined
    const opener = openerRef.current
    closeRef.current?.focus()
    const onKey = (event) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
      opener?.focus()
    }
  }, [open])

  const head = (
    <div className="cc-head">
      <h2>{t('learn.cc.title')}</h2>
      <span>{t('learn.cc.progress', { done: progress.completed, total: progress.total })}</span>
    </div>
  )

  return (
    <>
      <aside className="cc cc--rail" aria-label={t('learn.cc.title')}>
        {head}
        <ContentList course={course} currentLessonId={currentLessonId} current={current} />
      </aside>

      <button
        type="button"
        ref={openerRef}
        className="cc-open"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-expanded={open}
      >
        <ListOrdered size={17} aria-hidden="true" />
        <span>{t('learn.cc.title')}</span>
        <span className="cc-open-n">
          {progress.completed}/{progress.total}
        </span>
      </button>

      {open ? (
        <div className="cc-drawer" role="dialog" aria-modal="true" aria-label={t('learn.cc.title')}>
          <button type="button" className="cc-scrim" aria-label={t('common.close')} tabIndex={-1} onClick={() => setOpen(false)} />
          <div className="cc-panel">
            <div className="cc-panel-top">
              {head}
              <button type="button" ref={closeRef} className="cc-close" onClick={() => setOpen(false)} aria-label={t('learn.cc.closePanel')}>
                <X size={18} />
              </button>
            </div>
            <ContentList
              course={course}
              currentLessonId={currentLessonId}
              current={current}
              onNavigate={() => setOpen(false)}
            />
          </div>
        </div>
      ) : null}
    </>
  )
}

export default CourseContent
