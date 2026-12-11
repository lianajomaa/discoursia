/**
 * "Check your email" panel, shown after sign-up. Lets the person send the
 * confirmation link again (once a minute, to stay inside Supabase's limits).
 */

import { Link } from 'react-router-dom'
import { useResend } from './useResend'
import { Notice } from '../../components/auth/AuthParts'

function CheckEmail({ email, next, onRestart }) {
  const { wait, message, resend } = useResend(email, next)

  return (
    <div className="auth-card">
      <h2>Confirm your email</h2>
      <p className="sub">
        We sent a link to <strong>{email}</strong>. Open it to finish creating your
        account. It can take a minute to arrive; check your spam folder too.
      </p>

      {message ? <Notice tone={message.tone}>{message.text}</Notice> : null}

      <div className="auth-actions">
        <button type="button" className="btn btn--ghost" onClick={resend} disabled={wait > 0}>
          {wait > 0 ? `Send again in ${wait}s` : 'Send the link again'}
        </button>
      </div>

      <p className="auth-alt" style={{ marginTop: '18px' }}>
        Wrong address?{' '}
        <button type="button" className="auth-link" onClick={onRestart}>
          Start again
        </button>
        <br />
        Already have an account? <Link to="/signin">Sign in</Link>
      </p>
    </div>
  )
}

export default CheckEmail
