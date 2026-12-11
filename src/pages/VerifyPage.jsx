/**
 * CERTIFICATE CHECK  —  /verify/:serial  (public, no account needed)
 *
 * An employer or university opens the link a learner shared. The database
 * function verify_certificate returns only the name, course and date for
 * that serial, never anything else about the learner.
 */

import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { BadgeCheck, ShieldAlert } from 'lucide-react'
import { supabase } from '../lib/supabase'
import PageHead from '../components/academy/PageHead'
import { AuthLoading } from '../components/auth/AuthParts'

const longDate = (iso) =>
  new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })

function VerifyPage() {
  const { serial = '' } = useParams()
  const clean = serial.trim().toUpperCase()
  const [state, setState] = useState({ serial: null, status: 'loading', data: null })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let active = true
    if (!supabase) {
      Promise.resolve().then(() => active && setState({ serial: clean, status: 'error', data: null }))
      return () => {
        active = false
      }
    }
    supabase.rpc('verify_certificate', { p_serial: clean }).then(({ data, error }) => {
      if (!active) return
      if (error) setState({ serial: clean, status: 'error', data: null })
      else {
        const row = Array.isArray(data) ? data[0] : data
        setState({ serial: clean, status: row ? 'found' : 'missing', data: row || null })
      }
    })
    return () => {
      active = false
    }
  }, [clean, attempt])

  const status = state.serial === clean ? state.status : 'loading'
  const cert = state.data
  const valid = status === 'found' && Boolean(cert?.is_valid)

  return (
    <>
      <PageHead tight eyebrow="Certificate check" title={<>Verify a <em>certificate</em>.</>} />
      <section className="band band--surface">
        <div className="wrap">
          {status === 'loading' ? (
            <AuthLoading label="Checking…" />
          ) : status === 'error' ? (
            <div className="verify-card">
              <h2>We could not check this certificate just now.</h2>
              <button className="btn btn--solid" style={{ marginTop: 22 }} onClick={() => setAttempt((n) => n + 1)}>
                Try again
              </button>
            </div>
          ) : status === 'missing' ? (
            <div className="verify-card">
              <div className="seal bad">
                <ShieldAlert size={24} aria-hidden="true" />
              </div>
              <h2>No certificate has this number.</h2>
              <p className="what">
                Check the number <strong>{clean}</strong> against the certificate. It looks like DSC-XX-XXXXXX.
              </p>
            </div>
          ) : (
            <div className="verify-card">
              <div className={valid ? 'seal' : 'seal bad'}>
                {valid ? <BadgeCheck size={24} aria-hidden="true" /> : <ShieldAlert size={24} aria-hidden="true" />}
              </div>
              <h2>{valid ? 'This certificate is genuine.' : 'This certificate has been withdrawn.'}</h2>
              <p className="who">{cert.learner_name}</p>
              <p className="what">completed {cert.course_title}</p>
              <dl className="facts">
                <div>
                  <dt>Issued</dt>
                  <dd>{longDate(cert.issued_at)}</dd>
                </div>
                <div>
                  <dt>Certificate ID</dt>
                  <dd>{clean}</dd>
                </div>
              </dl>
              <p className="what" style={{ marginTop: 26, fontSize: 14 }}>
                Issued by Discoursia.ai. <Link to="/courses" style={{ textDecoration: 'underline' }}>See the courses</Link>
              </p>
            </div>
          )}
        </div>
      </section>
    </>
  )
}

export default VerifyPage
