/**
 * Building blocks shared by the account pages (sign in, sign up, forgot
 * and reset password, email confirmation). Styling: .auth-* in index.css,
 * with the field look borrowed from checkout (.co-field).
 */

import { useId, useState } from 'react'
import { Link } from 'react-router-dom'
import PageHead from '../academy/PageHead'
import { useT } from '../../i18n/index.jsx'

/** Short navy banner, then a single white card on soft paper. */
export function AuthShell({ eyebrow, title, lead, children }) {
  const { t } = useT()
  return (
    <>
      <PageHead tight eyebrow={eyebrow ?? t('portal.auth.eyebrow')} title={title} lead={lead} />
      <section className="band band--paper auth-band">
        <div className="wrap">
          <div className="auth">{children}</div>
        </div>
      </section>
    </>
  )
}

export function Field({ label, hint, error, optional, ...inputProps }) {
  const { t } = useT()
  const id = useId()
  return (
    <div className="co-field">
      <span>
        <label htmlFor={id}>{label}</label>
        {optional ? <em>{t('portal.field.optional')}</em> : null}
      </span>
      <input
        id={id}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={error || hint ? `${id}-note` : undefined}
        {...inputProps}
      />
      {error ? (
        <small className="err" id={`${id}-note`}>{error}</small>
      ) : hint ? (
        <small id={`${id}-note`}>{hint}</small>
      ) : null}
    </div>
  )
}

/** Password input with a Show / Hide button. `aside` sits next to the label. */
export function PasswordField({ label, hint, error, aside, ...inputProps }) {
  const { t } = useT()
  const id = useId()
  const [visible, setVisible] = useState(false)
  return (
    <div className="co-field">
      <span className="auth-row">
        <label htmlFor={id}>{label ?? t('portal.pw.label')}</label>
        {aside}
      </span>
      <div className="pw">
        <input
          id={id}
          type={visible ? 'text' : 'password'}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={error || hint ? `${id}-note` : undefined}
          {...inputProps}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? t('portal.pw.hideAria') : t('portal.pw.showAria')}
          aria-pressed={visible}
        >
          {visible ? t('portal.pw.hide') : t('portal.pw.show')}
        </button>
      </div>
      {error ? (
        <small className="err" id={`${id}-note`}>{error}</small>
      ) : hint ? (
        <small id={`${id}-note`}>{hint}</small>
      ) : null}
    </div>
  )
}

/**
 * Large choice cards that behave as one radio group: arrow keys move
 * between them, Space picks one. Used for student / professional and for
 * the language on the Account page.
 * options: [{ value, title, text, icon: Component, lang }]
 */
export function ChoiceCards({ label, name, value, onChange, options, error }) {
  const id = useId()
  return (
    <div className="co-field">
      <span id={`${id}-label`}>{label}</span>
      <div
        className="choices choices--big"
        role="radiogroup"
        aria-labelledby={`${id}-label`}
        aria-describedby={error ? `${id}-note` : undefined}
      >
        {options.map((option) => {
          const Icon = option.icon
          const on = value === option.value
          return (
            <label key={option.value} className={on ? 'choice choice--big is-on' : 'choice choice--big'} lang={option.lang}>
              <input
                type="radio"
                name={name}
                value={option.value}
                checked={on}
                onChange={() => onChange(option.value)}
              />
              {Icon ? (
                <span className="choice-ic" aria-hidden="true">
                  <Icon size={20} />
                </span>
              ) : null}
              <span className="ck">{option.title}</span>
              {option.text ? <span className="cs">{option.text}</span> : null}
              <span className="choice-dot" aria-hidden="true" />
            </label>
          )
        })}
      </div>
      {error ? (
        <small className="err" id={`${id}-note`}>{error}</small>
      ) : null}
    </div>
  )
}

/** A form-level message. `tone` is "info" (default) or "error". */
export function Notice({ tone = 'info', children }) {
  return (
    <div
      className={tone === 'error' ? 'notice notice--error' : 'notice'}
      role={tone === 'error' ? 'alert' : 'status'}
    >
      {children}
    </div>
  )
}

export function AuthLoading({ label }) {
  const { t } = useT()
  return (
    <div className="auth-loading" role="status" aria-live="polite">
      <div className="spinner" aria-hidden="true" />
      {label ?? t('portal.auth.oneMoment')}
    </div>
  )
}

/** Shown when accounts are not set up on this copy of the site yet. */
export function NotConfigured() {
  const { t, tr } = useT()
  return (
    <div className="auth-card">
      <h2>{t('portal.notConfigured.title')}</h2>
      <p className="sub">
        {tr('portal.notConfigured.text', {
          contact: <Link to="/contact">{t('portal.notConfigured.contact')}</Link>,
        })}
      </p>
      <div className="auth-actions">
        <Link className="btn btn--solid" to="/courses">
          {t('portal.browseCourses')}<span className="arw">&rarr;</span>
        </Link>
      </div>
    </div>
  )
}
