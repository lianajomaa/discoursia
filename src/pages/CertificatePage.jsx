/**
 * CERTIFICATE PAGE  —  /certificate/:slug
 * Specification section 17.
 *
 * The certificate is issued by the database (issue_certificate), which checks
 * every rule: all lessons complete, final assessment passed (once it has
 * questions), a plan that includes certificates, and a name on the profile.
 * Opening this page for a finished course asks for it; the same certificate,
 * serial and date come back every time after that.
 *
 * "Download Certificate" opens the print dialog ("Save as PDF"): no PDF
 * library, works everywhere, prints at full resolution. "Share" copies the
 * public verification link (/verify/SERIAL), not this private page.
 */

import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Award, Download, Share2 } from 'lucide-react'
import { useCatalog } from '../context/CatalogContext'
import { useProgress } from '../context/ProgressContext'
import PageHead from '../components/academy/PageHead'
import { ProgressRing } from '../components/academy/Progress'
import { AuthLoading } from '../components/auth/AuthParts'
import NotFoundPanel from '../components/learn/NotFoundPanel'
import markNavy from '../assets/mark-navy.png'
import wordNavy from '../assets/wordmark-navy.png'

/** Why the database said no, in plain words, with the way forward. */
const REFUSALS = {
  name_required: {
    text: 'Add your full name first. It is printed on the certificate.',
    to: '/dashboard',
    cta: 'Add my name',
  },
  plan_has_no_certificate: {
    text: 'Your current plan does not include certificates.',
    to: '/packages',
    cta: 'See packages',
  },
  no_access: {
    text: 'This course is not unlocked on your plan.',
    to: '/packages',
    cta: 'See packages',
  },
  lessons_incomplete: { text: 'A few lessons are still open.', to: null, cta: null },
  assessment_not_passed: { text: 'Pass the final assessment to finish the course.', to: null, cta: null },
  certificate_revoked: {
    text: 'This certificate has been withdrawn. Please contact us if you think this is a mistake.',
    to: '/contact',
    cta: 'Contact us',
  },
}

function refusal(error) {
  const code = Object.keys(REFUSALS).find((key) => String(error?.message || '').includes(key))
  return code
    ? REFUSALS[code]
    : { text: 'Your certificate could not be issued just now. Please try again.', to: null, cta: null, retry: true }
}

function CertificatePage() {
  const { slug } = useParams()
  const { getCourse } = useCatalog()
  const course = getCourse(slug)

  const { status, getCertificate, getCourseProgress, issueCertificate } = useProgress()
  const [copied, setCopied] = useState(false)
  const [issuing, setIssuing] = useState(false)
  const [problem, setProblem] = useState(null)
  const asked = useRef(false)

  const certificate = course ? getCertificate(course.slug) : null
  const progress = getCourseProgress(course)
  const ready = status === 'ready'

  const claim = async () => {
    setIssuing(true)
    setProblem(null)
    const { error } = await issueCertificate(course)
    setIssuing(false)
    if (error) setProblem(refusal(error))
  }

  // Finished but not issued yet: ask the database once, automatically.
  useEffect(() => {
    if (!ready || !course || certificate || !progress.isComplete || asked.current) return
    asked.current = true
    let active = true
    issueCertificate(course).then(({ error }) => {
      if (active && error) setProblem(refusal(error))
    })
    return () => {
      active = false
    }
  }, [ready, course, certificate, progress.isComplete, issueCertificate])

  if (!course) {
    return (
      <NotFoundPanel title="Certificate not found" text="That course does not exist." to="/dashboard" cta="Back to My learning" />
    )
  }

  if (!ready) return <AuthLoading label="Loading your certificate…" />

  /* ---------- not earned yet, or the database refused ---------- */
  if (!certificate) {
    const preparing = progress.isComplete && !problem
    const remaining = Math.max(0, progress.total - progress.completed)
    return (
      <>
        <PageHead
          tight
          eyebrow="Certificate"
          title={preparing ? <>Issuing your <em>certificate</em>…</> : <>Not yet <em>earned</em>.</>}
          lead={course.title}
        />
        <section className="band band--paper cert-band">
          <div className="wrap">
            <div className="cert-wait">
              <ProgressRing value={progress.percent} size={124} stroke={9} label={`${progress.percent}% of the course complete`}>
                <span className="pt-ring-big">{progress.percent}%</span>
              </ProgressRing>
              <div>
                {problem ? (
                  <p className="cert-wait-text" role="alert">
                    {problem.text}
                  </p>
                ) : (
                  <p className="cert-wait-text">
                    {preparing
                      ? 'Every step is done. Your certificate is being prepared.'
                      : `${remaining} ${remaining === 1 ? 'step' : 'steps'} to go. Complete every lesson${course.finalAssessment?.questionCount > 0 ? ' and pass the final assessment' : ''} to earn your certificate.`}
                  </p>
                )}
                <div className="cert-actions">
                  {problem?.to ? (
                    <Link to={problem.to} className="btn btn--solid">
                      {problem.cta}
                      <span className="arw">&rarr;</span>
                    </Link>
                  ) : null}
                  {problem && progress.isComplete && (problem.retry || problem.to === '/dashboard') ? (
                    <button type="button" onClick={claim} disabled={issuing} className="btn btn--ghost">
                      {issuing ? 'Trying…' : 'Try again'}
                    </button>
                  ) : null}
                  {!problem && !progress.isComplete ? (
                    <Link to={progress.nextLesson ? `/courses/${course.slug}/lessons/${progress.nextLesson.id}` : `/courses/${course.slug}/assessment`} className="btn btn--solid">
                      Continue the course<span className="arw">&rarr;</span>
                    </Link>
                  ) : null}
                  <Link to="/dashboard" className="btn btn--ghost">
                    Back to My learning
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      </>
    )
  }

  /* ---------- earned ---------- */
  const issued = new Date(certificate.issuedAt)
  const verifyUrl = `${window.location.origin}/verify/${certificate.serial}`
  const firstName = certificate.learnerName.trim().split(/\s+/)[0]

  const share = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ title: certificate.courseTitle, url: verifyUrl })
        return
      }
      await navigator.clipboard.writeText(verifyUrl)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      // The learner dismissed the share sheet, or the clipboard was blocked.
    }
  }

  return (
    <>
      <PageHead
        tight
        eyebrow="Certificate"
        title={certificate.revokedAt ? 'Certificate withdrawn.' : <>Congratulations, <em>{firstName}</em>.</>}
        lead={
          certificate.revokedAt
            ? 'This certificate is no longer valid. Please contact us if you think this is a mistake.'
            : 'You have completed the course. Here is your certificate.'
        }
      />
      <section className="band band--paper cert-band">
        <div className="wrap">
          <article id="certificate" className={`cert${certificate.revokedAt ? ' is-revoked' : ''}`}>
            <div className="cert-frame">
              <div className="cert-brand">
                <img src={markNavy} alt="" aria-hidden="true" />
                <img src={wordNavy} alt="Discoursia.ai" />
              </div>
              <p className="cert-k">Certificate of completion</p>
              <p className="cert-small">This is to certify that</p>
              <p className="cert-name">{certificate.learnerName}</p>
              <p className="cert-small">has successfully completed</p>
              <p className="cert-course">{certificate.courseTitle}</p>
              <div className="cert-foot">
                <div>
                  <span>Completion date</span>
                  <strong>{issued.toLocaleDateString('en-GB', { year: 'numeric', month: 'long', day: 'numeric' })}</strong>
                </div>
                <div className="cert-seal" aria-hidden="true">
                  <Award size={26} />
                </div>
                <div>
                  <span>Certificate ID</span>
                  <strong className="cert-serial">{certificate.serial}</strong>
                </div>
              </div>
              <p className="cert-verify">
                Verify at {window.location.host}/verify/{certificate.serial}
              </p>
            </div>
          </article>

          {!certificate.revokedAt ? (
            <>
              <div className="cert-actions is-center">
                <button type="button" onClick={() => window.print()} className="btn btn--solid">
                  <Download size={15} aria-hidden="true" /> Download certificate
                </button>
                <button type="button" onClick={share} className="btn btn--ghost">
                  <Share2 size={15} aria-hidden="true" /> {copied ? 'Verification link copied' : 'Share certificate'}
                </button>
                <Link to="/dashboard" className="btn btn--ghost">
                  Back to My learning
                </Link>
              </div>
              <p className="cert-note">
                Choose “Save as PDF” in the print window to keep a copy. Sharing sends the public verification link,
                which shows only your name, the course and the date.
              </p>
            </>
          ) : (
            <div className="cert-actions is-center">
              <Link to="/contact" className="btn btn--solid">
                Contact us
              </Link>
            </div>
          )}
        </div>
      </section>
    </>
  )
}

export default CertificatePage
