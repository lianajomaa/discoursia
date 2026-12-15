/**
 * CONTACT  —  /contact
 *
 * A real form: name, email, a topic and the message. It goes to the admin
 * Messages inbox through send_contact_message() (update 007), which checks
 * every field, ignores bots that fill the hidden "website" field, and
 * limits how often one visitor can send.
 *
 * Before update 007 has run, the message is saved the old way (a direct
 * insert, which the database still allowed then), so the form works either
 * way. If both fail, the visitor is offered the email address instead.
 *
 * `?topic=organisations` (or general) picks the topic in advance.
 * The email and LinkedIn link come from Site settings.
 *
 * Part 10: this page is for visitors: general questions, and universities
 * and organisations. (The database still accepts the old 'account' topic,
 * so older messages keep their label.) A signed-in student sees a clear
 * line at the top sending them to Help, where the team replies inside
 * their account; the form still works for them. The contact address is
 * shown once, in the card beside the form (and in the footer).
 */

import { useId, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowUpRight, Check, ExternalLink, Mail } from 'lucide-react'
import PageHead from '../components/academy/PageHead'
import Reveal from '../components/academy/Reveal'
import SectionHead from '../components/academy/SectionHead'
import { useCatalog } from '../context/CatalogContext'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'
import { useT } from '../i18n/index.jsx'

const DEFAULT_EMAIL = 'discoursiaai@gmail.com'
const DEFAULT_LINKEDIN = 'https://www.linkedin.com/in/jana-saab/'
const TOPICS = ['general', 'organisations']
const LIMITS = { name: 120, email: 320, message: 5000 }
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/

/** Sends the message. Resolves to null, or an error code for the wording. */
async function sendMessage(form) {
  if (!supabase) return 'offline'
  const { error } = await supabase.rpc('send_contact_message', {
    p_name: form.name,
    p_email: form.email,
    p_topic: form.topic,
    p_message: form.message,
    p_website: form.website,
  })
  if (!error) return null
  // the update that adds the function has not been run yet: the old way
  if (error.code === 'PGRST202' || error.code === '42883') {
    if (form.website) return null
    const { error: insertError } = await supabase
      .from('contact_messages')
      .insert({ name: form.name, email: form.email, topic: form.topic, message: form.message })
    return insertError ? 'failed' : null
  }
  const text = `${error.message || ''} ${error.code || ''}`
  if (/too_many_messages|54000/.test(text)) return 'tooMany'
  if (/invalid_email/.test(text)) return 'email'
  if (/invalid_name/.test(text)) return 'name'
  if (/invalid_message/.test(text)) return 'message'
  if (/fetch|network|Failed to fetch/i.test(text)) return 'offline'
  return 'failed'
}

function ContactForm() {
  const { t } = useT()
  const { profile, user } = useAuth()
  const [params] = useSearchParams()
  const id = useId()
  const wanted = params.get('topic')
  // name and email start as null = "not typed yet": they then follow the
  // signed-in account, which may load a moment after the page
  const [typed, setForm] = useState(() => ({
    name: null,
    email: null,
    topic: TOPICS.includes(wanted) ? wanted : 'general',
    message: '',
    website: '',
  }))
  const form = {
    ...typed,
    name: typed.name ?? (profile?.full_name || ''),
    email: typed.email ?? (user?.email || ''),
  }
  const [errors, setErrors] = useState({})
  const [problem, setProblem] = useState('')
  const [busy, setBusy] = useState(false)
  const [sentTo, setSentTo] = useState(null)

  const set = (field) => (e) => {
    setForm((f) => ({ ...f, [field]: e.target.value }))
    if (errors[field]) setErrors((x) => ({ ...x, [field]: '' }))
  }

  const onSubmit = async (e) => {
    e.preventDefault()
    if (busy) return
    const clean = { ...form, name: form.name.trim(), email: form.email.trim(), message: form.message.trim() }
    const next = {}
    if (!clean.name) next.name = t('contact.err.name')
    if (!EMAIL_RE.test(clean.email)) next.email = t('contact.err.email')
    if (clean.message.length < 2) next.message = t('contact.err.message')
    setErrors(next)
    setProblem('')
    if (Object.keys(next).length) {
      document.getElementById(`${id}-${Object.keys(next)[0]}`)?.focus()
      return
    }
    setBusy(true)
    const code = await sendMessage(clean)
    setBusy(false)
    if (!code) {
      setSentTo(clean.name.split(' ')[0])
      return
    }
    if (code === 'name' || code === 'email' || code === 'message') {
      setErrors({ [code]: t(`contact.err.${code}`) })
      return
    }
    setProblem(code)
  }

  if (sentTo !== null) {
    return (
      <div className="cf-card cf-done" role="status">
        <span className="cf-done-ic" aria-hidden="true">
          <Check size={22} />
        </span>
        <h3>{t('contact.done.title', { name: sentTo })}</h3>
        <p>{t('contact.done.text')}</p>
        <div className="cf-actions">
          <Link className="btn btn--solid" to="/courses">
            {t('contact.done.cta')}<span className="arw">&rarr;</span>
          </Link>
          <button
            type="button"
            className="cf-link"
            onClick={() => {
              setForm((f) => ({ ...f, name: form.name, email: form.email, message: '' }))
              setSentTo(null)
            }}
          >
            {t('contact.done.another')}
          </button>
        </div>
      </div>
    )
  }

  const field = (name, label, input) => (
    <div className="co-field">
      <span>
        <label htmlFor={`${id}-${name}`}>{label}</label>
      </span>
      {input}
      {errors[name] ? (
        <small className="err" id={`${id}-${name}-err`}>{errors[name]}</small>
      ) : null}
    </div>
  )
  const aria = (name) => ({
    id: `${id}-${name}`,
    'aria-invalid': errors[name] ? 'true' : undefined,
    'aria-describedby': errors[name] ? `${id}-${name}-err` : undefined,
  })

  return (
    <form className="cf-card cf-form" onSubmit={onSubmit} noValidate>
      <h3>{t('contact.form.title')}</h3>
      <p className="cf-lead">{t('contact.form.lead')}</p>

      <fieldset className="cf-topics">
        <legend>{t('contact.form.topic')}</legend>
        <div className="cf-topic-row">
          {TOPICS.map((topic) => (
            <label key={topic} className={`cf-topic${form.topic === topic ? ' is-on' : ''}`}>
              <input type="radio" name="topic" value={topic} checked={form.topic === topic} onChange={set('topic')} />
              <span>{t(`contact.topic.${topic}`)}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="co-row cf-row">
        {field('name', t('contact.form.name'),
          <input {...aria('name')} type="text" autoComplete="name" maxLength={LIMITS.name} value={form.name} onChange={set('name')} />)}
        {field('email', t('contact.form.email'),
          <input {...aria('email')} type="email" dir="ltr" autoComplete="email" maxLength={LIMITS.email} value={form.email} onChange={set('email')} />)}
      </div>

      {field('message', t('contact.form.message'),
        <textarea {...aria('message')} rows={6} maxLength={LIMITS.message} value={form.message} onChange={set('message')} placeholder={t(`contact.placeholder.${form.topic}`)} />)}
      <small className="cf-count" aria-live="polite">
        {form.message.length > LIMITS.message - 500
          ? t('contact.form.left', { count: LIMITS.message - form.message.length })
          : null}
      </small>

      {/* Hidden from people (and from screen readers); bots fill it in. */}
      <div className="cf-hp" aria-hidden="true">
        <label htmlFor={`${id}-website`}>Website</label>
        <input id={`${id}-website`} type="text" name="website" tabIndex={-1} autoComplete="off" value={form.website} onChange={set('website')} />
      </div>

      {problem ? (
        <p className="notice notice--error" role="alert">
          {t(`contact.problem.${problem}`)}
        </p>
      ) : null}

      <div className="cf-actions">
        <button type="submit" className="btn btn--solid" disabled={busy}>
          {busy ? t('contact.form.sending') : t('contact.form.send')}
          {busy ? null : <span className="arw">&rarr;</span>}
        </button>
        <small className="cf-note">{t('contact.form.reply')}</small>
      </div>
    </form>
  )
}

function Contact() {
  const { settings } = useCatalog()
  const { t, tr } = useT()
  const { user, isAdmin } = useAuth()
  const EMAIL = settings.contact_email || DEFAULT_EMAIL
  const LINKEDIN = settings.social_links?.linkedin || DEFAULT_LINKEDIN
  return (
    <>
      <PageHead
        eyebrow={t('info.contact.eyebrow')}
        title={<>{tr('info.contact.title', { em: <em>{t('info.contact.titleEm')}</em> })}</>}
        lead={t('info.contact.lead')}
      />

      <section className="band band--surface">
        <div className="wrap">
          {/* a signed-in student: questions about their learning go to Help */}
          {user && !isAdmin ? (
            <div className="hp-student" role="note">
              <div>
                <h2>{t('help.contact.title')}</h2>
                <p>{t('help.contact.text')}</p>
              </div>
              <Link className="btn btn--ghost" to="/help#message">
                {t('help.contact.cta')}
                <span className="arw" aria-hidden="true">&rarr;</span>
              </Link>
            </div>
          ) : null}
          <SectionHead
            no="01"
            label={t('contact.s1.label')}
            title={<>{tr('contact.s1.title', { em: <em>{t('contact.s1.titleEm')}</em> })}</>}
            lead={t('contact.s1.lead')}
          />

          <div className="cf-grid">
            <Reveal className="fill">
              <ContactForm />
            </Reveal>

            <div className="cf-side">
              <Reveal className="fill" delay={110}>
                <a className="xcard cf-other" href={`mailto:${EMAIL}`}>
                  <div className="top">
                    <span className="ic">
                      <Mail size={21} aria-hidden="true" />
                    </span>
                    <span className="orb" aria-hidden="true">
                      <ArrowUpRight size={16} />
                    </span>
                  </div>
                  <div className="k">{t('contact.side.email')}</div>
                  <div className="v" dir="ltr">{EMAIL}</div>
                </a>
              </Reveal>
              <Reveal className="fill" delay={180}>
                <a className="xcard cf-other" href={LINKEDIN} target="_blank" rel="noopener noreferrer">
                  <div className="top">
                    <span className="ic">
                      <ExternalLink size={21} aria-hidden="true" />
                    </span>
                    <span className="orb" aria-hidden="true">
                      <ArrowUpRight size={16} />
                    </span>
                  </div>
                  <div className="k">{t('info.contact.linkedin')}</div>
                  <div className="v">{t('info.contact.linkedinCta')}</div>
                  <p className="s">{t('info.contact.linkedinSub')}</p>
                </a>
              </Reveal>
            </div>
          </div>

          <Reveal>
            <div className="b2b" style={{ marginTop: '18px' }}>
              <div>
                <h3>{t('info.contact.teams.title')}</h3>
                <p>{t('info.contact.teams.text')}</p>
              </div>
              <Link className="btn btn--ghost" to="/packages">
                {t('info.contact.teams.cta')}<span className="arw">&rarr;</span>
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  )
}

export default Contact
