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
import NextCourse from '../components/academy/NextCourse'
import { Award, Download, Share2 } from 'lucide-react'
import { useCatalog } from '../context/CatalogContext'
import { useProgress } from '../context/ProgressContext'
import PageHead from '../components/academy/PageHead'
import { ProgressRing } from '../components/academy/Progress'
import { AuthLoading } from '../components/auth/AuthParts'
import NotFoundPanel from '../components/learn/NotFoundPanel'
import LoadError from '../components/learn/LoadError'
import { isNetworkError } from '../lib/learning'
import markNavy from '../assets/mark-navy.png'
import wordNavy from '../assets/wordmark-navy.png'
import { useT } from '../i18n/index.jsx'

/** Why the database said no, in plain words, with the way forward. */
// The words are in src/i18n/*/portal.js: portal.cert.refuse.<code>
const REFUSALS = {
  name_required: { to: '/account', ctaKey: 'portal.cert.addName' },
  plan_has_no_certificate: { to: '/packages', ctaKey: 'learn.locked.seePlans' },
  no_access: { to: '/packages', ctaKey: 'learn.locked.seePlans' },
  lessons_incomplete: { to: null, ctaKey: null },
  assessment_not_passed: { to: null, ctaKey: null },
  certificate_revoked: { to: '/contact', ctaKey: 'portal.contactUs' },
}

function refusal(error) {
  if (isNetworkError(error)) return { textKey: 'learn.err.network', to: null, ctaKey: null, retry: true }
  const code = Object.keys(REFUSALS).find((key) => String(error?.message || '').includes(key))
  return code
    ? { ...REFUSALS[code], textKey: `portal.cert.refuse.${code}` }
    : { textKey: 'portal.cert.refuse.generic', to: null, ctaKey: null, retry: true }
}

function CertificatePage() {
  const { slug } = useParams()
  const { getCourse } = useCatalog()
  const course = getCourse(slug)
  const { t, tr, isAr, date } = useT()

  const { status, error: loadError, reload, getCertificate, getCourseProgress, issueCertificate } = useProgress()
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
      <NotFoundPanel title={t('portal.cert.notFound')} text={t('portal.cert.noCourse')} to="/dashboard" cta={t('portal.backMyLearning')} />
    )
  }

  if (status === 'error') {
    return (
      <section className="band band--paper cert-band">
        <div className="wrap">
          <LoadError error={loadError} onRetry={reload} fallback="learn.err.progress" className="pt-empty lf-note" />
        </div>
      </section>
    )
  }
  if (!ready) return <AuthLoading label={t('portal.cert.loading')} />

  /* ---------- not earned yet, or the database refused ---------- */
  if (!certificate) {
    const preparing = progress.isComplete && !problem
    const remaining = Math.max(0, progress.total - progress.completed)
    return (
      <>
        <PageHead
          tight
          eyebrow={t('portal.cert.eyebrow')}
          title={
            preparing
              ? tr('portal.cert.issuing', { em: <em>{t('portal.cert.issuingEm')}</em> })
              : tr('portal.cert.notYet', { em: <em>{t('portal.cert.notYetEm')}</em> })
          }
          lead={course.title}
        />
        <section className="band band--paper cert-band">
          <div className="wrap">
            <div className="cert-wait">
              <ProgressRing value={progress.percent} size={124} stroke={9} label={t('portal.cert.ringLabel', { pct: progress.percent })}>
                <span className="pt-ring-big">{progress.percent}%</span>
              </ProgressRing>
              <div>
                {problem ? (
                  <p className="cert-wait-text" role="alert">
                    {t(problem.textKey)}
                  </p>
                ) : (
                  <p className="cert-wait-text">
                    {preparing
                      ? t('portal.cert.preparing')
                      : `${t('portal.cert.stepsToGo', { count: remaining })} ${t(
                          course.finalAssessment?.questionCount > 0 ? 'portal.cert.howWithFinal' : 'portal.cert.how'
                        )}`}
                  </p>
                )}
                <div className="cert-actions">
                  {problem?.to ? (
                    <Link to={problem.to} className="btn btn--solid">
                      {t(problem.ctaKey)}
                      <span className="arw">&rarr;</span>
                    </Link>
                  ) : null}
                  {problem && progress.isComplete && (problem.retry || problem.to === '/account') ? (
                    <button type="button" onClick={claim} disabled={issuing} className={problem.to ? 'btn btn--ghost' : 'btn btn--solid'}>
                      {issuing ? t('portal.cert.trying') : t('common.tryAgain')}
                    </button>
                  ) : null}
                  {(!problem && !progress.isComplete) || (problem && !problem.to && !problem.retry) ? (
                    <Link to={progress.nextLesson ? `/courses/${course.slug}/lessons/${progress.nextLesson.id}` : progress.isComplete ? `/courses/${course.slug}` : `/courses/${course.slug}/assessment`} className="btn btn--solid">
                      {t('portal.cert.continue')}<span className="arw">&rarr;</span>
                    </Link>
                  ) : null}
                  <Link to="/dashboard" className="btn btn--ghost">
                    {t('portal.backMyLearning')}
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
  // In Arabic the course title comes from the (already Arabic) catalogue;
  // the stored title is the English one at the time of issue.
  const courseTitle = (isAr && course.title) || certificate.courseTitle
  const verifyUrl = `${window.location.origin}/verify/${certificate.serial}`
  const firstName = certificate.learnerName.trim().split(/\s+/)[0]

  const share = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ title: courseTitle, url: verifyUrl })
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
        eyebrow={t('portal.cert.eyebrow')}
        title={
          certificate.revokedAt
            ? t('portal.cert.withdrawn')
            : tr('portal.cert.congrats', { name: <em>{firstName}</em> })
        }
        lead={certificate.revokedAt ? t('portal.cert.withdrawnLead') : t('portal.cert.doneLead')}
      />
      <section className="band band--paper cert-band">
        <div className="wrap">
          <article id="certificate" className={`cert${certificate.revokedAt ? ' is-revoked' : ''}`}>
            <div className="cert-frame">
              <div className="cert-brand">
                <img src={markNavy} alt="" aria-hidden="true" />
                <img src={wordNavy} alt="Discoursia.ai" />
              </div>
              <p className="cert-k">{t('portal.cert.k')}</p>
              <p className="cert-small">{t('portal.cert.certify')}</p>
              <p className="cert-name">{certificate.learnerName}</p>
              <p className="cert-small">{t('portal.cert.completed')}</p>
              <p className="cert-course">{courseTitle}</p>
              <div className="cert-foot">
                <div>
                  <span>{t('portal.cert.date')}</span>
                  <strong>{date(certificate.issuedAt, 'long')}</strong>
                </div>
                <div className="cert-seal" aria-hidden="true">
                  <Award size={26} />
                </div>
                <div>
                  <span>{t('portal.cert.id')}</span>
                  <strong className="cert-serial ltr">{certificate.serial}</strong>
                </div>
              </div>
              <p className="cert-verify">
                {tr('portal.cert.verify', {
                  url: <span className="ltr">{`${window.location.host}/verify/${certificate.serial}`}</span>,
                })}
              </p>
            </div>
          </article>

          {!certificate.revokedAt ? (
            <>
              <div className="cert-actions is-center">
                <button type="button" onClick={() => window.print()} className="btn btn--solid">
                  <Download size={15} aria-hidden="true" /> {t('portal.cert.download')}
                </button>
                <button type="button" onClick={share} className="btn btn--ghost">
                  <Share2 size={15} aria-hidden="true" /> {copied ? t('portal.cert.copied') : t('portal.cert.share')}
                </button>
                <Link to="/dashboard" className="btn btn--ghost">
                  {t('portal.backMyLearning')}
                </Link>
              </div>
              <p className="cert-note">{t('portal.cert.note')}</p>
              {/* every ending leads somewhere: the next course (part 9) */}
              <NextCourse exceptSlug={course.slug} />
            </>
          ) : (
            <div className="cert-actions is-center">
              <Link to="/contact" className="btn btn--solid">
                {t('portal.contactUs')}
              </Link>
            </div>
          )}
        </div>
      </section>
    </>
  )
}

export default CertificatePage
