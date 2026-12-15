/**
 * SAVE YOUR PROGRESS — shown to a visitor at the end of the free lesson
 * (part 8). A short sign-up (name, email, password). After the email is
 * confirmed, the first signed-in load moves what they did in this browser
 * into the account (src/lib/visitor.js) and they land on My learning.
 */

import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, X } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useProgress } from '../../context/ProgressContext'
import { friendlyAuthError, looksLikeEmail, PASSWORD_MIN } from '../../lib/authMessages'
import { readVisitor, readWelcome } from '../../lib/visitor'
import { Field, Notice, PasswordField } from '../auth/AuthParts'
import { useResend } from '../../pages/auth/useResend'
import { useT } from '../../i18n/index.jsx'

const NEXT = '/dashboard'

/** What the visitor did in this course, in words, from their real records. */
function useSavedList(course) {
  const { t } = useT()
  const { isLessonComplete, getQuizScore, getExercise } = useProgress()
  const preview = course.modules.flatMap((m) => m.lessons).find((l) => l.isPreview)
  const items = []
  if (preview && isLessonComplete(course.slug, preview.id)) items.push(t('visitor.save.itemLesson', { title: preview.title }))
  const score = preview?.quiz ? getQuizScore(course.slug, preview.quiz.id) : null
  if (score) items.push(t('visitor.save.itemCheck', { n: score.percentage }))
  if (preview?.exercise && getExercise(course.slug, preview.exercise.id)) items.push(t('visitor.save.itemExercise'))
  if (preview && String(readVisitor().notes[preview.dbId]?.body || '').trim()) items.push(t('visitor.save.itemNotes'))
  const welcome = readWelcome()
  if (welcome?.days) items.push(t('visitor.save.itemPlan', { n: welcome.days }))
  return items
}

function Sent({ email, onRestart }) {
  const { t, tr } = useT()
  const { wait, message, resend } = useResend(email, NEXT)
  return (
    <>
      <p className="pt-k">{t('visitor.save.sentKicker')}</p>
      <h2 id="save-title" tabIndex={-1}>
        {t('portal.check.h2')}
      </h2>
      <p className="sp-lead">{tr('portal.check.text', { email: <strong>{email}</strong> })}</p>
      <p className="sp-lead">{t('visitor.save.sentThen')}</p>
      {message ? <Notice tone={message.tone}>{message.text}</Notice> : null}
      <div className="sp-actions">
        <button type="button" className="btn btn--ghost" onClick={resend} disabled={wait > 0}>
          {wait > 0 ? t('portal.resend.wait', { s: wait }) : t('portal.resend.button')}
        </button>
      </div>
      <p className="sp-alt">
        {t('portal.check.wrong')}{' '}
        <button type="button" className="link-btn" onClick={onRestart}>
          {t('portal.check.restart')}
        </button>
      </p>
    </>
  )
}

function SaveProgress({ course, onClose }) {
  const { t, tr } = useT()
  const { configured, signUp } = useAuth()
  const items = useSavedList(course)
  const headingRef = useRef(null)
  const closeRef = useRef(onClose)
  useEffect(() => {
    closeRef.current = onClose
  })
  const [form, setForm] = useState({ fullName: '', email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [busy, setBusy] = useState(false)
  const [sentTo, setSentTo] = useState('')
  const set = (key) => (event) => setForm((f) => ({ ...f, [key]: event.target.value }))

  useEffect(() => {
    headingRef.current?.focus()
    const onKey = (event) => {
      if (event.key === 'Escape') closeRef.current()
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [])

  async function onSubmit(event) {
    event.preventDefault()
    setFormError('')
    const found = {}
    if (!form.fullName.trim()) found.fullName = t('portal.err.name')
    else if (form.fullName.trim().length > 120) found.fullName = t('portal.err.nameLong')
    if (!looksLikeEmail(form.email)) found.email = t('portal.err.email')
    if (form.password.length < PASSWORD_MIN) found.password = t('portal.err.passwordMin', { n: PASSWORD_MIN })
    setErrors(found)
    if (Object.keys(found).length) return

    const welcome = readWelcome()
    const track = welcome?.role || (course.audience === 'professionals' ? 'professional' : 'student')
    setBusy(true)
    const { error } = await signUp({
      ...form,
      track,
      next: NEXT,
      studyGoal: welcome?.goal || null,
      studyDays: welcome?.days || null,
    })
    setBusy(false)
    if (error) {
      setFormError(friendlyAuthError(error))
      return
    }
    setSentTo(form.email.trim())
  }

  return (
    <div className="celebrate sp" role="dialog" aria-modal="true" aria-labelledby="save-title">
      <div className="celebrate-card sp-card">
        <button type="button" className="celebrate-x" onClick={onClose} aria-label={t('common.close')}>
          <X size={18} />
        </button>

        {sentTo ? (
          <Sent email={sentTo} onRestart={() => setSentTo('')} />
        ) : (
          <>
            <p className="pt-k">{t('visitor.save.kicker')}</p>
            <h2 id="save-title" ref={headingRef} tabIndex={-1}>
              {t('visitor.save.title')}
            </h2>
            <p className="sp-lead">{t('visitor.save.lead')}</p>

            {items.length ? (
              <ul className="sp-list" aria-label={t('visitor.save.listLabel')}>
                {items.map((item) => (
                  <li key={item}>
                    <Check size={14} strokeWidth={3} aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
            ) : null}

            {!configured ? (
              <Notice tone="error">{t('visitor.save.off')}</Notice>
            ) : (
              <form className="auth-form sp-form" onSubmit={onSubmit} noValidate>
                {formError ? <Notice tone="error">{formError}</Notice> : null}
                <Field
                  label={t('portal.field.fullName')}
                  autoComplete="name"
                  value={form.fullName}
                  onChange={set('fullName')}
                  error={errors.fullName}
                  maxLength={120}
                />
                <Field
                  label={t('portal.field.email')}
                  type="email"
                  autoComplete="email"
                  inputMode="email"
                  value={form.email}
                  onChange={set('email')}
                  error={errors.email}
                />
                <PasswordField
                  autoComplete="new-password"
                  value={form.password}
                  onChange={set('password')}
                  error={errors.password}
                  hint={t('portal.pw.hintMin', { n: PASSWORD_MIN })}
                />
                <button type="submit" className="btn btn--solid auth-submit" disabled={busy}>
                  {busy ? t('portal.signup.busy') : t('visitor.save.submit')}
                </button>
                <p className="auth-fine">
                  {tr('portal.signup.fine', {
                    terms: <Link to="/terms">{t('portal.signup.terms')}</Link>,
                    privacy: <Link to="/privacy">{t('portal.signup.privacy')}</Link>,
                  })}
                </p>
              </form>
            )}

            <p className="sp-alt">
              {t('portal.haveAccount')}{' '}
              <Link to={`/signin?next=${encodeURIComponent(NEXT)}`}>{t('portal.signIn')}</Link>
              <span aria-hidden="true"> · </span>
              <Link to={`/courses/${course.slug}`}>{t('visitor.save.later')}</Link>
            </p>
          </>
        )}
      </div>
    </div>
  )
}

export default SaveProgress
