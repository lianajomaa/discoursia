/* eslint-disable react-refresh/only-export-components */
/**
 * ADMIN BUILDING BLOCKS
 * ---------------------------------------------------------------------------
 * AdminProvider gives every admin page:
 *   notify.ok('Saved.') / notify.error(text)   – the message after every save
 *   confirm({ title, body, action })          – asks before anything destructive
 * plus the page frame, form fields and loading / error states.
 * ---------------------------------------------------------------------------
 */

import { createContext, useCallback, useContext, useEffect, useId, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { errorText } from '../../lib/admin'
import { useT } from '../../i18n/index.jsx'

const AdminContext = createContext(null)

export function AdminProvider({ children }) {
  const { t } = useT()
  const [toasts, setToasts] = useState([])
  const [dialog, setDialog] = useState(null)
  const counter = useRef(0)

  const push = useCallback((kind, text) => {
    const id = ++counter.current
    setToasts((list) => [...list.slice(-2), { id, kind, text }])
    window.setTimeout(() => setToasts((list) => list.filter((t) => t.id !== id)), kind === 'error' ? 9000 : 3500)
  }, [])

  const notify = useMemo(
    () => ({
      ok: (text) => push('ok', text === undefined ? t('admin.ui.saved') : text),
      error: (errorOrText) => push('error', typeof errorOrText === 'string' ? errorOrText : errorText(errorOrText)),
    }),
    [push, t]
  )

  const confirm = useCallback(
    (options) => new Promise((resolve) => setDialog({ ...options, resolve })),
    []
  )

  const close = (answer) => {
    dialog?.resolve(answer)
    setDialog(null)
  }

  return (
    <AdminContext.Provider value={{ notify, confirm }}>
      {children}

      <div className="adm-toasts" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={t.kind === 'error' ? 'adm-toast is-error' : 'adm-toast'} role={t.kind === 'error' ? 'alert' : 'status'}>
            <span>{t.text}</span>
            <button type="button" aria-label={t('admin.ui.dismiss')} onClick={() => setToasts((l) => l.filter((x) => x.id !== t.id))}>
              &times;
            </button>
          </div>
        ))}
      </div>

      {dialog ? <ConfirmDialog dialog={dialog} onClose={close} /> : null}
    </AdminContext.Provider>
  )
}

function ConfirmDialog({ dialog, onClose }) {
  const { t, tr } = useT()
  const cancelRef = useRef(null)
  const titleId = useId()
  const [typed, setTyped] = useState('')
  const needsTyping = Boolean(dialog.typeToConfirm)
  const allowed = !needsTyping || typed.trim() === dialog.typeToConfirm

  useEffect(() => {
    cancelRef.current?.focus()
    const onKey = (e) => e.key === 'Escape' && onClose(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="adm-overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose(false)}>
      <div className="adm-dialog" role="alertdialog" aria-modal="true" aria-labelledby={titleId}>
        <h2 id={titleId}>{dialog.title}</h2>
        {dialog.body ? <p>{dialog.body}</p> : null}
        {needsTyping ? (
          <label className="adm-field" style={{ marginTop: 16 }}>
            <span>{tr('admin.ui.typeToConfirm', { word: <strong>{dialog.typeToConfirm}</strong> })}</span>
            <input value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" />
          </label>
        ) : null}
        <div className="adm-dialog-actions">
          <button ref={cancelRef} type="button" className="btn btn--ghost btn--sm" onClick={() => onClose(false)}>
            {t('common.cancel')}
          </button>
          <button
            type="button"
            className={dialog.danger === false ? 'btn btn--solid btn--sm' : 'btn btn--danger btn--sm'}
            disabled={!allowed}
            onClick={() => onClose(true)}
          >
            {dialog.action || t('admin.ui.delete')}
          </button>
        </div>
      </div>
    </div>
  )
}

export function useAdmin() {
  const context = useContext(AdminContext)
  if (!context) throw new Error('useAdmin must be used inside <AdminProvider>')
  return context
}

/**
 * Wraps a save: shows "Saving…" via the returned `busy`, then the success
 * message or the error. Returns [run, busy]; run(fn, okText) resolves to
 * true when the save worked.
 */
export function useSave() {
  const { notify } = useAdmin()
  const [busy, setBusy] = useState(false)
  const run = useCallback(
    async (fn, okText) => {
      setBusy(true)
      try {
        await fn()
        // no text given: the usual "Saved."; null or '' : no message
        if (okText === undefined) notify.ok()
        else if (okText) notify.ok(okText)
        return true
      } catch (error) {
        notify.error(error)
        return false
      } finally {
        setBusy(false)
      }
    },
    [notify]
  )
  return [run, busy]
}

/* ------------------------------------------------------------------ *
 * Page frame and states
 * ------------------------------------------------------------------ */

export function AdminPage({ title, lead, back, actions, children }) {
  return (
    <div className="adm-page">
      {back ? (
        <Link className="adm-back" to={back.to}>
          <span className="arw" aria-hidden="true">&larr;</span> {back.label}
        </Link>
      ) : null}
      <div className="adm-head">
        <div>
          <h1>{title}</h1>
          {lead ? <p>{lead}</p> : null}
        </div>
        {actions ? <div className="adm-head-actions">{actions}</div> : null}
      </div>
      {children}
    </div>
  )
}

export function Loading({ label }) {
  const { t } = useT()
  return (
    <div className="adm-state">
      <div className="spinner" aria-hidden="true" />
      {label === undefined ? t('common.loading') : label}
    </div>
  )
}

export function LoadError({ error, onRetry }) {
  const { t } = useT()
  return (
    <div className="adm-state">
      <p>{errorText(error)}</p>
      {onRetry ? (
        <button type="button" className="btn btn--ghost btn--sm" onClick={onRetry} style={{ marginTop: 14 }}>
          {t('common.tryAgain')}
        </button>
      ) : null}
    </div>
  )
}

/** Shows the right state for a useAdminQuery result, or the children. */
export function Query({ query, label, children }) {
  if (query.status === 'loading') return <Loading label={label} />
  if (query.status === 'error') return <LoadError error={query.error} onRetry={query.reload} />
  return children(query.data)
}

export function Empty({ children }) {
  return <div className="adm-empty">{children}</div>
}

/**
 * An empty section that says what goes here and offers one clear button,
 * e.g. "No questions yet ... [Add questions]".
 */
export function EmptyAdd({ help, label, onAdd, busy, disabled }) {
  const { t } = useT()
  return (
    <div className="acs-emptyadd">
      <p>{help}</p>
      <button type="button" className="btn btn--solid btn--sm" onClick={onAdd} disabled={busy || disabled}>
        {busy ? t('ac.creating') : label}
      </button>
    </div>
  )
}

export function Card({ title, lead, actions, children, className = '', id }) {
  return (
    <section id={id} className={`adm-card ${className}`}>
      {title || actions ? (
        <div className="adm-card-head">
          <div>
            {title ? <h2>{title}</h2> : null}
            {lead ? <p>{lead}</p> : null}
          </div>
          {actions ? <div className="adm-card-actions">{actions}</div> : null}
        </div>
      ) : null}
      {children}
    </section>
  )
}

const STATUS_LABELS = {
  published: 'admin.status.published',
  draft: 'admin.status.draft',
  archived: 'admin.status.archived',
  new: 'admin.status.new',
  read: 'admin.status.read',
  active: 'admin.status.active',
  expired: 'admin.status.ended',
  cancelled: 'admin.status.ended',
  paid: 'admin.status.paid',
  pending: 'admin.status.pending',
  failed: 'admin.status.failed',
  refunded: 'admin.status.refunded',
}

export function Status({ value, children }) {
  const { t } = useT()
  return <span className={`adm-status is-${value}`}>{children || (STATUS_LABELS[value] ? t(STATUS_LABELS[value]) : value)}</span>
}

/* ------------------------------------------------------------------ *
 * Form fields
 * ------------------------------------------------------------------ */

export function Field({ label, hint, optional, children }) {
  const { t } = useT()
  return (
    <label className="adm-field">
      <span>
        {label}
        {optional ? <em>{t('admin.ui.optional')}</em> : null}
      </span>
      {children}
      {hint ? <small>{hint}</small> : null}
    </label>
  )
}

export function TextInput({ label, hint, optional, value, onChange, ...rest }) {
  return (
    <Field label={label} hint={hint} optional={optional}>
      <input value={value ?? ''} onChange={(e) => onChange(e.target.value)} {...rest} />
    </Field>
  )
}

export function TextArea({ label, hint, optional, value, onChange, rows = 4, ...rest }) {
  return (
    <Field label={label} hint={hint} optional={optional}>
      <textarea rows={rows} value={value ?? ''} onChange={(e) => onChange(e.target.value)} {...rest} />
    </Field>
  )
}

/** A list of short texts, one per line. */
export function ListInput({ label, hint, value, onChange, rows = 4, ...rest }) {
  const { t } = useT()
  return (
    <TextArea
      label={label}
      hint={hint === undefined ? t('admin.ui.onePerLine') : hint}
      value={value}
      onChange={onChange}
      rows={rows}
      {...rest}
    />
  )
}

export function Select({ label, hint, value, onChange, options, ...rest }) {
  return (
    <Field label={label} hint={hint}>
      <select value={value ?? ''} onChange={(e) => onChange(e.target.value)} {...rest}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </Field>
  )
}

export function Toggle({ label, hint, checked, onChange, disabled }) {
  return (
    <label className="adm-toggle">
      <input type="checkbox" checked={Boolean(checked)} onChange={(e) => onChange(e.target.checked)} disabled={disabled} />
      <span className="track" aria-hidden="true" />
      <span className="text">
        {label}
        {hint ? <small>{hint}</small> : null}
      </span>
    </label>
  )
}

export function SaveButton({ busy, children, ...rest }) {
  const { t } = useT()
  return (
    <button type="submit" className="btn btn--solid btn--sm" disabled={busy} {...rest}>
      {busy ? t('admin.ui.saving') : children === undefined ? t('common.save') : children}
    </button>
  )
}

/** Up / down buttons for reordering a row. */
export function MoveButtons({ onUp, onDown, label }) {
  const { t } = useT()
  return (
    <span className="adm-move">
      <button type="button" onClick={onUp} disabled={!onUp} aria-label={t('admin.ui.moveUp', { label })}>
        ↑
      </button>
      <button type="button" onClick={onDown} disabled={!onDown} aria-label={t('admin.ui.moveDown', { label })}>
        ↓
      </button>
    </span>
  )
}

/**
 * Warns before leaving with unsaved changes: closing or reloading the tab
 * (the browser's own question) and clicking any link inside the site (our
 * own question). Pass `message` to say what would be lost.
 */
export function useUnsavedWarning(dirty, message) {
  const ctx = useContext(AdminContext)
  const confirm = ctx?.confirm
  const navigate = useNavigate()
  const { t } = useT()
  useEffect(() => {
    if (!dirty) return undefined
    const warn = (e) => {
      e.preventDefault()
      e.returnValue = ''
    }
    const onClick = (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const a = e.target.closest?.('a[href]')
      if (!a || a.target === '_blank' || a.hasAttribute('download')) return
      const url = new URL(a.href, window.location.href)
      if (url.origin !== window.location.origin) return
      if (url.pathname === window.location.pathname && url.search === window.location.search) return
      e.preventDefault()
      e.stopPropagation()
      const go = () => navigate(url.pathname + url.search + url.hash)
      if (!confirm) {
        if (window.confirm(message || t('admin.ui.unsaved.body'))) go()
        return
      }
      confirm({
        title: t('admin.ui.unsaved.title'),
        body: message || t('admin.ui.unsaved.body'),
        action: t('admin.ui.unsaved.leave'),
      }).then((ok) => ok && go())
    }
    window.addEventListener('beforeunload', warn)
    document.addEventListener('click', onClick, true)
    return () => {
      window.removeEventListener('beforeunload', warn)
      document.removeEventListener('click', onClick, true)
    }
  }, [dirty, message, confirm, navigate, t])
}

/** A save bar that stays in view at the bottom of the screen while there are changes. */
export function StickySave({ dirty, busy, onSave, children }) {
  const { t } = useT()
  return (
    <div className={`adm-sticky-save${dirty ? ' is-dirty' : ''}`} role="region" aria-label={t('admin.ui.unsaved.region')}>
      <span className="adm-sticky-note" aria-live="polite">
        {busy ? t('admin.ui.saving') : dirty ? t('admin.ui.unsaved.note') : t('admin.ui.allSaved')}
      </span>
      <button type={onSave ? 'button' : 'submit'} className="btn btn--solid btn--sm" disabled={busy || !dirty} onClick={onSave}>
        {busy ? t('admin.ui.saving') : children === undefined ? t('common.save') : children}
      </button>
    </div>
  )
}
