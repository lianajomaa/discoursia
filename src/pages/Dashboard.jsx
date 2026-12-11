/**
 * STUDENT PORTAL  —  /dashboard  ("My learning")
 *
 * 01 Continue where you left off · 02 My courses · 03 My plan ·
 * 04 My certificates · 05 My details (the name on certificates).
 *
 * Everything comes from the database through useProgress() and useAuth().
 */

import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Award } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useCatalog } from '../context/CatalogContext'
import { useProgress } from '../context/ProgressContext'
import CourseCard from '../components/academy/CourseCard'
import PageHead from '../components/academy/PageHead'
import SectionHead from '../components/academy/SectionHead'
import Reveal from '../components/academy/Reveal'
import { AuthLoading, Field } from '../components/auth/AuthParts'
import { LoadProblem } from '../components/CatalogGate'

const longDate = (iso) =>
  new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })

function NameForm() {
  const { profile, user } = useAuth()
  const { setLearnerName } = useProgress()
  const [draft, setDraft] = useState(null)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState(null) // { ok, text }

  const value = draft ?? profile?.full_name ?? ''

  const save = async (event) => {
    event.preventDefault()
    const name = value.trim()
    if (!name) {
      setMessage({ ok: false, text: 'Please enter your name.' })
      return
    }
    setBusy(true)
    setMessage(null)
    const { error } = await setLearnerName(name)
    setBusy(false)
    if (error) {
      setMessage({ ok: false, text: 'Your name could not be saved. Please try again.' })
    } else {
      setDraft(null)
      setMessage({ ok: true, text: 'Saved.' })
    }
  }

  return (
    <div className="panel">
      <span className="k">Your details</span>
      <h3>The name on your certificates</h3>
      <p>Write it exactly as you would like it printed. Certificates already issued keep the name they were issued with.</p>
      <form className="name-form" onSubmit={save} noValidate>
        <Field
          label="Full name"
          autoComplete="name"
          maxLength={120}
          value={value}
          onChange={(e) => setDraft(e.target.value)}
          error={message && !message.ok ? message.text : ''}
        />
        <button type="submit" className="btn btn--solid" disabled={busy}>
          {busy ? 'Saving…' : 'Save'}
        </button>
        {message?.ok ? <span className="ok" role="status">{message.text}</span> : null}
      </form>
      <dl className="facts">
        <div>
          <dt>Email</dt>
          <dd>{user?.email}</dd>
        </div>
        <div>
          <dt>Track</dt>
          <dd>{profile?.track === 'professional' ? 'Professional' : 'Student'}</dd>
        </div>
      </dl>
    </div>
  )
}

function PlanPanel() {
  const { subscription, unlockedSlugs } = useProgress()
  const { getCourse } = useCatalog()

  if (!subscription) {
    return (
      <div className="panel">
        <span className="k">Your plan</span>
        <h3>Free</h3>
        <p>You can open the free preview lesson of every course. A package opens the full courses and the certificate.</p>
        <div className="actions">
          <Link className="btn btn--solid" to="/packages">
            See packages<span className="arw">&rarr;</span>
          </Link>
        </div>
      </div>
    )
  }

  const limit = subscription.courseLimit
  const titles = unlockedSlugs.map((slug) => getCourse(slug)?.title).filter(Boolean)

  return (
    <div className="panel">
      <span className="k">Your plan</span>
      <h3>{subscription.planName}</h3>
      <dl className="facts">
        <div>
          <dt>Active until</dt>
          <dd>{subscription.endsAt ? longDate(subscription.endsAt) : 'No end date'}</dd>
        </div>
        <div>
          <dt>Courses</dt>
          <dd>{limit == null ? 'Every course' : `${unlockedSlugs.length} of ${limit} unlocked`}</dd>
        </div>
        <div>
          <dt>Certificates</dt>
          <dd>{subscription.includesCertificate ? 'Included' : 'Not included'}</dd>
        </div>
      </dl>
      {titles.length > 0 ? <p>Unlocked: {titles.join(', ')}.</p> : (
        <p>Open any lesson of a course to unlock it with your plan.</p>
      )}
    </div>
  )
}

function Dashboard() {
  const { profile } = useAuth()
  const { getCourse } = useCatalog()
  const { status, reload, enrolledSlugs, certificates, getCourseProgress } = useProgress()

  if (status === 'loading') return <AuthLoading label="Loading your learning…" />
  if (status === 'error') return <LoadProblem title="We could not load your progress." onRetry={reload} />

  const firstName = (profile?.full_name || '').split(' ')[0]
  const enrolledCourses = enrolledSlugs.map(getCourse).filter(Boolean)

  // The course to surface first: started, not finished, furthest along.
  const active =
    enrolledCourses
      .map((course) => ({ course, progress: getCourseProgress(course) }))
      .filter(({ progress }) => !progress.isComplete)
      .sort((a, b) => b.progress.percent - a.progress.percent)[0] || null

  let n = 0
  const no = () => String(++n).padStart(2, '0')

  return (
    <>
      <PageHead
        tight
        eyebrow="My learning"
        title={firstName ? `Welcome back, ${firstName}.` : 'Welcome back.'}
        lead={enrolledCourses.length > 0 ? 'Pick up where you left off.' : 'Choose a course to begin.'}
      />

      {active ? (
        <section className="band band--surface">
          <div className="wrap">
            <SectionHead no={no()} label="Continue" title={<>Where you <em>left off</em>.</>} />
            <Reveal>
              <Link
                className="xcard resume"
                to={
                  active.progress.resumeLesson
                    ? `/courses/${active.course.slug}/lessons/${active.progress.resumeLesson.id}`
                    : `/courses/${active.course.slug}`
                }
              >
                <span className="k">{active.course.audience === 'students' ? 'University students' : 'Professionals'}</span>
                <h3>{active.course.title}</h3>
                <div className="bar">
                  <div className="row">
                    <span>{active.progress.percent}% complete</span>
                    <span>
                      {active.progress.completed} of {active.progress.total}
                    </span>
                  </div>
                  <div
                    className="track"
                    role="progressbar"
                    aria-valuenow={active.progress.percent}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`${active.course.title} progress`}
                  >
                    <div className="fill" style={{ width: `${active.progress.percent}%` }} />
                  </div>
                </div>
                <div className="foot">
                  <span>
                    Continue learning
                    {active.progress.resumeLesson ? (
                      <span className="next">{active.progress.resumeLesson.title}</span>
                    ) : null}
                  </span>
                  <span className="orb" aria-hidden="true">
                    <ArrowRight size={16} />
                  </span>
                </div>
              </Link>
            </Reveal>
          </div>
        </section>
      ) : null}

      <section className={`band ${active ? 'band--paper' : 'band--surface'}`}>
        <div className="wrap">
          <SectionHead no={no()} label="My courses" title={<>Your <em>courses</em>.</>} />
          {enrolledCourses.length > 0 ? (
            <div className="courses">
              {enrolledCourses.map((course, i) => (
                <Reveal key={course.slug} delay={i * 90} className="fill">
                  <CourseCard course={course} />
                </Reveal>
              ))}
            </div>
          ) : (
            <div className="empty-note">
              <p>You have not started a course yet.</p>
              <Link className="btn btn--solid" to="/courses">
                Browse courses<span className="arw">&rarr;</span>
              </Link>
            </div>
          )}
        </div>
      </section>

      <section className={`band ${active ? 'band--surface' : 'band--paper'}`}>
        <div className="wrap">
          <SectionHead no={no()} label="Plan and details" title={<>Your <em>account</em>.</>} />
          <div className="portal-two">
            <PlanPanel />
            <NameForm />
          </div>
        </div>
      </section>

      <section className={`band ${active ? 'band--paper' : 'band--surface'}`}>
        <div className="wrap">
          <SectionHead no={no()} label="My certificates" title={<>What you have <em>earned</em>.</>} />
          {certificates.length > 0 ? (
            <div className="certs">
              {certificates.map((certificate) => (
                <Link key={certificate.serial} className="xcard cert-card" to={`/certificate/${certificate.courseSlug}`}>
                  <span className="k">{certificate.serial}</span>
                  <h3>{certificate.courseTitle}</h3>
                  <p>
                    Issued {longDate(certificate.issuedAt)}
                    {certificate.revokedAt ? ' · revoked' : ''}
                  </p>
                  <div className="foot">
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                      <Award size={15} aria-hidden="true" />
                      View certificate
                    </span>
                    <span className="orb" aria-hidden="true">
                      <ArrowRight size={16} />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="empty-note">
              <p>Finish every lesson of a course and pass its final assessment to earn your certificate.</p>
            </div>
          )}
        </div>
      </section>
    </>
  )
}

export default Dashboard
