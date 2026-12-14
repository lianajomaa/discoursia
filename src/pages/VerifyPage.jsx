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
import { useT } from '../i18n/index.jsx'

function VerifyPage() {
  const { serial = '' } = useParams()
  const { t, tr, isAr, date } = useT()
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
  // Arabic course title once the database returns it (course_title_ar), else English
  const courseTitle = (isAr && cert?.course_title_ar?.trim()) || cert?.course_title

  return (
    <>
      <PageHead tight eyebrow={t('info.verify.eyebrow')} title={<>{tr('info.verify.title', { em: <em>{t('info.verify.titleEm')}</em> })}</>} />
      <section className="band band--surface">
        <div className="wrap">
          {status === 'loading' ? (
            <AuthLoading label={t('info.verify.checking')} />
          ) : status === 'error' ? (
            <div className="verify-card">
              <h2>{t('learn.verify.error')}</h2>
              <button className="btn btn--solid" style={{ marginTop: 22 }} onClick={() => setAttempt((n) => n + 1)}>
                {t('info.verify.tryAgain')}
              </button>
            </div>
          ) : status === 'missing' ? (
            <div className="verify-card">
              <div className="seal bad">
                <ShieldAlert size={24} aria-hidden="true" />
              </div>
              <h2>{t('info.verify.missing')}</h2>
              <p className="what">
                {tr('info.verify.missingHint', { serial: <strong><bdi>{clean}</bdi></strong> })}
              </p>
            </div>
          ) : (
            <div className="verify-card">
              <div className={valid ? 'seal' : 'seal bad'}>
                {valid ? <BadgeCheck size={24} aria-hidden="true" /> : <ShieldAlert size={24} aria-hidden="true" />}
              </div>
              <h2>{valid ? t('info.verify.genuine') : t('info.verify.withdrawn')}</h2>
              <p className="who">{cert.learner_name}</p>
              <p className="what">{t('info.verify.completed', { course: courseTitle })}</p>
              <dl className="facts">
                <div>
                  <dt>{t('info.verify.issued')}</dt>
                  <dd>{date(cert.issued_at, 'long')}</dd>
                </div>
                <div>
                  <dt>{t('info.verify.id')}</dt>
                  <dd>{clean}</dd>
                </div>
              </dl>
              <p className="what" style={{ marginTop: 26, fontSize: 14 }}>
                {tr('info.verify.issuedBy', {
                  link: (
                    <Link to="/courses" style={{ textDecoration: 'underline' }}>
                      {t('info.verify.seeCourses')}
                    </Link>
                  ),
                })}
              </p>
            </div>
          )}
        </div>
      </section>
    </>
  )
}

export default VerifyPage
