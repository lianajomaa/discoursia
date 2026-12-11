/**
 * STUDENT PORTAL  —  /dashboard  ("My learning")
 * Design: docs/platform-upgrade.md, part 1.
 *
 * 1 Navy banner with streak and weekly goal   2 Continue learning
 * 3 Four numbers   4 My courses + learning path   5 Achievements
 * 6 Certificates   (then Your details: the name on certificates)
 *
 * Course progress comes from useProgress() (the student's own rows);
 * numbers, streak, week and achievements from my_learning_stats() in the
 * database. Nothing here is sample data: every part has an empty state.
 */

import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Award,
  BookOpen,
  Check,
  CircleCheck,
  Clock,
  Flame,
  GraduationCap,
  Layers,
  Lock,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useCatalog } from '../context/CatalogContext'
import { useProgress } from '../context/ProgressContext'
import { getLessons, questionCount } from '../lib/courseHelpers'
import { ACHIEVEMENTS, saveWeeklyGoal, splitMinutes, useLearningStats } from '../lib/portal'
import CountUp from '../components/academy/CountUp'
import Reveal from '../components/academy/Reveal'
import { ProgressBar, ProgressRing } from '../components/academy/Progress'
import { AuthLoading, Field } from '../components/auth/AuthParts'
import { LoadProblem } from '../components/CatalogGate'

const longDate = (iso) =>
  new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })

const DAY_LETTERS = ['S', 'M', 'T', 'W', 'T', 'F', 'S']
const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const ACHIEVEMENT_ICONS = {
  first_lesson: BookOpen,
  first_check: CircleCheck,
  streak_5: Flame,
  module_complete: Layers,
  course_complete: GraduationCap,
  first_certificate: Award,
}

const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`

/* ------------------------------------------------------------------ *
 * Where each course stands
 * ------------------------------------------------------------------ */

function useCourseStates() {
  const { courses } = useCatalog()
  const { isEnrolled, isLessonComplete, getCourseProgress, getAssessment, getCertificate } = useProgress()

  return courses.map((course) => {
    const lessons = getLessons(course)
    const done = (lesson) => isLessonComplete(course.slug, lesson.id)
    const progress = getCourseProgress(course)
    const hasFinal = Boolean(course.finalAssessment && questionCount(course.finalAssessment) > 0)
    const finalPassed = Boolean(getAssessment(course.slug)?.passed)
    const allLessonsDone = lessons.length > 0 && lessons.every(done)
    const certificate = getCertificate(course.slug)
    const started = isEnrolled(course.slug) || progress.completed > 0

    // the lesson to continue: the last one opened if not done, else the next not done after it
    const last = progress.resumeLesson
    const lastIndex = last ? lessons.findIndex((l) => l.id === last.id) : -1
    const lesson =
      last && !done(last)
        ? last
        : lessons.slice(lastIndex + 1).find((l) => !done(l)) || lessons.find((l) => !done(l)) || null

    let target
    if (lesson) {
      const moduleIndex = course.modules.findIndex((m) => m.lessons.some((l) => l.id === lesson.id))
      target = {
        kind: 'lesson',
        to: `/courses/${course.slug}/lessons/${lesson.id}`,
        title: lesson.title,
        place: `Module ${moduleIndex + 1} · Lesson ${lessons.findIndex((l) => l.id === lesson.id) + 1}`,
        minutes: lesson.durationMinutes,
        lesson,
      }
    } else if (hasFinal && !finalPassed) {
      target = {
        kind: 'assessment',
        to: `/courses/${course.slug}/assessment`,
        title: course.finalAssessment.title || 'Final assessment',
        place: 'Final assessment',
        minutes: null,
      }
    } else {
      target = {
        kind: 'certificate',
        to: `/certificate/${course.slug}`,
        title: certificate ? 'Your certificate' : 'Claim your certificate',
        place: 'Certificate',
        minutes: null,
      }
    }

    const minutes = lessons.reduce((n, l) => n + (l.durationMinutes || 0), 0)
    const hours = course.durationHours ?? Math.round((minutes / 60) * 10) / 10

    return {
      course,
      lessons,
      done,
      progress,
      hasFinal,
      finalPassed,
      allLessonsDone,
      certificate,
      started,
      target,
      hours,
      remaining: Math.max(0, progress.total - progress.completed),
      status: certificate
        ? 'Certified'
        : progress.isComplete
          ? 'Completed'
          : started
            ? 'In progress'
            : 'Not started',
    }
  })
}

/* ------------------------------------------------------------------ *
 * 1. Banner: streak and weekly goal
 * ------------------------------------------------------------------ */

function StreakCard({ stats }) {
  const days = stats.data?.streak_days ?? 0
  const week = stats.data?.week || Array.from({ length: 7 }, () => ({}))
  return (
    <div className="pt-glass">
      <span className="pt-glass-k">
        <Flame size={14} aria-hidden="true" /> Learning streak
      </span>
      <p className="pt-glass-v">
        {stats.data ? <CountUp to={days} /> : '–'} <span className="unit">{days === 1 ? 'day in a row' : 'days in a row'}</span>
      </p>
      <ol className="pt-days" aria-label="This week">
        {week.map((day, i) => {
          const state = day.active ? 'is-active' : day.future ? 'is-future' : 'is-missed'
          const label = `${DAY_NAMES[i]}${day.today ? ' (today)' : ''}: ${
            day.active ? 'active' : day.future ? 'still to come' : day.today ? 'not yet' : 'no activity'
          }`
          return (
            <li key={i} className={`${state}${day.today ? ' is-today' : ''}`} title={stats.data ? label : undefined}>
              <span className="dot" aria-hidden="true" />
              <span className="letter" aria-hidden="true">
                {DAY_LETTERS[i]}
              </span>
              {stats.data ? <span className="sr-only">{label}</span> : null}
            </li>
          )
        })}
      </ol>
    </div>
  )
}

function GoalCard({ stats, userId }) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(5)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const goal = stats.data?.weekly_goal ?? 5
  const doneThisWeek = stats.data?.lessons_this_week ?? 0

  const open = () => {
    setDraft(goal)
    setError('')
    setEditing(true)
  }

  const save = async (event) => {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      await saveWeeklyGoal(userId, draft)
      setEditing(false)
      stats.reload()
    } catch {
      setError('Could not save. Try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="pt-glass">
      <span className="pt-glass-k">Weekly goal</span>
      {editing ? (
        <form className="pt-goal-form" onSubmit={save}>
          <label>
            <span>Lessons a week</span>
            <select value={draft} onChange={(e) => setDraft(Number(e.target.value))} autoFocus>
              {Array.from({ length: 14 }, (_, i) => i + 1).map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </label>
          <div className="pt-goal-actions">
            <button type="submit" className="pt-glass-btn is-solid" disabled={busy}>
              {busy ? 'Saving…' : 'Save'}
            </button>
            <button type="button" className="pt-glass-btn" onClick={() => setEditing(false)}>
              Cancel
            </button>
          </div>
          {error ? (
            <p className="pt-goal-error" role="alert">
              {error}
            </p>
          ) : null}
        </form>
      ) : (
        <div className="pt-goal">
          <ProgressRing
            value={goal ? (Math.min(doneThisWeek, goal) / goal) * 100 : 0}
            size={62}
            stroke={5}
            tone="dark"
            label={`${doneThisWeek} of ${goal} lessons this week`}
          >
            {stats.data ? `${doneThisWeek}/${goal}` : '–'}
          </ProgressRing>
          <div>
            <p className="pt-goal-text">
              {stats.data
                ? doneThisWeek >= goal
                  ? 'Goal reached this week.'
                  : `${plural(goal - doneThisWeek, 'lesson')} to go this week.`
                : 'Lessons this week'}
            </p>
            <button type="button" className="pt-glass-link" onClick={open} disabled={!stats.data}>
              Change goal
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ *
 * 2. Continue learning
 * ------------------------------------------------------------------ */

function ContinueCard({ current, finishedAll }) {
  if (!current) {
    return (
      <Reveal className="pt-continue is-empty">
        <div className="pt-continue-main">
          <span className="pt-k">{finishedAll ? 'All caught up' : 'Start learning'}</span>
          <h2>{finishedAll ? 'You have finished every course you started.' : 'Pick your first course.'}</h2>
          <p className="pt-continue-meta">
            {finishedAll
              ? 'Choose your next course whenever you are ready.'
              : 'Short lessons, real exercises and a certificate at the end. Your progress will show here.'}
          </p>
          <div className="pt-continue-actions">
            <Link className="btn btn--solid" to="/courses">
              Browse courses<span className="arw">&rarr;</span>
            </Link>
          </div>
        </div>
        <div className="pt-continue-ring" aria-hidden="true">
          <span className="pt-empty-ring">
            <BookOpen size={34} />
          </span>
        </div>
      </Reveal>
    )
  }

  const { course, progress, target } = current
  const button = {
    lesson: 'Continue lesson',
    assessment: 'Take the final assessment',
    certificate: current.certificate ? 'View certificate' : 'Get your certificate',
  }[target.kind]

  return (
    <Reveal className="pt-continue">
      <div className="pt-continue-main">
        <span className="pt-k">Continue learning</span>
        <h2>{target.title}</h2>
        <p className="pt-continue-meta">
          <strong>{course.title}</strong>
          <span>{target.place}</span>
          {target.minutes ? <span>{target.minutes} min</span> : null}
        </p>
        <div className="pt-continue-bar">
          <ProgressBar value={progress.percent} label={`${course.title} progress`} />
          <span>
            {progress.completed} of {plural(progress.total, 'step')} complete
          </span>
        </div>
        <div className="pt-continue-actions">
          <Link className="btn btn--solid" to={target.to}>
            {button}
            <span className="arw">&rarr;</span>
          </Link>
          <Link className="btn btn--ghost" to={`/courses/${course.slug}`}>
            View course outline
          </Link>
        </div>
      </div>
      <div className="pt-continue-ring">
        <ProgressRing value={progress.percent} size={132} stroke={9} label={`${progress.percent}% of ${course.title} complete`}>
          <span className="pt-ring-big">{progress.percent}%</span>
          <span className="pt-ring-small">complete</span>
        </ProgressRing>
      </div>
    </Reveal>
  )
}

/* ------------------------------------------------------------------ *
 * 3. Numbers
 * ------------------------------------------------------------------ */

function StatTiles({ stats }) {
  const s = stats.data
  const time = splitMinutes(s?.minutes_learned)
  const tiles = [
    {
      icon: BookOpen,
      label: 'Lessons completed',
      value: s && <CountUp to={s.lessons_completed} />,
      note: s && (s.lessons_completed ? `${s.lessons_this_week} this week` : 'your first is a click away'),
    },
    {
      icon: Clock,
      label: 'Time spent learning',
      value:
        s &&
        (time.hours > 0 ? (
          <>
            <CountUp to={time.hours} />
            <small>h</small> <CountUp to={time.minutes} />
            <small>m</small>
          </>
        ) : (
          <>
            <CountUp to={time.minutes} />
            <small>min</small>
          </>
        )),
      note: s && 'from completed lessons',
    },
    {
      icon: CircleCheck,
      label: 'Knowledge checks passed',
      value: s && <CountUp to={s.checks_passed} />,
      note: s && (s.checks_passed ? 'well done' : 'most lessons end with one'),
    },
    {
      icon: Award,
      label: 'Certificates earned',
      value: s && <CountUp to={s.certificates} />,
      note: s && (s.certificates ? 'each with a public check link' : 'one for each course'),
    },
  ]

  return (
    <div className="pt-stats">
      {tiles.map((tile, i) => (
        <Reveal key={tile.label} delay={i * 70} className="pt-stat">
          <span className="pt-stat-ic" aria-hidden="true">
            <tile.icon size={17} />
          </span>
          <p className="pt-stat-v">{s ? tile.value : stats.status === 'loading' ? <span className="pt-skel" /> : '–'}</p>
          <p className="pt-stat-l">{tile.label}</p>
          {tile.note ? <p className="pt-stat-n">{tile.note}</p> : null}
        </Reveal>
      ))}
      {stats.status === 'error' && !s ? (
        <p className="pt-stats-error" role="alert">
          Your numbers could not be loaded.{' '}
          <button type="button" onClick={stats.reload}>
            Try again
          </button>
        </p>
      ) : null}
    </div>
  )
}

/* ------------------------------------------------------------------ *
 * 4. My courses and the learning path
 * ------------------------------------------------------------------ */

function CourseRow({ state, index }) {
  const { course, progress, started, target, hours, status } = state
  const action = !started ? 'Start course' : target.kind === 'certificate' ? 'Certificate' : 'Continue'
  const to = started
    ? target.to
    : state.lessons[0]
      ? `/courses/${course.slug}/lessons/${state.lessons[0].id}`
      : `/courses/${course.slug}`
  return (
    <Reveal delay={index * 80} className="fill">
      <Link className="xcard pt-course" to={to}>
        <ProgressRing value={progress.percent} size={56} stroke={5} />
        <div className="pt-course-body">
          <span className="pt-course-tags">
            <span>{course.audience === 'students' ? 'University students' : 'Professionals'}</span>
            <span className={`pt-tag is-${status.split(' ')[0].toLowerCase()}`}>{status}</span>
          </span>
          <h3>{course.title}</h3>
          <p>
            {plural(course.modules.length, 'module')} · {plural(state.lessons.length, 'lesson')}
            {hours ? ` · ${hours} h` : ''}
          </p>
        </div>
        <span className="pt-course-go">
          <span>{action}</span>
          <span className="orb" aria-hidden="true">
            <ArrowRight size={16} />
          </span>
        </span>
      </Link>
    </Reveal>
  )
}

function PlanStrip() {
  const { subscription, unlockedSlugs } = useProgress()
  if (!subscription) {
    return (
      <div className="pt-plan">
        <p>
          <strong>Free plan</strong> · the first lesson of every course is open.
        </p>
        <Link to="/packages" className="pt-plan-link">
          See packages &rarr;
        </Link>
      </div>
    )
  }
  const limit = subscription.courseLimit
  return (
    <div className="pt-plan">
      <p>
        <strong>{subscription.planName}</strong>
        {subscription.endsAt ? ` · active until ${longDate(subscription.endsAt)}` : ' · no end date'}
        {limit == null ? ' · every course' : ` · ${unlockedSlugs.length} of ${plural(limit, 'course')} unlocked`}
      </p>
    </div>
  )
}

function LearningPath({ current }) {
  if (!current) {
    return (
      <div className="pt-path is-empty">
        <ol aria-hidden="true">
          {['Modules', 'Final assessment', 'Certificate'].map((t) => (
            <li key={t} className="is-next">
              <span className="pt-node" />
              <span className="pt-step">
                <strong>{t}</strong>
              </span>
            </li>
          ))}
        </ol>
        <p>Start a course and your path appears here, step by step.</p>
      </div>
    )
  }
  const { course, done, target, hasFinal, finalPassed, allLessonsDone, certificate, progress } = current
  const steps = course.modules.map((module) => {
    const total = module.lessons.length
    const count = module.lessons.filter(done).length
    const here = target.kind === 'lesson' && module.lessons.some((l) => l.id === target.lesson.id)
    return {
      key: module.id,
      title: module.title,
      detail: `${count} of ${plural(total, 'lesson')}`,
      state: count === total && total > 0 ? 'done' : here ? 'here' : 'next',
    }
  })
  if (hasFinal) {
    steps.push({
      key: 'final',
      title: 'Final assessment',
      detail: finalPassed ? 'Passed' : `Pass mark ${course.finalAssessment.passingScore}%`,
      state: finalPassed ? 'done' : allLessonsDone ? 'here' : 'next',
    })
  }
  if (course.hasCertificate) {
    steps.push({
      key: 'certificate',
      title: 'Certificate',
      detail: certificate ? `Issued ${longDate(certificate.issuedAt)}` : 'Yours when every step is done',
      state: certificate ? 'done' : progress.isComplete ? 'here' : 'next',
    })
  }

  return (
    <div className="pt-path">
      <p className="pt-path-course">{course.title}</p>
      <ol>
        {steps.map((step, i) => (
          <Reveal as="li" key={step.key} delay={i * 60} className={`is-${step.state}`}>
            <span className="pt-node" aria-hidden="true">
              {step.state === 'done' ? <Check size={13} strokeWidth={3} /> : null}
            </span>
            <span className="pt-step">
              <strong>{step.title}</strong>
              <span>
                {step.detail}
                {step.state === 'here' ? <em> · you are here</em> : null}
                {step.state === 'done' ? <span className="sr-only"> (done)</span> : null}
              </span>
            </span>
          </Reveal>
        ))}
      </ol>
    </div>
  )
}

/* ------------------------------------------------------------------ *
 * 5. Achievements   6. Certificates   Your details
 * ------------------------------------------------------------------ */

function Achievements({ stats }) {
  const list = stats.data?.achievements || Object.keys(ACHIEVEMENTS).map((key) => ({ key, earned: false }))
  const earned = list.filter((a) => a.earned).length
  return (
    <section className="pt-section">
      <div className="pt-section-head">
        <h2>Achievements</h2>
        <span className="pt-count">{stats.data ? `${earned} of ${list.length} earned` : ''}</span>
      </div>
      <div className="pt-badges">
        {list.map((a, i) => {
          const info = ACHIEVEMENTS[a.key] || { title: a.key, hint: '' }
          const Icon = ACHIEVEMENT_ICONS[a.key] || Award
          return (
            <Reveal key={a.key} delay={i * 50} className={a.earned ? 'pt-badge is-earned' : 'pt-badge'}>
              <span className="pt-badge-ic" aria-hidden="true">
                {a.earned ? <Icon size={20} /> : <Lock size={16} />}
              </span>
              <strong>{info.title}</strong>
              <span>{a.earned ? 'Earned' : info.hint}</span>
            </Reveal>
          )
        })}
      </div>
    </section>
  )
}

function Certificates({ certificates }) {
  return (
    <section className="pt-section">
      <div className="pt-section-head">
        <h2>Certificates</h2>
        <span className="pt-count">{certificates.length ? plural(certificates.length, 'certificate') : ''}</span>
      </div>
      {certificates.length ? (
        <div className="certs pt-certs">
          {certificates.map((certificate, i) => (
            <Reveal key={certificate.serial} delay={i * 70} className="fill">
              <Link className="xcard cert-card" to={`/certificate/${certificate.courseSlug}`}>
                <span className="k">{certificate.serial}</span>
                <h3>{certificate.courseTitle}</h3>
                <p>
                  Issued {longDate(certificate.issuedAt)}
                  {certificate.revokedAt ? ' · withdrawn' : ''}
                </p>
                <div className="foot">
                  <span className="pt-inline-ic">
                    <Award size={15} aria-hidden="true" />
                    View certificate
                  </span>
                  <span className="orb" aria-hidden="true">
                    <ArrowRight size={16} />
                  </span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      ) : (
        <div className="pt-empty">
          <span className="pt-empty-ic" aria-hidden="true">
            <Award size={22} />
          </span>
          <div>
            <strong>No certificates yet</strong>
            <p>Finish every lesson of a course and pass its final assessment to earn one.</p>
          </div>
        </div>
      )}
    </section>
  )
}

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
    <section className="pt-section">
      <div className="pt-section-head">
        <h2>Your details</h2>
      </div>
      <div className="panel pt-details">
        <div>
          <h3>The name on your certificates</h3>
          <p>Write it exactly as you would like it printed. Certificates already issued keep their name.</p>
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
            {message?.ok ? (
              <span className="ok" role="status">
                {message.text}
              </span>
            ) : null}
          </form>
        </div>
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
    </section>
  )
}

/* ------------------------------------------------------------------ *
 * Page
 * ------------------------------------------------------------------ */

function Dashboard() {
  const { user, profile } = useAuth()
  const { status, reload, certificates } = useProgress()
  const states = useCourseStates()
  const stats = useLearningStats(user?.id)

  if (status === 'loading') return <AuthLoading label="Loading your learning…" />
  if (status === 'error') return <LoadProblem title="We could not load your progress." onRetry={reload} />

  const firstName = (profile?.full_name || '').trim().split(/\s+/)[0]
  const started = states.filter((s) => s.started)
  // the course to continue: started and unfinished, furthest along; else one waiting for its certificate
  const current =
    [...started].filter((s) => !s.progress.isComplete).sort((a, b) => b.progress.percent - a.progress.percent)[0] ||
    started.find((s) => s.progress.isComplete && s.course.hasCertificate && !s.certificate) ||
    null
  const finishedAll = !current && started.length > 0
  const ordered = [
    ...[...started].sort(
      (a, b) => Number(a.progress.isComplete) - Number(b.progress.isComplete) || b.progress.percent - a.progress.percent
    ),
    ...states.filter((s) => !s.started),
  ]

  let line
  if (current && current.remaining > 0) {
    line = current.course.hasCertificate
      ? `${plural(current.remaining, 'step')} to your next certificate, in ${current.course.title}.`
      : `${plural(current.remaining, 'step')} to finish ${current.course.title}.`
  } else if (current) {
    line = `Every step of ${current.course.title} is done. Your certificate is waiting.`
  } else if (finishedAll) {
    line = 'You have finished everything you started. What will you learn next?'
  } else {
    line = 'Your first lesson is a few minutes away. Pick a course to begin.'
  }

  return (
    <div className="portal">
      <section className="pt-hero">
        <div className="wrap pt-hero-grid">
          <div className="pt-hero-text">
            <span className="eyebrow">My learning</span>
            <h1>
              Welcome back{firstName ? ', ' : ''}
              {firstName ? <em>{firstName}</em> : null}.
            </h1>
            <p>{line}</p>
          </div>
          <div className="pt-hero-cards">
            <StreakCard stats={stats} />
            <GoalCard stats={stats} userId={user?.id} />
          </div>
        </div>
      </section>

      <div className="pt-body">
        <div className="wrap">
          <ContinueCard current={current} finishedAll={finishedAll} />

          <StatTiles stats={stats} />

          <div className="pt-columns">
            <section className="pt-section">
              <div className="pt-section-head">
                <h2>My courses</h2>
                <Link to="/courses" className="pt-head-link">
                  All courses &rarr;
                </Link>
              </div>
              {ordered.length ? (
                <div className="pt-courses">
                  {ordered.map((state, i) => (
                    <CourseRow key={state.course.slug} state={state} index={i} />
                  ))}
                </div>
              ) : (
                <div className="pt-empty">
                  <p>No courses are open yet. Check back soon.</p>
                </div>
              )}
              <PlanStrip />
            </section>

            <section className="pt-section">
              <div className="pt-section-head">
                <h2>Your learning path</h2>
              </div>
              <LearningPath current={current || started[0] || null} />
            </section>
          </div>

          <Achievements stats={stats} />
          <Certificates certificates={certificates} />
          <NameForm />
        </div>
      </div>
    </div>
  )
}

export default Dashboard
