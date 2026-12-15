/**
 * STUDENT PORTAL  —  /dashboard  ("My learning")
 * Design: docs/platform-upgrade.md, parts 1 and 9.
 *
 * Order (part 9):
 * 1 Navy banner: hello and one line
 * 2 Today: today's goal, what is next and ONE Continue button that reopens
 *   the exact step left (enrollments.last_step), the only solid button
 * 3 This week: study plan (part 11: the current course's plan and where it
 *   stands), streak with the week's days and streak freezes, weekly goal in
 *   steps; the group milestone (part 12: each group's milestone this week and
 *   the days left, or one quiet line to /groups)
 * 4 My courses + learning path (and the plan strip)   5 A suggested next course
 * 6 Achievements and certificates: four numbers, badges, certificates
 *   (then a quiet link to Your details on /account)
 * A brand-new student sees the Getting started card FIRST (three steps, the
 * one solid button) in place of Continue learning; every other section
 * still follows, with its empty state. Name, track and language are on the
 * Account page (/account).
 *
 * Course progress comes from useProgress() (the student's own rows);
 * numbers, streak, freezes, week and achievements from my_learning_stats()
 * and the study plans from my_study_plans(), both worked out in the
 * database. Part 11: Today's goal comes from the plan (a rest day says so),
 * each started course shows "On track", "Ahead" or "N steps behind", and
 * meeting today's goal shows a short celebration once a day.
 * Nothing here is sample data: every part has an empty state.
 */

import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Award,
  BookOpen,
  CalendarDays,
  Check,
  CircleCheck,
  Clock,
  Flag,
  Flame,
  GraduationCap,
  Layers,
  Lock,
  Snowflake,
  Users,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useCatalog } from '../context/CatalogContext'
import { useProgress } from '../context/ProgressContext'
import { getLessons, questionCount } from '../lib/courseHelpers'
import { ACHIEVEMENTS, hasActivity, saveWeeklyGoal, splitMinutes, useLearningStats } from '../lib/portal'
import { lessonUrl, resumeStepFor } from '../lib/lessonTools'
import { daysList, goalCelebrated, kuwaitToday, markGoalCelebrated, statusWords, useStudyPlans, weekday } from '../lib/studyPlan'
import { EnsurePlans, PlanStatus } from '../components/plan/PlanParts'
import PlanSetup from '../components/plan/PlanSetup'
import { MilestoneNow } from '../components/groups/GroupParts'
import { groupName, useMyGroups } from '../lib/groups'
import Celebration from '../components/learn/Celebration'
import NextCourse from '../components/academy/NextCourse'
import CountUp from '../components/academy/CountUp'
import Reveal from '../components/academy/Reveal'
import { ProgressBar, ProgressRing } from '../components/academy/Progress'
import { AuthLoading } from '../components/auth/AuthParts'
import { LoadProblem } from '../components/CatalogGate'
import { useT } from '../i18n/index.jsx'

// The week runs Sunday to Saturday: portal.day.0 … portal.day.6 (names and letters)
const ACHIEVEMENT_ICONS = {
  first_lesson: BookOpen,
  first_check: CircleCheck,
  streak_3: Flame,
  streak_5: Flame,
  streak_7: Flame,
  streak_14: Flame,
  streak_30: Flame,
  module_complete: Layers,
  course_complete: GraduationCap,
  first_certificate: Award,
}

/* ------------------------------------------------------------------ *
 * Where each course stands
 * ------------------------------------------------------------------ */

function useCourseStates() {
  const { courses } = useCatalog()
  const { isEnrolled, isLessonComplete, getCourseProgress, getAssessment, getCertificate } = useProgress()
  const { t } = useT()

  return courses.map((course) => {
    const lessons = getLessons(course)
    const done = (lesson) => isLessonComplete(course.slug, lesson.id)
    const progress = getCourseProgress(course)
    const hasFinal = Boolean(course.finalAssessment && questionCount(course.finalAssessment) > 0)
    // listed on the path even before its questions are written ("Coming soon")
    const finalListed = Boolean(course.finalAssessment)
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
      // the exact step left in that lesson (part 9), only for the lesson left
      const step = last && lesson.id === last.id ? resumeStepFor(lesson, progress.resumeStep) : null
      target = {
        kind: 'lesson',
        step,
        to: lessonUrl(course, lesson, step),
        title: lesson.title,
        place: t('portal.place', { m: moduleIndex + 1, l: lessons.findIndex((l) => l.id === lesson.id) + 1 }),
        minutes: lesson.durationMinutes,
        lesson,
      }
    } else if (hasFinal && !finalPassed) {
      target = {
        kind: 'assessment',
        to: `/courses/${course.slug}/assessment`,
        title: course.finalAssessment.title || t('portal.final'),
        place: t('portal.final'),
        minutes: null,
      }
    } else {
      target = {
        kind: 'certificate',
        to: `/certificate/${course.slug}`,
        title: certificate ? t('portal.target.yourCert') : t('portal.target.claimCert'),
        place: t('portal.certificate'),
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
      finalListed,
      finalPassed,
      allLessonsDone,
      certificate,
      started,
      target,
      hours,
      remaining: Math.max(0, progress.total - progress.completed),
      // the class name keeps the English first word: is-certified, is-completed, is-in, is-not
      status: certificate ? 'certified' : progress.isComplete ? 'completed' : started ? 'in' : 'not',
    }
  })
}

/* ------------------------------------------------------------------ *
 * 1. Banner: streak and weekly goal
 * ------------------------------------------------------------------ */

function StreakCard({ stats }) {
  const days = stats.data?.streak_days ?? 0
  const week = stats.data?.week || Array.from({ length: 7 }, () => ({}))
  const { t } = useT()
  return (
    <div className="pt-glass">
      <span className="pt-glass-k">
        <Flame size={14} aria-hidden="true" /> {t('portal.streak.k')}
      </span>
      <p className="pt-glass-v">
        {stats.data ? <CountUp to={days} /> : '–'} <span className="unit">{t('portal.streak.unit', { count: days })}</span>
      </p>
      <ol className="pt-days" aria-label={t('portal.streak.week')}>
        {week.map((day, i) => {
          const state = day.active ? 'is-active' : day.frozen ? 'is-frozen' : day.future ? 'is-future' : 'is-missed'
          const label = t(day.today ? 'portal.day.labelToday' : 'portal.day.label', {
            day: t(`portal.day.${i}`),
            state: t(
              day.active
                ? 'portal.day.active'
                : day.frozen
                  ? 'plan.freeze.day'
                  : day.future
                  ? 'portal.day.future'
                  : day.today
                    ? 'portal.day.notYet'
                    : 'portal.day.none'
            ),
          })
          return (
            <li key={i} className={`${state}${day.today ? ' is-today' : ''}`} title={stats.data ? label : undefined}>
              <span className="dot" aria-hidden="true" />
              <span className="letter" aria-hidden="true">
                {t(`portal.day.${i}.letter`)}
              </span>
              {stats.data ? <span className="sr-only">{label}</span> : null}
            </li>
          )
        })}
      </ol>
      {/* streak freezes (part 11): earned and used by the database only */}
      {stats.data && 'freezes' in stats.data ? (
        <p className="sp-freeze" title={t('plan.freeze.hint')}>
          <Snowflake size={14} aria-hidden="true" />
          <span>{stats.data.freezes ? t('plan.freeze.saved', { count: stats.data.freezes }) : t('plan.freeze.none')}</span>
          <span className="sr-only"> {t('plan.freeze.hint')}</span>
        </p>
      ) : null}
    </div>
  )
}

function GoalCard({ stats, userId }) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(5)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const goal = stats.data?.weekly_goal ?? 5
  const doneThisWeek = stats.data?.steps_this_week ?? stats.data?.lessons_this_week ?? 0
  const { t } = useT()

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
      setError(t('portal.goal.error'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="pt-glass">
      <span className="pt-glass-k">{t('portal.goal.k')}</span>
      {editing ? (
        <form className="pt-goal-form" onSubmit={save}>
          <label>
            <span>{t('portal.goal.perWeek')}</span>
            <select value={draft} onChange={(e) => setDraft(Number(e.target.value))} autoFocus>
              {Array.from({ length: 14 }, (_, i) => i + 1).map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </label>
          <div className="pt-goal-actions">
            <button type="submit" className="pt-glass-btn" disabled={busy}>
              {busy ? t('portal.saving') : t('common.save')}
            </button>
            <button type="button" className="pt-glass-link" onClick={() => setEditing(false)}>
              {t('common.cancel')}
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
            tone="light"
            label={t('portal.goal.ring', { done: doneThisWeek, count: goal })}
          >
            {stats.data ? `${doneThisWeek}/${goal}` : '–'}
          </ProgressRing>
          <div>
            <p className="pt-goal-text">
              {stats.data
                ? doneThisWeek >= goal
                  ? t('portal.goal.reached')
                  : t('portal.goal.toGo', { count: goal - doneThisWeek })
                : t('portal.goal.thisWeek')}
            </p>
            <button type="button" className="pt-glass-link" onClick={open} disabled={!stats.data}>
              {t('portal.goal.change')}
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

/**
 * Today's goal (part 11): from the course's study plan, steps per session on
 * a study day, a kind word on a rest day. Without a plan: one step a day
 * (part 9), and a quiet way to make a plan.
 */
function TodayGoal({ stats, target, plan, course, plansReady }) {
  const { t } = useT()
  const [setting, setSetting] = useState(false)
  if (plan) {
    const words = statusWords(plan, t)
    let text
    let met = false
    if (plan.status === 'finished') {
      text = t('plan.today.finished')
      met = true
    } else if (plan.is_study_day) {
      met = plan.today_met
      text = met
        ? t('plan.today.met')
        : `${t('plan.today.goal', { count: plan.today_goal })} ${t('plan.today.progress', { done: plan.today_done, goal: plan.today_goal })}`
    } else if (plan.today_done > 0) {
      text = t('plan.today.restDone')
      met = true
    } else {
      text = t('plan.today.rest', { day: plan.next_session ? t(`portal.day.${weekday(plan.next_session)}`) : '' })
    }
    return (
      <>
        <p className={`fl-today-goal${met ? ' is-met' : ''}`}>
          {met ? <Check size={14} strokeWidth={3} aria-hidden="true" /> : <Flame size={14} aria-hidden="true" />}
          <span>{text}</span>
        </p>
        {plan.status !== 'finished' ? (
          <p className="sp-today-status">
            <PlanStatus plan={plan} />
            <span>{words.note}</span>
          </p>
        ) : null}
      </>
    )
  }
  const today = stats.data?.week?.find((day) => day.today)
  const text = today?.active
    ? t('flow.today.met')
    : target?.step
      ? t('flow.today.goalStep', { step: t(`site.home.step.${target.step}`) })
      : t('flow.today.goal')
  return (
    <>
      <p className={`fl-today-goal${today?.active ? ' is-met' : ''}`}>
        {today?.active ? <Check size={14} strokeWidth={3} aria-hidden="true" /> : <Flame size={14} aria-hidden="true" />}
        <span>{text}</span>
      </p>
      {plansReady && course ? (
        <p className="sp-today-status">
          <button type="button" className="link-btn" onClick={() => setSetting(true)}>
            {t('plan.today.make')}
          </button>
        </p>
      ) : null}
      {setting ? <PlanSetup course={course} onDone={() => setSetting(false)} onClose={() => setSetting(false)} /> : null}
    </>
  )
}

function ContinueCard({ current, finishedAll, stats, plan, plansReady }) {
  const { t } = useT()
  const { canUnlock } = useProgress()
  if (!current) {
    return (
      <Reveal className="pt-continue is-empty fl-today">
        <div className="pt-continue-main">
          <span className="pt-k">{t('flow.today.k')}</span>
          <p className="fl-today-sub">{finishedAll ? t('portal.cont.caughtUp') : t('portal.cont.start')}</p>
          <h2>{finishedAll ? t('portal.cont.finishedTitle') : t('portal.cont.pickTitle')}</h2>
          <p className="pt-continue-meta">
            {finishedAll ? t('portal.cont.finishedText') : t('portal.cont.pickText')}
          </p>
          <div className="pt-continue-actions">
            <Link className="btn btn--solid" to="/courses">
              {t('portal.browseCourses')}<span className="arw">&rarr;</span>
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
    lesson: t('portal.cont.lesson'),
    assessment: t('portal.cont.assessment'),
    certificate: current.certificate ? t('portal.viewCert') : t('portal.cont.getCert'),
  }[target.kind]

  return (
    <Reveal className="pt-continue fl-today">
      <div className="pt-continue-main">
        <span className="pt-k">{t('flow.today.k')}</span>
        <TodayGoal stats={stats} target={target} plan={plan} course={course} plansReady={plansReady} />
        <p className="fl-today-sub">{t('portal.cont.k')}</p>
        <h2>{target.title}</h2>
        <p className="pt-continue-meta">
          <strong>{course.title}</strong>
          <span>{target.place}</span>
          {target.step ? <span>{t('flow.today.step', { step: t(`site.home.step.${target.step}`) })}</span> : null}
          {target.minutes ? <span>{t('common.minutes', { count: target.minutes })}</span> : null}
        </p>
        <div className="pt-continue-bar">
          <ProgressBar value={progress.percent} label={t('portal.cont.barLabel', { course: course.title })} />
          <span>
            {t('portal.cont.steps', { done: progress.completed, count: progress.total })}
          </span>
        </div>
        <div className="pt-continue-actions">
          <Link className="btn btn--solid" to={target.to}>
            {button}
            <span className="arw">&rarr;</span>
          </Link>
          <Link className="pt-head-link pt-quiet" to={`/courses/${course.slug}`}>
            {t('portal.cont.outline')}
          </Link>
        </div>
        {/* the free lesson is done and the plan cannot open the rest: the way to Packages (part 10) */}
        {!canUnlock(course.slug).ok ? (
          <p className="hp-plans">
            {t('help.plans.text')}{' '}
            <Link to="/packages">{t('journey.link.plans')}</Link>
          </p>
        ) : null}
      </div>
      <div className="pt-continue-ring">
        <ProgressRing value={progress.percent} size={132} stroke={9} label={t('portal.cont.ringLabel', { pct: progress.percent, course: course.title })}>
          <span className="pt-ring-big">{progress.percent}%</span>
          <span className="pt-ring-small">{t('portal.cont.complete')}</span>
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
  const { t } = useT()
  const tiles = [
    {
      icon: BookOpen,
      label: t('portal.stat.lessons'),
      value: s && <CountUp to={s.lessons_completed} />,
      note: s && (s.lessons_completed ? t('portal.stat.thisWeek', { n: s.lessons_this_week }) : t('portal.stat.lessonsNone')),
    },
    {
      icon: Clock,
      label: t('portal.stat.time'),
      value:
        s &&
        (time.hours > 0 ? (
          <>
            <CountUp to={time.hours} />
            <small>{t('portal.stat.h')}</small> <CountUp to={time.minutes} />
            <small>{t('portal.stat.m')}</small>
          </>
        ) : (
          <>
            <CountUp to={time.minutes} />
            <small>{t('portal.stat.min')}</small>
          </>
        )),
      note: s && t('portal.stat.timeNote'),
    },
    {
      icon: CircleCheck,
      label: t('portal.stat.checks'),
      value: s && <CountUp to={s.checks_passed} />,
      note: s && (s.checks_passed ? t('portal.stat.checksSome') : t('portal.stat.checksNone')),
    },
    {
      icon: Award,
      label: t('portal.stat.certs'),
      value: s && <CountUp to={s.certificates} />,
      note: s && (s.certificates ? t('portal.stat.certsSome') : t('portal.stat.certsNone')),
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
          {t('portal.stat.error')}{' '}
          <button type="button" onClick={stats.reload}>
            {t('common.tryAgain')}
          </button>
        </p>
      ) : null}
    </div>
  )
}

/* ------------------------------------------------------------------ *
 * 4. My courses and the learning path
 * ------------------------------------------------------------------ */

function CourseRow({ state, index, plan }) {
  const { course, progress, started, target, hours, status } = state
  const { t } = useT()
  const action = !started
    ? t('portal.row.start')
    : target.kind === 'certificate'
      ? t('portal.certificate')
      : t('portal.continue')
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
            <span>{course.audience === 'students' ? t('portal.row.students') : t('portal.row.professionals')}</span>
            <span className={`pt-tag is-${status}`}>{t(`portal.status.${status}`)}</span>
            {plan && plan.status !== 'finished' ? <PlanStatus plan={plan} small /> : null}
          </span>
          <h3>{course.title}</h3>
          <p>
            {t('portal.count.modules', { count: course.modules.length })} ·{' '}
            {t('portal.count.lessons', { count: state.lessons.length })}
            {hours ? ` · ${t('portal.count.hours', { n: hours })}` : ''}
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
  const { t, tr, date } = useT()
  if (!subscription) {
    return (
      <div className="pt-plan">
        <p>{tr('portal.plan.free', { plan: <strong>{t('portal.plan.freeName')}</strong> })}</p>
        <Link to="/packages" className="pt-plan-link">
          {t('portal.seePackages')} <span className="arw" aria-hidden="true">&rarr;</span>
        </Link>
      </div>
    )
  }
  const limit = subscription.courseLimit
  return (
    <div className="pt-plan">
      <p>
        <strong>{subscription.planName}</strong>
        {' · '}
        {subscription.endsAt ? t('portal.plan.until', { date: date(subscription.endsAt, 'long') }) : t('portal.plan.noEnd')}
        {' · '}
        {limit == null ? t('portal.plan.every') : t('portal.plan.unlocked', { used: unlockedSlugs.length, count: limit })}
      </p>
    </div>
  )
}

function LearningPath({ current }) {
  const { t, date } = useT()
  if (!current) {
    return (
      <div className="pt-path is-empty">
        <ol aria-hidden="true">
          {['portal.path.modules', 'portal.final', 'portal.certificate'].map((key) => (
            <li key={key} className="is-next">
              <span className="pt-node" />
              <span className="pt-step">
                <strong>{t(key)}</strong>
              </span>
            </li>
          ))}
        </ol>
        <p>{t('portal.path.empty')}</p>
      </div>
    )
  }
  const { course, done, target, hasFinal, finalListed, finalPassed, allLessonsDone, certificate, progress } = current
  const steps = course.modules.map((module) => {
    const total = module.lessons.length
    const count = module.lessons.filter(done).length
    const here = target.kind === 'lesson' && module.lessons.some((l) => l.id === target.lesson.id)
    return {
      key: module.id,
      title: module.title,
      detail: t('portal.path.lessons', { done: count, count: total }),
      state: count === total && total > 0 ? 'done' : here ? 'here' : 'next',
    }
  })
  if (finalListed) {
    steps.push({
      key: 'final',
      title: t('portal.final'),
      detail: finalPassed
        ? t('portal.path.passed')
        : hasFinal
          ? t('portal.path.passMark', { pct: course.finalAssessment.passingScore })
          : t('portal.path.soon'),
      state: finalPassed ? 'done' : hasFinal && allLessonsDone ? 'here' : 'next',
    })
  }
  if (course.hasCertificate) {
    steps.push({
      key: 'certificate',
      title: t('portal.certificate'),
      detail: certificate ? t('portal.issued', { date: date(certificate.issuedAt, 'long') }) : t('portal.path.certWhen'),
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
                {step.state === 'here' ? <em> · {t('portal.path.here')}</em> : null}
                {step.state === 'done' ? <span className="sr-only"> ({t('portal.path.done')})</span> : null}
              </span>
            </span>
          </Reveal>
        ))}
      </ol>
    </div>
  )
}

/* ------------------------------------------------------------------ *
 * 5. Achievements   6. Certificates
 * ------------------------------------------------------------------ */

function Achievements({ stats }) {
  const list = stats.data?.achievements || Object.keys(ACHIEVEMENTS).map((key) => ({ key, earned: false }))
  const earned = list.filter((a) => a.earned).length
  const { t } = useT()
  return (
    <section className="pt-section">
      <div className="pt-section-head">
        <h2>{t('portal.ach.h2')}</h2>
        <span className="pt-count">{stats.data ? t('portal.ach.count', { earned, total: list.length }) : ''}</span>
      </div>
      <div className="pt-badges">
        {list.map((a, i) => {
          const known = ACHIEVEMENTS[a.key]
          const info = known ? { title: t(known.titleKey), hint: t(known.hintKey) } : { title: a.key, hint: '' }
          const Icon = ACHIEVEMENT_ICONS[a.key] || Award
          return (
            <Reveal key={a.key} delay={i * 50} className={a.earned ? 'pt-badge is-earned' : 'pt-badge'}>
              <span className="pt-badge-ic" aria-hidden="true">
                {a.earned ? <Icon size={20} /> : <Lock size={16} />}
              </span>
              <strong>{info.title}</strong>
              <span>{a.earned ? t('portal.ach.earned') : info.hint}</span>
            </Reveal>
          )
        })}
      </div>
    </section>
  )
}

function Certificates({ certificates }) {
  const { t, isAr, date } = useT()
  const { getCourse } = useCatalog()
  return (
    <section className="pt-section">
      <div className="pt-section-head">
        <h2>{t('portal.certs.h2')}</h2>
        <span className="pt-count">{certificates.length ? t('portal.certs.count', { count: certificates.length }) : ''}</span>
      </div>
      {certificates.length ? (
        <div className="certs pt-certs">
          {certificates.map((certificate, i) => (
            <Reveal key={certificate.serial} delay={i * 70} className="fill">
              <Link className="xcard cert-card" to={`/certificate/${certificate.courseSlug}`}>
                <span className="k ltr">{certificate.serial}</span>
                <h3>{(isAr && getCourse(certificate.courseSlug)?.title) || certificate.courseTitle}</h3>
                <p>
                  {t('portal.issued', { date: date(certificate.issuedAt, 'long') })}
                  {certificate.revokedAt ? ` · ${t('portal.certs.withdrawn')}` : ''}
                </p>
                <div className="foot">
                  <span className="pt-inline-ic">
                    <Award size={15} aria-hidden="true" />
                    {t('portal.viewCert')}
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
            <strong>{t('portal.certs.none')}</strong>
            <p>{t('portal.certs.noneText')}</p>
          </div>
        </div>
      )}
    </section>
  )
}

/* ------------------------------------------------------------------ *
 * Getting started: a brand-new student's first screen
 * ------------------------------------------------------------------ */

function GettingStarted({ current, stats, plan, plansReady }) {
  const { t } = useT()
  // step 1 until a course is chosen; then step 2, the first lesson
  const here = current ? 2 : 1
  const steps = [
    { n: 1, title: t('portal.start.s1'), text: current ? current.course.title : t('portal.start.s1Text') },
    { n: 2, title: t('portal.start.s2'), text: t('portal.start.s2Text') },
    { n: 3, title: t('portal.start.s3'), text: t('portal.start.s3Text') },
  ]
  const action = current
    ? { to: current.target.to, label: t('portal.start.lesson') }
    : { to: '/courses', label: t('portal.start.choose') }

  return (
    <Reveal className="pt-start fl-today">
      <div className="pt-start-head">
        <span className="pt-k">{t('flow.today.k')}</span>
        <TodayGoal stats={stats} target={current?.target} plan={plan} course={current?.course} plansReady={plansReady} />
        <p className="fl-today-sub">{t('portal.start.k')}</p>
        <h2>{t('portal.start.h2')}</h2>
      </div>
      <ol className="pt-start-steps">
        {steps.map((step) => {
          const state = step.n < here ? 'done' : step.n === here ? 'here' : 'next'
          return (
            <li key={step.n} className={`is-${state}`} aria-current={state === 'here' ? 'step' : undefined}>
              <span className="pt-start-n" aria-hidden="true">
                {state === 'done' ? <Check size={14} strokeWidth={3} /> : step.n}
              </span>
              <span className="pt-start-text">
                <strong>{step.title}</strong>
                <span>{step.text}</span>
                {state === 'done' ? <span className="sr-only"> ({t('portal.path.done')})</span> : null}
              </span>
            </li>
          )
        })}
      </ol>
      <div className="pt-start-actions">
        <Link className="btn btn--solid" to={action.to}>
          {action.label}
          <span className="arw">&rarr;</span>
        </Link>
      </div>
    </Reveal>
  )
}

/* ------------------------------------------------------------------ *
 * This week (part 9): study plan, streak, weekly goal, group milestone
 * ------------------------------------------------------------------ */

/**
 * Study plan (part 11): the current course's plan, where it stands, its days
 * and finish date. Before a plan exists: the welcome quiz answer (days a week).
 */
function StudyPlanCard({ stats, plan, course }) {
  const { profile } = useAuth()
  const { t, date } = useT()
  const days = profile?.study_days || null
  const active = (stats.data?.week || []).filter((day) => day.active).length
  if (plan && course) {
    const words = statusWords(plan, t)
    return (
      <div className="pt-glass fl-plan">
        <span className="pt-glass-k">
          <CalendarDays size={14} aria-hidden="true" /> {t('flow.week.plan')}
        </span>
        <p className="sp-card-status">
          <PlanStatus plan={plan} />
        </p>
        <p className="pt-goal-text fl-plan-text">
          {t('plan.summary', { days: daysList(plan.study_days, t), count: plan.steps_per_session })}
          {plan.status !== 'finished' && plan.finish_on ? <> · {t('plan.finish', { date: date(plan.finish_on, 'long') })}</> : null}
        </p>
        <p className="sp-card-note">{words.note}</p>
        <Link className="pt-glass-link" to={`/courses/${course.slug}#course-map`}>
          {t('flow.week.change')}
        </Link>
      </div>
    )
  }
  return (
    <div className="pt-glass fl-plan">
      <span className="pt-glass-k">
        <CalendarDays size={14} aria-hidden="true" /> {t('flow.week.plan')}
      </span>
      {days ? (
        <>
          <p className="pt-glass-v">
            {stats.data ? active : '–'}
            <span className="unit">{t('flow.week.ofDays', { count: days })}</span>
          </p>
          <p className="pt-goal-text fl-plan-text">{t('flow.week.planText', { count: days })}</p>
        </>
      ) : (
        <p className="pt-goal-text fl-plan-text">{t('flow.week.noPlan')}</p>
      )}
      <Link className="pt-glass-link" to="/account#study">
        {days ? t('flow.week.change') : t('flow.week.set')}
      </Link>
    </div>
  )
}

/**
 * The group's milestone for this week (part 12): each group the student is
 * in, with this week's milestone and the days left, linking to its group
 * page. Not in a group: one quiet line to /groups (open groups, invite
 * code). Nothing at all before update 013 is run.
 */
function GroupMilestone({ userId }) {
  const groups = useMyGroups(userId)
  const { getCourseById } = useCatalog()
  const { t, lang } = useT()
  if (groups.status !== 'ready') return null
  const list = groups.groups.map((g) => ({ g, course: getCourseById(g.course_id) })).filter((x) => x.course)
  if (list.length === 0) {
    return (
      <p className="gr-slot-none">
        <Users size={15} aria-hidden="true" />
        <span>{t('groups.slot.none')}</span>
        <Link to="/groups" className="pt-head-link">
          {t('groups.slot.noneLink')} <span className="arw" aria-hidden="true">&rarr;</span>
        </Link>
      </p>
    )
  }
  return (
    <ul className="gr-slot" aria-label={t('groups.slot.label')}>
      {list.map(({ g, course }) => (
        <li key={g.id}>
          <Link to={`/courses/${course.slug}/group`} className="gr-strip">
            <Flag size={17} aria-hidden="true" className="gr-strip-ic" />
            <span className="gr-strip-main">
              <span className="gr-strip-k">
                {t('groups.slot.k')} · {groupName(g, lang)} · {course.title}
              </span>
              <MilestoneNow group={g} compact />
            </span>
            <span className="gr-strip-go">
              {t('groups.strip.open')} <span className="arw" aria-hidden="true">&rarr;</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}

function ThisWeek({ stats, userId, plan, course }) {
  const { t } = useT()
  return (
    <section className="pt-section fl-week" aria-labelledby="fl-week-h">
      <div className="pt-section-head">
        <h2 id="fl-week-h">{t('flow.week.h2')}</h2>
      </div>
      <div className="fl-week-grid">
        <StudyPlanCard stats={stats} plan={plan} course={course} />
        <StreakCard stats={stats} />
        <GoalCard stats={stats} userId={userId} />
      </div>
      <GroupMilestone userId={userId} />
    </section>
  )
}

/* ------------------------------------------------------------------ *
 * Page
 * ------------------------------------------------------------------ */

/* Where "Your details" used to be: a quiet link to the Account page. */
function AccountLink() {
  const { t, tr } = useT()
  return (
    <div className="pt-account">
      <p>{tr('portal.dash.accountText', { details: <strong>{t('portal.name.h2')}</strong> })}</p>
      <Link to="/account" className="pt-head-link">
        {t('portal.dash.accountLink')} <span className="arw" aria-hidden="true">&rarr;</span>
      </Link>
    </div>
  )
}

function Dashboard() {
  const { user, profile } = useAuth()
  const { status, reload, certificates } = useProgress()
  const states = useCourseStates()
  const stats = useLearningStats(user?.id)
  const plans = useStudyPlans(user?.id)
  const [goalClosed, setGoalClosed] = useState(false)
  const { t, tr } = useT()

  if (status === 'loading') return <AuthLoading label={t('portal.dash.loading')} />
  if (status === 'error') return <LoadProblem title={t('portal.dash.error')} onRetry={reload} />

  const firstName = (profile?.full_name || '').trim().split(/\s+/)[0]
  const started = states.filter((s) => s.started)
  // the course to continue: started and unfinished, furthest along; else one waiting for its certificate
  // the course worked on most recently (part 9: Continue reopens where they left), then the furthest along
  const when = (s) => new Date(s.progress.lastActiveAt || 0).getTime()
  const current =
    [...started]
      .filter((s) => !s.progress.isComplete)
      .sort((a, b) => when(b) - when(a) || b.progress.percent - a.progress.percent)[0] ||
    started.find((s) => s.progress.isComplete && s.course.hasCertificate && !s.certificate) ||
    null
  const finishedAll = !current && started.length > 0
  const plansReady = plans.status === 'ready'
  const plan = current ? plans.get(current.course.id) : null
  // today's goal met: a short celebration, once a day (closing it counts)
  const showGoal = Boolean(user && plan?.today_met && !goalClosed && !goalCelebrated(user.id, kuwaitToday()))
  const closeGoal = () => {
    markGoalCelebrated(user.id)
    setGoalClosed(true)
  }
  const ordered = [
    ...[...started].sort(
      (a, b) => Number(a.progress.isComplete) - Number(b.progress.isComplete) || b.progress.percent - a.progress.percent
    ),
    ...states.filter((s) => !s.started),
  ]

  // Brand new: no lesson finished anywhere and no certificate yet
  const lessonsDone = states.reduce((n, s) => n + s.progress.completed, 0)
  const isNew = lessonsDone === 0 && certificates.length === 0 && !hasActivity(stats)

  let line
  if (isNew) {
    line = current ? t('portal.line.firstLesson', { course: current.course.title }) : t('portal.line.first')
  } else if (current && current.remaining > 0) {
    line = t(current.course.hasCertificate ? 'portal.line.toCert' : 'portal.line.toFinish', {
      count: current.remaining,
      course: current.course.title,
    })
  } else if (current) {
    line = t('portal.line.waiting', { course: current.course.title })
  } else if (finishedAll) {
    line = t('portal.line.finishedAll')
  } else {
    line = t('portal.line.first')
  }

  const hello = isNew
    ? firstName
      ? tr('portal.dash.helloNew', { name: <em>{firstName}</em> })
      : t('portal.dash.helloNewNoName')
    : firstName
      ? tr('portal.dash.hello', { name: <em>{firstName}</em> })
      : t('portal.dash.helloNoName')

  return (
    <div className="portal">
      <section className={isNew ? 'pt-hero is-new' : 'pt-hero'}>
        <div className="wrap pt-hero-grid">
          <div className="pt-hero-text">
            <span className="eyebrow">{t('portal.myLearning')}</span>
            <h1>{hello}</h1>
            <p>{line}</p>
          </div>
        </div>
      </section>

      <div className="pt-body">
        <div className="wrap">
          {/* Today: a new student gets Getting started, everyone else Continue; the one solid button */}
          {isNew ? (
            <GettingStarted current={current} stats={stats} plan={plan} plansReady={plansReady} />
          ) : (
            <ContinueCard current={current} finishedAll={finishedAll} stats={stats} plan={plan} plansReady={plansReady} />
          )}

          <ThisWeek stats={stats} userId={user?.id} plan={plan} course={current?.course} />

          <div className="pt-columns">
            <section className="pt-section">
              <div className="pt-section-head">
                <h2>{t('portal.dash.courses')}</h2>
                <Link to="/courses" className="pt-head-link">
                  {t('portal.dash.allCourses')} <span className="arw" aria-hidden="true">&rarr;</span>
                </Link>
              </div>
              {ordered.length ? (
                <div className="pt-courses">
                  {ordered.map((state, i) => (
                    <CourseRow key={state.course.slug} state={state} index={i} plan={state.started ? plans.get(state.course.id) : null} />
                  ))}
                </div>
              ) : (
                <div className="pt-empty">
                  <p>{t('portal.dash.noCourses')}</p>
                </div>
              )}
              <PlanStrip />
            </section>

            <section className="pt-section">
              <div className="pt-section-head">
                <h2>{t('portal.dash.path')}</h2>
              </div>
              <LearningPath current={current || started[0] || null} />
            </section>
          </div>

          <NextCourse />

          {/* Achievements and certificates: the numbers, the badges, the certificates */}
          <div className="fl-earned">
            <StatTiles stats={stats} />
            <Achievements stats={stats} />
            <Certificates certificates={certificates} />
          </div>
          <AccountLink />
        </div>
      </div>
      {/* plans from the welcome answers for started courses (part 11) */}
      <EnsurePlans courseIds={started.map((s) => s.course.id)} />
      {showGoal ? <Celebration kind="goal" course={current.course} plan={plan} onClose={closeGoal} /> : null}
    </div>
  )
}

export default Dashboard
