/**
 * "Check your email" panel, shown after sign-up. Says where the link will
 * take them, and lets them send it again (once a minute, to stay inside the
 * email service's limits).
 */

import { Link } from 'react-router-dom'
import { useResend } from './useResend'
import { Notice } from '../../components/auth/AuthParts'
import { useT } from '../../i18n/index.jsx'

function CheckEmail({ email, next, onRestart }) {
  const { t, tr } = useT()
  const { wait, message, resend } = useResend(email, next)

  return (
    <div className="auth-card">
      <h2>{t('portal.check.h2')}</h2>
      <p className="sub">
        {tr('portal.check.text', { email: <strong>{email}</strong> })}
      </p>
      <p className="sub">{next ? t('portal.check.thenCourse') : t('portal.check.thenDash')}</p>

      {message ? <Notice tone={message.tone}>{message.text}</Notice> : null}

      <div className="auth-actions">
        <button type="button" className="btn btn--ghost" onClick={resend} disabled={wait > 0}>
          {wait > 0 ? t('portal.resend.wait', { s: wait }) : t('portal.resend.button')}
        </button>
      </div>

      <p className="auth-alt auth-alt--in">
        {t('portal.check.wrong')}{' '}
        <button type="button" className="auth-link" onClick={onRestart}>
          {t('portal.check.restart')}
        </button>
        <br />
        {t('portal.check.already')}{' '}
        <Link to={next ? `/signin?next=${encodeURIComponent(next)}` : '/signin'}>{t('portal.signIn')}</Link>
      </p>
    </div>
  )
}

export default CheckEmail
