/**
 * Building blocks shared by the account pages (sign in, sign up, forgot
 * and reset password, email confirmation). Styling: .auth-* in index.css,
 * with the field look borrowed from checkout (.co-field).
 */

import { useId, useState } from 'react'
import { Link } from 'react-router-dom'
import PageHead from '../academy/PageHead'

/** Short navy banner, then a single white card on soft paper. */
export function AuthShell({ eyebrow = 'Account', title, lead, children }) {
  return (
    <>
      <PageHead tight eyebrow={eyebrow} title={title} lead={lead} />
      <section className="band band--paper auth-band">
        <div className="wrap">
          <div className="auth">{children}</div>
        </div>
      </section>
    </>
  )
}

export function Field({ label, hint, error, optional, ...inputProps }) {
  const id = useId()
  return (
    <div className="co-field">
      <span>
        <label htmlFor={id}>{label}</label>
        {optional ? <em>optional</em> : null}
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
export function PasswordField({ label = 'Password', hint, error, aside, ...inputProps }) {
  const id = useId()
  const [visible, setVisible] = useState(false)
  return (
    <div className="co-field">
      <span className="auth-row">
        <label htmlFor={id}>{label}</label>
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
          aria-label={visible ? 'Hide password' : 'Show password'}
          aria-pressed={visible}
        >
          {visible ? 'Hide' : 'Show'}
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

export function AuthLoading({ label = 'One moment…' }) {
  return (
    <div className="auth-loading" role="status" aria-live="polite">
      <div className="spinner" aria-hidden="true" />
      {label}
    </div>
  )
}

/** Shown when the Supabase keys have not been added yet. */
export function NotConfigured() {
  return (
    <div className="auth-card">
      <h2>Accounts are not switched on yet.</h2>
      <p className="sub">
        Sign-in is being set up. In the meantime you can browse every course and
        package, or <Link to="/contact">get in touch</Link>.
      </p>
      <div className="auth-actions">
        <Link className="btn btn--solid" to="/courses">
          Browse courses<span className="arw">&rarr;</span>
        </Link>
      </div>
    </div>
  )
}
