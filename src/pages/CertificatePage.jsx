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
import { Award } from 'lucide-react'
import { useCatalog } from '../context/CatalogContext'
import { useProgress } from '../context/ProgressContext'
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
      <section className="px-8 py-24 md:px-12">
        <div className="mx-auto max-w-5xl">
          <h1 className="font-serif text-3xl font-medium text-navy">Certificate not found</h1>
          <Link to="/dashboard" className="mt-6 inline-block rounded-md bg-navy px-5 py-2.5 text-sm font-medium text-white">
            Back to My learning
          </Link>
        </div>
      </section>
    )
  }

  if (!ready) {
    return (
      <section className="px-8 py-24 text-center md:px-12">
        <p className="text-sm text-navy/60">Loading your certificate…</p>
      </section>
    )
  }

  /* ---------- not earned yet, or the database refused ---------- */
  if (!certificate) {
    return (
      <section className="px-8 py-20 md:px-12 md:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <Award size={32} className="mx-auto text-navy/30" aria-hidden="true" />
          <h1 className="mt-5 font-serif text-3xl font-medium text-navy md:text-4xl">
            {progress.isComplete && !problem ? 'Issuing your certificate…' : 'Not yet earned'}
          </h1>

          {problem ? (
            <p className="mt-4 text-sm leading-relaxed text-navy/80 md:text-base" role="alert">
              {problem.text}
            </p>
          ) : (
            <p className="mt-4 text-sm leading-relaxed text-navy/75 md:text-base">
              Complete every lesson{course.finalAssessment?.questionCount > 0 ? ' and pass the final assessment' : ''} for{' '}
              <span className="font-medium text-navy">{course.title}</span> to earn your Certificate of
              Completion. You&apos;re {progress.percent}% of the way there.
            </p>
          )}

          <div className="mx-auto mt-7 max-w-sm">
            <div
              className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100"
              role="progressbar"
              aria-valuenow={progress.percent}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div className="h-full rounded-full bg-navy transition-all" style={{ width: `${progress.percent}%` }} />
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            {problem?.to ? (
              <Link to={problem.to} className="rounded-md bg-navy px-6 py-3 text-sm font-medium text-white transition hover:bg-navy/90">
                {problem.cta}
              </Link>
            ) : null}
            {problem && progress.isComplete && (problem.retry || problem.to === '/dashboard') ? (
              <button
                onClick={claim}
                disabled={issuing}
                className="rounded-md border border-navy/30 px-6 py-3 text-sm font-medium text-navy transition hover:bg-slate-50 disabled:opacity-50"
              >
                {issuing ? 'Trying…' : 'Try again'}
              </button>
            ) : null}
            <Link to={`/courses/${course.slug}`} className="text-[13px] text-navy/70 hover:underline">
              Back to course
            </Link>
          </div>
        </div>
      </section>
    )
  }

  /* ---------- earned ---------- */
  const issued = new Date(certificate.issuedAt)
  const verifyUrl = `${window.location.origin}/verify/${certificate.serial}`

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
    <section className="px-8 py-14 md:px-12 md:py-16">
      <div className="mx-auto max-w-3xl">
        <div className="text-center print:hidden">
          <h1 className="font-serif text-3xl font-medium tracking-tight text-navy md:text-4xl">
            {certificate.revokedAt ? 'Certificate withdrawn' : 'Congratulations!'}
          </h1>
          <p className="mt-3 text-sm text-navy/75 md:text-base">
            {certificate.revokedAt
              ? 'This certificate is no longer valid. Please contact us if you think this is a mistake.'
              : 'You have successfully completed this course.'}
          </p>
        </div>

        {/* ---------- the certificate itself ---------- */}
        <article
          id="certificate"
          className="mt-10 rounded-xl border-2 border-navy/15 bg-white px-6 py-12 text-center sm:px-8 md:px-14 md:py-16 print:mt-0 print:rounded-none print:border"
        >
          <div className="flex items-center justify-center gap-2.5">
            <img src={markNavy} alt="" className="h-9 w-auto" aria-hidden="true" />
            <img src={wordNavy} alt="Discoursia.ai" className="h-5 w-auto" />
          </div>

          <p className="mt-10 text-[11px] tracking-[0.28em] text-navy/50">CERTIFICATE OF COMPLETION</p>

          <p className="mt-8 text-[13px] text-navy/60">This is to certify that</p>
          <p className="mt-2 break-words font-serif text-3xl font-medium text-navy md:text-4xl">
            {certificate.learnerName}
          </p>

          <p className="mt-8 text-[13px] text-navy/60">has successfully completed</p>
          <p className="mt-2 font-serif text-2xl font-medium leading-snug text-navy md:text-3xl">
            {certificate.courseTitle}
          </p>

          <div className="mx-auto mt-12 flex max-w-md flex-col gap-6 border-t border-slate-200 pt-8 sm:flex-row sm:justify-around">
            <div>
              <p className="text-[10px] tracking-[0.18em] text-navy/45">COMPLETION DATE</p>
              <p className="mt-1 text-[13px] font-medium text-navy">
                {issued.toLocaleDateString('en-GB', { year: 'numeric', month: 'long', day: 'numeric' })}
              </p>
            </div>
            <div>
              <p className="text-[10px] tracking-[0.18em] text-navy/45">CERTIFICATE ID</p>
              <p className="mt-1 font-mono text-[13px] font-medium text-navy">{certificate.serial}</p>
            </div>
          </div>

          <p className="mt-8 break-words text-[11px] text-navy/45">
            Verify at {window.location.host}/verify/{certificate.serial}
          </p>
        </article>

        {/* ---------- actions ---------- */}
        {!certificate.revokedAt ? (
          <>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-4 print:hidden">
              <button
                onClick={() => window.print()}
                className="rounded-md bg-navy px-6 py-3 text-sm font-medium text-white transition hover:bg-navy/90"
              >
                Download Certificate
              </button>
              <button
                onClick={share}
                className="rounded-md border border-navy/30 px-6 py-3 text-sm font-medium text-navy transition hover:bg-slate-50"
              >
                {copied ? 'Verification link copied' : 'Share Certificate'}
              </button>
              <Link to="/dashboard" className="text-[13px] text-navy/70 hover:underline">
                Back to My learning
              </Link>
            </div>
            <p className="mt-4 text-center text-[12px] text-navy/50 print:hidden">
              Choose “Save as PDF” in the print dialog to keep a copy. Sharing sends the public
              verification link, which shows only your name, the course and the date.
            </p>
          </>
        ) : null}
      </div>

      {/* Print only the certificate, not the header, footer or buttons. */}
      <style>{`
        @media print {
          header, footer { display: none !important; }
          body { background: #fff; }
          @page { margin: 12mm; }
        }
      `}</style>
    </section>
  )
}

export default CertificatePage
