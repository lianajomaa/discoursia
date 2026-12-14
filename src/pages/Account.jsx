/**
 * ACCOUNT  —  /account  (from the account menu)
 *
 * The student's own details, in four calm panels:
 * 1 Your details: full name (printed on certificates), student or
 *   professional, and the email (read only). One Save button.
 * 2 Language: English or العربية. Applies at once and is kept on the
 *   profile, so it follows the student (before the language column exists
 *   it is kept in this browser only).
 * 3 Your plan: name and end date, with a link to Packages.
 * 4 Sign-in: change password (by email link) and sign out.
 *
 * The database lets a student change only full_name, track, weekly_goal and
 * language on their own profile; role and email cannot be changed here.
 */

import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Briefcase, GraduationCap } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useCatalog } from '../context/CatalogContext'
import { useProgress } from '../context/ProgressContext'
import { saveProfile } from '../lib/portal'
import PageHead from '../components/academy/PageHead'
import { ChoiceCards, Field, Notice } from '../components/auth/AuthParts'
import { useT } from '../i18n/index.jsx'

function DetailsPanel() {
  const { user, profile, refreshProfile } = useAuth()
  const { t } = useT()
  const [name, setName] = useState(null) // null: not edited yet
  const [track, setTrack] = useState(null)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState(null) // { ok, text }
  const [nameError, setNameError] = useState('')

  const nameValue = name ?? profile?.full_name ?? ''
  const trackValue = track ?? (profile?.track === 'professional' ? 'professional' : 'student')

  async function onSave(event) {
    event.preventDefault()
    setMessage(null)
    const clean = nameValue.trim()
    if (!clean) {
      setNameError(t('portal.err.name'))
      return
    }
    if (clean.length > 120) {
      setNameError(t('portal.err.nameLong'))
      return
    }
    setNameError('')
    setBusy(true)
    try {
      await saveProfile(user.id, { full_name: clean, track: trackValue })
      await refreshProfile()
      setName(null)
      setTrack(null)
      setMessage({ ok: true, text: t('portal.acct.saved') })
    } catch {
      setMessage({ ok: false, text: t('portal.acct.saveError') })
    } finally {
      setBusy(false)
    }
  }

  const tracks = [
    { value: 'student', title: t('portal.signup.student'), text: t('portal.track.studentSub'), icon: GraduationCap },
    { value: 'professional', title: t('portal.signup.professional'), text: t('portal.track.professionalSub'), icon: Briefcase },
  ]

  return (
    <section className="acct-card" aria-labelledby="acct-details">
      <h2 id="acct-details">{t('portal.acct.details')}</h2>
      <form className="auth-form" onSubmit={onSave} noValidate>
        <Field
          label={t('portal.field.fullName')}
          autoComplete="name"
          maxLength={120}
          value={nameValue}
          onChange={(e) => {
            setName(e.target.value)
            setMessage(null)
          }}
          error={nameError}
          hint={t('portal.acct.nameHint')}
        />
        <ChoiceCards
          label={t('portal.signup.iAm')}
          name="acct-track"
          value={trackValue}
          onChange={(value) => {
            setTrack(value)
            setMessage(null)
          }}
          options={tracks}
        />
        <dl className="facts acct-facts">
          <div>
            <dt>{t('portal.field.email')}</dt>
            <dd className="ltr">{user?.email}</dd>
          </div>
        </dl>
        <p className="acct-note">{t('portal.acct.emailNote')}</p>
        {message && !message.ok ? <Notice tone="error">{message.text}</Notice> : null}
        <div className="acct-actions">
          <button type="submit" className="btn btn--solid" disabled={busy}>
            {busy ? t('portal.saving') : t('portal.acct.save')}
          </button>
          {message?.ok ? (
            <span className="acct-ok" role="status">
              {message.text}
            </span>
          ) : null}
        </div>
      </form>
    </section>
  )
}

function LanguagePanel() {
  const { user, profile, refreshProfile } = useAuth()
  const { t, lang, setLang } = useT()
  const [saved, setSaved] = useState(false)

  async function choose(next) {
    setSaved(false)
    setLang(next)
    // Kept on the profile once the language column exists (update 005).
    if (profile && 'language' in profile && profile.language !== next) {
      try {
        await saveProfile(user.id, { language: next })
        await refreshProfile()
      } catch {
        /* still kept in this browser; nothing for the student to do */
      }
    }
    setSaved(true)
  }

  const options = [
    { value: 'en', title: t('portal.acct.langEn'), lang: 'en' },
    { value: 'ar', title: t('portal.acct.langAr'), lang: 'ar' },
  ]

  return (
    <section className="acct-card" aria-labelledby="acct-lang">
      <h2 id="acct-lang">{t('portal.acct.language')}</h2>
      <p className="sub">{t('portal.acct.languageText')}</p>
      <div className="auth-form">
        <ChoiceCards label={t('portal.acct.languageLabel')} name="acct-lang" value={lang} onChange={choose} options={options} />
        {saved ? (
          <span className="acct-ok" role="status">
            {t('portal.acct.saved')}
          </span>
        ) : null}
      </div>
    </section>
  )
}

function PlanPanel() {
  const { subscription } = useProgress()
  const { getPlan } = useCatalog()
  const { t, date } = useT()
  const planName = subscription ? getPlan(subscription.planId)?.name || subscription.planName : t('portal.plan.freeName')

  return (
    <section className="acct-card" aria-labelledby="acct-plan">
      <h2 id="acct-plan">{t('portal.acct.plan')}</h2>
      <dl className="facts acct-facts">
        <div>
          <dt>{t('portal.acct.planName')}</dt>
          <dd>{planName}</dd>
        </div>
        <div>
          <dt>{t('portal.acct.planEnds')}</dt>
          <dd>
            {!subscription
              ? t('portal.acct.planFree')
              : subscription.endsAt
                ? date(subscription.endsAt, 'long')
                : t('portal.plan.noEnd')}
          </dd>
        </div>
      </dl>
      <p className="acct-note">{subscription ? t('portal.acct.planPaidNote') : t('portal.acct.planFreeNote')}</p>
      <Link className="pt-head-link acct-link" to="/packages">
        {t('portal.seePackages')} <span className="arw" aria-hidden="true">&rarr;</span>
      </Link>
    </section>
  )
}

function SignInPanel() {
  const { signOut } = useAuth()
  const { t } = useT()
  const navigate = useNavigate()

  async function onSignOut() {
    await signOut()
    navigate('/')
  }

  return (
    <section className="acct-card" aria-labelledby="acct-signin">
      <h2 id="acct-signin">{t('portal.acct.security')}</h2>
      <p className="sub">{t('portal.acct.passwordText')}</p>
      <Link className="pt-head-link acct-link" to="/forgot-password">
        {t('portal.acct.password')} <span className="arw" aria-hidden="true">&rarr;</span>
      </Link>
      <div className="acct-actions acct-actions--end">
        <button type="button" className="btn btn--ghost" onClick={onSignOut}>
          {t('site.nav.signOut')}
        </button>
      </div>
    </section>
  )
}

function Account() {
  const { t } = useT()
  return (
    <>
      <PageHead tight eyebrow={t('portal.auth.eyebrow')} title={t('portal.acct.title')} lead={t('portal.acct.lead')} />
      <section className="band band--paper acct-band">
        <div className="wrap acct-grid">
          <DetailsPanel />
          <div className="acct-side">
            <LanguagePanel />
            <PlanPanel />
            <SignInPanel />
          </div>
        </div>
      </section>
    </>
  )
}

export default Account
