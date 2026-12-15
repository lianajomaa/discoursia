/**
 * SIGN UP  —  /signup?next=/courses/some-course/lessons/some-lesson
 *
 * Only name, email and password, plus two large cards: "I am a student" or
 * "I am a professional". A confirmation email follows; its link brings the
 * person straight back to `next` (the course they were looking at), or to
 * My learning. Every new account is a student: the role is set by the
 * database, never here.
 */

import { useState } from 'react'
import { Link, Navigate, useSearchParams } from 'react-router-dom'
import { Briefcase, GraduationCap } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { friendlyAuthError, landingPath, looksLikeEmail, PASSWORD_MIN, safeNext } from '../../lib/authMessages'
import {
  AuthLoading,
  AuthShell,
  ChoiceCards,
  Field,
  NotConfigured,
  Notice,
  PasswordField,
} from '../../components/auth/AuthParts'
import CheckEmail from './CheckEmail'
import { readWelcome } from '../../lib/visitor'
import { useT } from '../../i18n/index.jsx'

function validate({ fullName, email, password, track }, t) {
  const errors = {}
  if (!fullName.trim()) errors.fullName = t('portal.err.name')
  else if (fullName.trim().length > 120) errors.fullName = t('portal.err.nameLong')
  if (!looksLikeEmail(email)) errors.email = t('portal.err.email')
  if (password.length < PASSWORD_MIN) {
    errors.password = t('portal.err.passwordMin', { n: PASSWORD_MIN })
  }
  if (!track) errors.track = t('portal.err.track')
  return errors
}

function SignUp() {
  const { configured, loading, user, isAdmin, profileLoading, signUp } = useAuth()
  const { t, tr } = useT()
  const [params] = useSearchParams()
  const nextParam = params.get('next')
  // '' when there is no page to return to: the email link then opens My learning
  const next = safeNext(nextParam, '')

  // the welcome quiz answers (part 8), if the visitor took it: the track is
  // chosen for them, and the goal and days go on the new profile
  const [welcome] = useState(readWelcome)
  const [form, setForm] = useState({ fullName: '', email: '', password: '', track: welcome?.role || '' })
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [busy, setBusy] = useState(false)
  const [sentTo, setSentTo] = useState('')

  const set = (key) => (event) => setForm((f) => ({ ...f, [key]: event.target.value }))

  if (!configured) {
    return (
      <AuthShell title={t('portal.signup.title')} lead={t('portal.signup.leadOff')}>
        <NotConfigured />
      </AuthShell>
    )
  }
  if (loading) return <AuthLoading />
  if (user) {
    const to = landingPath({ nextParam, isAdmin, profileLoading })
    return to ? <Navigate to={to} replace /> : <AuthLoading />
  }

  if (sentTo) {
    return (
      <AuthShell title={t('portal.checkTitle')} lead={t('portal.signup.checkLead')}>
        <CheckEmail email={sentTo} next={next} onRestart={() => setSentTo('')} />
      </AuthShell>
    )
  }

  async function onSubmit(event) {
    event.preventDefault()
    setFormError('')
    const found = validate(form, t)
    setErrors(found)
    if (Object.keys(found).length) return

    setBusy(true)
    const { error } = await signUp({ ...form, next, studyGoal: welcome?.goal || null, studyDays: welcome?.days || null })
    setBusy(false)

    if (error) {
      setFormError(friendlyAuthError(error))
      return
    }
    // With email confirmation on (as here), ask them to check their email.
    // If it were off, they would be signed in and the redirect above takes over.
    setSentTo(form.email.trim())
  }

  const tracks = [
    { value: 'student', title: t('portal.signup.student'), text: t('portal.track.studentSub'), icon: GraduationCap },
    { value: 'professional', title: t('portal.signup.professional'), text: t('portal.track.professionalSub'), icon: Briefcase },
  ]

  return (
    <AuthShell title={t('portal.signup.title')} lead={t('portal.signup.lead')}>
      <div className="auth-card">
        <h2>{t('portal.signup.h2')}</h2>
        <p className="sub">{next ? t('portal.signup.subNext') : t('portal.signup.sub')}</p>

        {formError ? <Notice tone="error">{formError}</Notice> : null}

        <form className="auth-form" onSubmit={onSubmit} noValidate>
          <ChoiceCards
            label={t('portal.signup.iAm')}
            name="track"
            value={form.track}
            onChange={(track) => setForm((f) => ({ ...f, track }))}
            options={tracks}
            error={errors.track}
          />
          <Field
            label={t('portal.field.fullName')}
            autoComplete="name"
            value={form.fullName}
            onChange={set('fullName')}
            error={errors.fullName}
            maxLength={120}
            hint={t('portal.signup.nameHint')}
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
            {busy ? t('portal.signup.busy') : t('portal.signup.submit')}
          </button>

          <p className="auth-fine">
            {tr('portal.signup.fine', {
              terms: <Link to="/terms">{t('portal.signup.terms')}</Link>,
              privacy: <Link to="/privacy">{t('portal.signup.privacy')}</Link>,
            })}
          </p>
        </form>
      </div>

      <p className="auth-alt">
        {t('portal.haveAccount')}{' '}
        <Link to={next ? `/signin?next=${encodeURIComponent(next)}` : '/signin'}>{t('portal.signIn')}</Link>
      </p>
    </AuthShell>
  )
}

export default SignUp
