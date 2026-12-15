/**
 * HELP MESSAGES (part 10) — on /help, for signed-in students:
 *   "Message the Discoursia team": a topic and the message. No name or
 *     email: the database knows who is writing. ?lesson=<lesson uuid>
 *     attaches a lesson (from "Ask about this lesson"); ?topic= picks a topic.
 *   "My messages": every conversation with where it stands (Sent, Answered,
 *     Closed) and the team's replies right there, signed "The Discoursia
 *     team" (no admin name is ever stored with a reply). Opening the list
 *     marks the replies read, which clears the dot on Help.
 */

import { useCallback, useEffect, useId, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Check, X } from 'lucide-react'
import { useCatalog } from '../../context/CatalogContext'
import { getLessons } from '../../lib/courseHelpers'
import { HELP_LIMIT, HELP_TOPICS, loadMyThreads, markHelpRead, sendHelp } from '../../lib/help'
import { dateTime } from '../../lib/admin'
import { useT } from '../../i18n/index.jsx'

/** Every lesson in the catalogue by its database id: { lesson, course }. */
function useLessonIndex() {
  const { courses } = useCatalog()
  return useMemo(() => {
    const map = new Map()
    for (const course of courses || []) {
      for (const lesson of getLessons(course)) {
        if (lesson.dbId) map.set(lesson.dbId, { lesson, course })
      }
    }
    return map
  }, [courses])
}

/* ------------------------------------------------------------------ *
 * The form
 * ------------------------------------------------------------------ */

function HelpForm({ lessons, onSent }) {
  const { t } = useT()
  const id = useId()
  const [params, setParams] = useSearchParams()
  const askedLesson = params.get('lesson')
  const attached = askedLesson ? lessons.get(askedLesson) || null : null
  const askedTopic = params.get('topic')
  const [topic, setTopic] = useState(() =>
    askedLesson ? 'lesson' : HELP_TOPICS.includes(askedTopic) ? askedTopic : 'other'
  )
  const [body, setBody] = useState('')
  const [error, setError] = useState('')
  const [problem, setProblem] = useState('')
  const [busy, setBusy] = useState(false)
  const [sent, setSent] = useState(false)

  const detach = () => {
    const next = new URLSearchParams(params)
    next.delete('lesson')
    setParams(next, { replace: true, preventScrollReset: true })
  }

  const onSubmit = async (event) => {
    event.preventDefault()
    if (busy) return
    const text = body.trim()
    setProblem('')
    if (text.length < 2) {
      setError(t('help.err.empty'))
      document.getElementById(`${id}-body`)?.focus()
      return
    }
    setError('')
    setBusy(true)
    const code = await sendHelp({ topic, body: text, lessonId: attached ? attached.lesson.dbId : null })
    setBusy(false)
    if (code) {
      setProblem(code)
      return
    }
    setBody('')
    setSent(true)
    onSent()
  }

  if (sent) {
    return (
      <div className="cf-card cf-done hp-card" role="status">
        <span className="cf-done-ic" aria-hidden="true">
          <Check size={22} />
        </span>
        <h3>{t('help.done.title')}</h3>
        <p>{t('help.done.text')}</p>
        <div className="cf-actions">
          <button type="button" className="cf-link" onClick={() => setSent(false)}>
            {t('help.done.another')}
          </button>
        </div>
      </div>
    )
  }

  return (
    <form className="cf-card cf-form hp-card" onSubmit={onSubmit} noValidate>
      <fieldset className="cf-topics">
        <legend>{t('help.form.topic')}</legend>
        <div className="cf-topic-row">
          {HELP_TOPICS.map((value) => (
            <label key={value} className={`cf-topic${topic === value ? ' is-on' : ''}`}>
              <input type="radio" name="help-topic" value={value} checked={topic === value} onChange={() => setTopic(value)} />
              <span>{t(`help.topic.${value}`)}</span>
            </label>
          ))}
        </div>
      </fieldset>

      {attached ? (
        <div className="hp-attached">
          <span className="hp-attached-k">{t('help.form.attached')}</span>
          <Link to={`/courses/${attached.course.slug}/lessons/${attached.lesson.id}`} className="hp-attached-v">
            {attached.lesson.title}
            <small>{attached.course.title}</small>
          </Link>
          <button type="button" className="hp-detach" onClick={detach} aria-label={`${t('help.form.detach')}: ${attached.lesson.title}`}>
            <X size={15} aria-hidden="true" />
            <span>{t('help.form.detach')}</span>
          </button>
        </div>
      ) : null}

      <div className="co-field">
        <span>
          <label htmlFor={`${id}-body`}>{t('help.form.message')}</label>
        </span>
        <textarea
          id={`${id}-body`}
          rows={6}
          maxLength={HELP_LIMIT}
          value={body}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={error ? `${id}-err` : undefined}
          placeholder={t(`help.placeholder.${topic}`)}
          onChange={(e) => {
            setBody(e.target.value)
            if (error) setError('')
          }}
        />
        {error ? <small className="err" id={`${id}-err`}>{error}</small> : null}
      </div>
      <small className="cf-count" aria-live="polite">
        {body.length > HELP_LIMIT - 400 ? t('help.form.left', { count: HELP_LIMIT - body.length }) : null}
      </small>

      {problem ? (
        <p className="notice notice--error" role="alert">
          {t(`help.problem.${problem}`)}
        </p>
      ) : null}

      <div className="cf-actions">
        <button type="submit" className="btn btn--solid" disabled={busy}>
          {busy ? t('help.form.sending') : t('help.form.send')}
          {busy ? null : <span className="arw">&rarr;</span>}
        </button>
        <small className="cf-note">{t('help.form.note')}</small>
      </div>
    </form>
  )
}

/* ------------------------------------------------------------------ *
 * My messages
 * ------------------------------------------------------------------ */

function WriteBack({ thread, onSent }) {
  const { t } = useT()
  const id = useId()
  const [open, setOpen] = useState(false)
  const [body, setBody] = useState('')
  const [problem, setProblem] = useState('')
  const [busy, setBusy] = useState(false)

  if (!open) {
    return (
      <button type="button" className="cf-link hp-writeback" onClick={() => setOpen(true)}>
        {t('help.mine.writeBack')}
      </button>
    )
  }

  const onSubmit = async (event) => {
    event.preventDefault()
    const text = body.trim()
    if (text.length < 2) {
      setProblem('length')
      return
    }
    setBusy(true)
    const code = await sendHelp({ topic: thread.topic, body: text, threadId: thread.id })
    setBusy(false)
    if (code) {
      setProblem(code)
      return
    }
    setBody('')
    setOpen(false)
    setProblem('')
    onSent()
  }

  return (
    <form className="hp-reply" onSubmit={onSubmit} noValidate>
      <label htmlFor={`${id}-body`} className="hp-reply-label">{t('help.mine.replyLabel')}</label>
      <textarea id={`${id}-body`} rows={3} maxLength={HELP_LIMIT} value={body} onChange={(e) => setBody(e.target.value)} />
      {problem ? (
        <p className="notice notice--error" role="alert">
          {t(`help.problem.${problem}`)}
        </p>
      ) : null}
      <div className="hp-reply-actions">
        <button type="submit" className="btn btn--ghost btn--sm" disabled={busy}>
          {busy ? t('help.form.sending') : t('help.mine.send')}
        </button>
        <button type="button" className="cf-link" onClick={() => setOpen(false)}>
          {t('help.mine.cancel')}
        </button>
      </div>
    </form>
  )
}

function Thread({ thread, lessons, fresh, onSent }) {
  const { t } = useT()
  const about = thread.lesson_id ? lessons.get(thread.lesson_id) : null
  return (
    <li className={`hp-thread is-${thread.status}`}>
      <div className="hp-thread-head">
        <span className="hp-topic">{t(`help.topic.${thread.topic}`)}</span>
        <span className={`hp-status is-${thread.status}`}>{t(`help.status.${thread.status}`)}</span>
      </div>
      {about ? (
        <p className="hp-thread-lesson">
          <Link to={`/courses/${about.course.slug}/lessons/${about.lesson.id}`}>
            {t('help.mine.lesson', { title: about.lesson.title })}
          </Link>
        </p>
      ) : null}
      <ol className="hp-msgs">
        {thread.messages.map((m) => (
          <li key={m.id} className={m.author === 'team' ? 'hp-msg is-team' : 'hp-msg'}>
            <p className="hp-msg-who">
              <strong>{m.author === 'team' ? t('help.mine.team') : t('help.mine.you')}</strong>
              <span>{dateTime(m.created_at)}</span>
              {m.author === 'team' && fresh.has(m.id) ? <span className="hp-new">{t('help.mine.new')}</span> : null}
            </p>
            <p className="hp-msg-body" dir="auto">{m.body}</p>
          </li>
        ))}
      </ol>
      {thread.status === 'sent' ? <p className="hp-waiting">{t('help.mine.waiting')}</p> : null}
      {thread.status === 'closed' ? (
        <p className="hp-waiting">{t('help.mine.closedNote')}</p>
      ) : (
        <WriteBack thread={thread} onSent={onSent} />
      )}
    </li>
  )
}

function HelpMessages({ userId }) {
  const { t } = useT()
  const lessons = useLessonIndex()
  const [state, setState] = useState({ status: 'loading', threads: [], problem: null })
  // the replies that were unread when the list loaded keep a "New" mark
  const [fresh, setFresh] = useState(() => new Set())
  const [attempt, setAttempt] = useState(0)
  const reload = useCallback(() => setAttempt((n) => n + 1), [])

  useEffect(() => {
    let active = true
    loadMyThreads(userId).then(({ threads, problem }) => {
      if (!active) return
      setState({ status: problem ? 'error' : 'ready', threads, problem })
      const unread = threads.flatMap((th) => th.messages).filter((m) => m.author === 'team' && !m.read_at)
      if (unread.length) {
        setFresh((old) => new Set([...old, ...unread.map((m) => m.id)]))
        markHelpRead()
      }
    })
    return () => {
      active = false
    }
  }, [userId, attempt])

  return (
    <>
      <section id="message" className="hp-section" aria-labelledby="hp-form-h">
        <h2 id="hp-form-h">{t('help.form.h2')}</h2>
        <p className="hp-lead">{t('help.form.lead')}</p>
        <HelpForm lessons={lessons} onSent={reload} />
      </section>

      <section id="my-messages" className="hp-section" aria-labelledby="hp-mine-h">
        <h2 id="hp-mine-h">{t('help.mine.h2')}</h2>
        {state.status === 'loading' ? (
          <p className="hp-empty" role="status">{t('help.mine.loading')}</p>
        ) : state.status === 'error' ? (
          <div className="hp-empty">
            <p>{state.problem === 'soon' ? t('help.problem.soon') : t('help.mine.error')}</p>
            {state.problem !== 'soon' ? (
              <button type="button" className="cf-link" onClick={reload}>
                {t('help.mine.retry')}
              </button>
            ) : null}
          </div>
        ) : state.threads.length === 0 ? (
          <p className="hp-empty">{t('help.mine.empty')}</p>
        ) : (
          <ul className="hp-threads">
            {state.threads.map((thread) => (
              <Thread key={thread.id} thread={thread} lessons={lessons} fresh={fresh} onSent={reload} />
            ))}
          </ul>
        )}
      </section>
    </>
  )
}

export default HelpMessages
