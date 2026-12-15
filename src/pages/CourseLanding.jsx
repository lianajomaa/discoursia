/**
 * COURSE LANDING PAGE  —  /courses/:slug
 * Specification section 12.
 *
 * ONE template for every course, present and future. Everything comes from
 * the catalogue (the database), so adding course 3 needs no change here.
 *
 * ONE main button that follows the situation (mainAction below), in the hero
 * and again at the end of the page for visitors without access:
 *   Start free lesson · Continue · Start course · Unlock this course
 *   · Get your certificate. Every other action is a quiet link.
 */

import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  Award,
  BookOpen,
  ClipboardCheck,
  Layers,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  FileText,
  GraduationCap,
  PenLine,
  PlayCircle,
} from 'lucide-react'
import { getCourseStats, getLessons, getPreviewLesson, questionCount } from '../lib/courseHelpers'
import { isNetworkError } from '../lib/learning'
import { finalParts, lessonParts, lessonUrl as stepUrl, resumeStepFor } from '../lib/lessonTools'
import { useAuth } from '../context/AuthContext'
import { useCatalog } from '../context/CatalogContext'
import { useProgress } from '../context/ProgressContext'
import ResourceLink from '../components/academy/ResourceLink'
import HowItWorks from '../components/academy/HowItWorks'
import Instructor from '../components/academy/Instructor'
import { CourseFaq, CourseIncluded } from '../components/academy/CourseVisitor'
import CourseMap from '../components/academy/CourseMap'
import PlanSetup from '../components/plan/PlanSetup'
import { useStudyPlans } from '../lib/studyPlan'
import { useT } from '../i18n/index.jsx'

/* Small labels for what a lesson contains: every part it has, written yet or not. */
function LessonTags({ lesson }) {
  const { t } = useT()
  const parts = lessonParts(lesson)
  const tags = []
  tags.push({ icon: PlayCircle, label: t('site.course.videoMin', { count: lesson.durationMinutes }) })
  if (parts.check) tags.push({ icon: CheckCircle2, label: t('journey.tag.check') })
  if (parts.exercise) tags.push({ icon: PenLine, label: t('journey.tag.exercise') })
  if (parts.resource) tags.push({ icon: FileText, label: t('site.course.worksheet') })
  if (lesson.isPreview) tags.push({ icon: PlayCircle, label: t('journey.tag.free') })

  return (
    <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1">
      {tags.map(({ icon: Icon, label }) => (
        <span key={label} className="flex items-center gap-1.5 text-[12px] text-navy/60">
          <Icon size={13} aria-hidden="true" />
          {label}
        </span>
      ))}
    </div>
  )
}

/* One expandable module in the curriculum. */
function ModuleRow({ module, index, slug, isLessonComplete, defaultOpen }) {
  const [open, setOpen] = useState(defaultOpen)
  const { t } = useT()
  const done = module.lessons.filter((l) => isLessonComplete(slug, l.id)).length

  return (
    <div className="border-b border-slate-200 last:border-b-0">
      <button
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-4 py-5 text-start"
      >
        <div>
          <span className="text-[11px] tracking-[0.18em] text-navy/50">
            {t('site.course.module', { n: index + 1 })}
          </span>
          <h3 className="mt-1 text-base font-medium text-navy md:text-lg">{module.title}</h3>
        </div>

        <div className="flex flex-shrink-0 items-center gap-4">
          <span className="hidden text-[12px] text-navy/60 sm:inline">
            {done > 0
              ? t('site.course.moduleDone', { done, total: module.lessons.length })
              : t('site.count.lessons', { count: module.lessons.length })}
          </span>
          <ChevronDown
            size={18}
            className={`text-navy transition-transform ${open ? 'rotate-180' : ''}`}
            aria-hidden="true"
          />
        </div>
      </button>

      {open && (
        <ul className="pb-4">
          {module.lessons.map((lesson, i) => {
            const complete = isLessonComplete(slug, lesson.id)
            return (
              <li key={lesson.id}>
                <Link
                  to={`/courses/${slug}/lessons/${lesson.id}`}
                  className={`flex gap-4 rounded-lg px-3 py-3 transition hover:bg-slate-50${lesson.isPreview ? ' vz-free-row' : ''}`}
                >
                  <span
                    className={`mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full border text-[10px] ${
                      complete
                        ? 'border-navy bg-navy text-white'
                        : 'border-slate-300 text-navy/50'
                    }`}
                    aria-hidden="true"
                  >
                    {complete ? <Check size={12} /> : i + 1}
                  </span>

                  <div>
                    <span className="text-sm font-medium text-navy">{lesson.title}</span>
                    <LessonTags lesson={lesson} />
                  </div>
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

/**
 * The one main action on this page, from the student's situation:
 * { kind, label, to?, unlock?, hint? }. Kinds: loading · certificate ·
 * continue · start · review · free · unlockNow (the plan has room) · unlock.
 */
function mainAction({ course, user, progressApi, progress, t }) {
  const { status, hasAccess, canUnlock, subscription, isLessonComplete, isEnrolled, getAssessment, getCertificate } =
    progressApi
  const base = `/courses/${course.slug}`
  const lessonUrl = (lesson) => `${base}/lessons/${lesson.id}`
  const lessons = getLessons(course)
  const preview = getPreviewLesson(course)

  if (user && status === 'loading') return { kind: 'loading', label: t('common.loading') }

  const done = Boolean(getCertificate(course.slug)) || progress.isComplete
  if (done && course.hasCertificate) {
    return { kind: 'certificate', label: t('journey.cta.certificate'), to: `/certificate/${course.slug}` }
  }

  if (hasAccess(course.slug)) {
    if (done) return { kind: 'review', label: t('journey.cta.review'), to: lessons[0] ? lessonUrl(lessons[0]) : base }
    const started = progress.completed > 0 || isEnrolled(course.slug)
    if (!started) {
      return { kind: 'start', label: t('journey.cta.start'), to: lessons[0] ? lessonUrl(lessons[0]) : base }
    }
    // the next unfinished step: where they left off, the first open lesson, then the final assessment
    const resume = progress.resumeLesson && !isLessonComplete(course.slug, progress.resumeLesson.id) ? progress.resumeLesson : null
    const lesson = resume || progress.nextLesson
    if (lesson) {
      // the exact step left in that lesson (part 9)
      const step = resume ? resumeStepFor(resume, progress.resumeStep) : null
      return {
        kind: 'continue',
        label: t('journey.cta.continue'),
        to: stepUrl(course, lesson, step),
        hint: step
          ? t('flow.map.resume', { step: t(`site.home.step.${step}`), title: lesson.title })
          : t('learn.go.next', { step: lesson.title }),
      }
    }
    const final = course.finalAssessment && questionCount(course.finalAssessment) > 0
    if (final && !getAssessment(course.slug)?.passed) {
      return {
        kind: 'continue',
        label: t('journey.cta.continue'),
        to: `${base}/assessment`,
        hint: t('learn.go.next', { step: t('learn.go.final') }),
      }
    }
    return { kind: 'review', label: t('journey.cta.review'), to: lessons[0] ? lessonUrl(lessons[0]) : base }
  }

  // no access yet: the free lesson first, then unlocking
  if (preview && !isLessonComplete(course.slug, preview.id)) {
    // no account needed for the free lesson (part 8)
    const hint = user ? t('journey.hint.free', { title: preview.title }) : t('visitor.course.freeHint', { title: preview.title })
    return { kind: 'free', label: t('journey.cta.free'), to: lessonUrl(preview), hint }
  }
  if (user && subscription && canUnlock(course.slug).ok) {
    return { kind: 'unlockNow', label: t('journey.cta.unlock'), unlock: true }
  }
  return { kind: 'unlock', label: t('journey.cta.unlock'), to: '/packages' }
}

/* The main button itself (a link, or the unlock button), with its quiet line underneath. */
function MainButton({ course, action, onDark = false }) {
  const navigate = useNavigate()
  const { t } = useT()
  const { subscription, unlockedSlugs, unlockCourse, enroll } = useProgress()
  const { user, profile } = useAuth()
  const plans = useStudyPlans(user?.id)
  const [planning, setPlanning] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const solid = onDark ? 'btn btn--light' : 'btn btn--solid'

  if (action.kind === 'loading') {
    return (
      <button type="button" className={solid} disabled>
        {action.label}
      </button>
    )
  }

  if (action.unlock) {
    const limit = subscription?.courseLimit
    const unlock = async () => {
      setBusy(true)
      setError('')
      const { error: failure } = await unlockCourse(course.slug)
      setBusy(false)
      if (failure) {
        setError(t(isNetworkError(failure) ? 'learn.err.network' : 'learn.locked.err.generic'))
        return
      }
      const first = getLessons(course)[0]
      // the course is open: its study plan first (part 11), then the first lesson
      if (plans.status === 'ready' && !plans.get(course.id)) {
        if (!profile?.study_days) {
          setPlanning(true)
          return
        }
        plans.start(course.id).catch(() => null)
      }
      if (first) navigate(`/courses/${course.slug}/lessons/${first.id}`)
    }
    const firstUrl = getLessons(course)[0] ? `/courses/${course.slug}/lessons/${getLessons(course)[0].id}` : `/courses/${course.slug}`
    return (
      <div className="lf-main">
        <button type="button" className={solid} onClick={unlock} disabled={busy}>
          {busy ? t('learn.locked.busy') : action.label}
          <span className="arw" aria-hidden="true">&rarr;</span>
        </button>
        <p className="lf-hint">
          {t('journey.hint.unlock', { plan: subscription.planName })}{' '}
          {limit != null ? t('learn.locked.used', { count: limit, used: unlockedSlugs.length }) : null}
        </p>
        {error ? (
          <p className="lf-error" role="alert">
            {error}
          </p>
        ) : null}
        {planning ? <PlanSetup course={course} mode="start" onDone={() => navigate(firstUrl)} onClose={() => setPlanning(false)} /> : null}
      </div>
    )
  }

  // starting or continuing counts as enrolling (as before). Starting a
  // course also starts its study plan (part 11): from the welcome answers,
  // or, without them, ONE screen asks for the days and steps first.
  const starting = user && ['start', 'free'].includes(action.kind) && plans.status === 'ready' && !plans.get(course.id)
  const onClick = (event) => {
    if (user && ['start', 'continue', 'free'].includes(action.kind)) enroll(course.slug)
    if (!starting) return
    if (profile?.study_days) {
      plans.start(course.id).catch(() => null)
      return
    }
    event.preventDefault()
    setPlanning(true)
  }

  return (
    <div className="lf-main">
      <Link to={action.to} className={solid} onClick={onClick}>
        {action.label}
        <span className="arw" aria-hidden="true">&rarr;</span>
      </Link>
      {action.hint ? <p className="lf-hint">{action.hint}</p> : null}
      {planning ? <PlanSetup course={course} mode="start" onDone={() => navigate(action.to)} onClose={() => setPlanning(false)} /> : null}
    </div>
  )
}

function CourseLanding() {
  const { slug } = useParams()
  const { getCourse } = useCatalog()
  const course = getCourse(slug)
  const { user } = useAuth()
  const progressApi = useProgress()
  const { isLessonComplete, getCourseProgress, getAssessment, getCertificate, hasAccess } = progressApi
  const { t } = useT()

  // Unknown slug — don't crash, offer a way back.
  if (!course) {
    return (
      <section className="px-8 py-24 md:px-12">
        <div className="mx-auto max-w-5xl">
          <h1 className="font-serif text-3xl font-medium text-navy">{t('site.course.notFound')}</h1>
          <p className="mt-3 text-sm text-navy/70">
            {t('site.course.notFoundText')}
          </p>
          <Link to="/courses" className="btn btn--solid mt-6">
            {t('site.cta.browseCourses')}
          </Link>
        </div>
      </section>
    )
  }

  const stats = getCourseStats(course)
  const progress = getCourseProgress(course)
  const started = progress.percent > 0
  const assessment = getAssessment(course.slug)
  const certificate = getCertificate(course.slug)
  const access = hasAccess(course.slug)
  const action = mainAction({ course, user, progressApi, progress, t })
  // signed out: the visitor version of this page (part 8)
  const visitor = !user
  // counted as the course was always counted: every knowledge check and exercise, written yet or not
  const checks = getLessons(course).filter((l) => lessonParts(l).check).length
  const final = finalParts(course)
  // every download: the course files first, then each lesson's worksheet
  const files = [
    ...course.resources.map((resource) => ({ resource, lesson: null })),
    ...getLessons(course)
      .map((lesson, i) => ({ resource: lesson.resource, lesson: { id: lesson.id, number: i + 1 } }))
      .filter((file) => file.resource),
  ]

  const info = [
    { icon: GraduationCap, label: t('site.course.info.level'), value: course.level },
    {
      icon: Clock,
      label: t('site.course.info.duration'),
      value: course.durationHours ? t('site.count.hours', { count: course.durationHours }) : course.duration,
    },
    { icon: Layers, label: t('journey.info.modules'), value: stats.modules },
    { icon: BookOpen, label: t('site.course.info.lessons'), value: stats.lessons },
    { icon: CheckCircle2, label: t('journey.info.checks'), value: checks },
    { icon: PenLine, label: t('site.course.info.exercises'), value: stats.exercises },
    {
      icon: ClipboardCheck,
      label: t('journey.info.final'),
      value: final.ready ? t('site.course.yes') : final.listed ? t('journey.info.soon') : t('site.course.no'),
    },
    {
      icon: Award,
      label: t('site.course.info.certificate'),
      value: course.hasCertificate ? t('site.course.yes') : t('site.course.no'),
    },
  ]

  /* TOP COURSE HEADER: the outcome, who it is for, the one main button */
  const headerSection = (
    <>
      <section className="border-b border-slate-100 bg-white px-8 py-16 md:px-12 md:py-20">
        <div className="mx-auto max-w-5xl">
          <div className="mb-5 flex items-center gap-3">
            <span className="h-0.5 w-6 bg-navy" />
            <Link
              to={course.audience === 'students' ? '/students' : '/professionals'}
              className="text-xs tracking-[0.2em] text-navy hover:underline"
            >
              {course.audience === 'students'
                ? t('site.course.audUpper.students')
                : t('site.course.audUpper.professionals')}
            </Link>
          </div>

          <h1 className="max-w-3xl font-serif text-4xl font-medium leading-[1.1] tracking-tight text-navy md:text-5xl">
            {course.title}
          </h1>

          {course.subtitle && (
            <p className="mt-5 max-w-xl text-base font-medium text-navy md:text-lg">
              {course.subtitle}
            </p>
          )}

          {visitor ? (
            <p className="vz-for">
              {t(course.audience === 'students' ? 'visitor.course.forStudents' : 'visitor.course.forProfessionals')}
            </p>
          ) : null}

          <p className="mt-4 max-w-xl text-sm leading-relaxed text-navy/80 md:text-base">
            {course.longDescription || course.description}
          </p>

          {/* Course information — horizontal cards */}
          <ul className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {info.map(({ icon: Icon, label, value }) => (
              <li key={label} className="rounded-lg border border-slate-200 bg-white px-4 py-3">
                <div className="flex items-center gap-1.5 text-[11px] tracking-wide text-navy/50">
                  <Icon size={13} aria-hidden="true" />
                  {label}
                </div>
                <div className="mt-1 text-sm font-medium text-navy">{value}</div>
              </li>
            ))}
          </ul>

          {/* progress bar once started */}
          {started && (
            <div className="mt-8 max-w-md">
              <div className="mb-1.5 flex items-center justify-between text-[12px] text-navy/70">
                <span>{t('site.card.complete', { percent: progress.percent })}</span>
                <span>
                  {t('site.card.ofTotal', { done: progress.completed, total: progress.total })}
                </span>
              </div>
              <div
                className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100"
                role="progressbar"
                aria-valuenow={progress.percent}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <div
                  className="h-full rounded-full bg-navy transition-all"
                  style={{ width: `${progress.percent}%` }}
                />
              </div>
            </div>
          )}

          <div className="mt-8 flex flex-wrap items-start gap-x-6 gap-y-3">
            <MainButton course={course} action={action} />
            {action.kind === 'free' ? (
              <Link to="/packages" className="link-btn lf-side">
                {t('journey.link.plans')}
              </Link>
            ) : null}
          </div>
        </div>
      </section>
    </>
  )

  /* COURSE STRUCTURE: every module and lesson with its tags (the free lesson marked), the final assessment and the certificate */
  const structureSection = (
    <>
      <section className="border-b border-slate-100 bg-white px-8 py-16 md:px-12 md:py-20">
        <div className="mx-auto max-w-5xl">
          <h2 className="font-serif text-3xl font-medium tracking-tight text-navy md:text-4xl">
            {t('site.course.structure')}
          </h2>
          <p className="mt-3 text-sm text-navy/70 md:text-base">
            {t('site.count.modules', { count: stats.modules })} · {t('site.count.lessons', { count: stats.lessons })} · {course.duration}
          </p>

          <div className="mt-8 max-w-3xl rounded-xl border border-slate-200 px-5 md:px-7">
            {course.modules.map((module, index) => (
              <ModuleRow
                key={module.id}
                module={module}
                index={index}
                slug={course.slug}
                isLessonComplete={isLessonComplete}
                defaultOpen
              />
            ))}
          </div>

          {/* FINAL ASSESSMENT */}
          {course.finalAssessment && (
            <div className="mt-8 max-w-3xl rounded-xl border border-navy/20 bg-baby/40 p-6 md:p-7">
              <span className="text-[11px] tracking-[0.18em] text-navy/60">{t('site.course.final.label')}</span>
              <h3 className="mt-1.5 text-lg font-medium text-navy">
                {course.finalAssessment.title}
              </h3>

              {course.finalAssessment.description && (
                <p className="mt-2 max-w-xl text-sm leading-relaxed text-navy/80">
                  {course.finalAssessment.description}
                </p>
              )}

              <p className="mt-3 text-[13px] text-navy/70">
                {t('site.course.final.passing', { score: course.finalAssessment.passingScore })}
                {assessment && (
                  <span className={assessment.passed ? 'text-navy' : 'text-navy/70'}>
                    {' '}· {t('site.course.final.yourScore', { score: assessment.percentage })}{' '}
                    {assessment.passed ? t('site.course.final.passed') : t('site.course.final.notPassed')}
                  </span>
                )}
              </p>

              {final.ready ? (
                <Link to={`/courses/${course.slug}/assessment`} className="link-btn mt-4 inline-block text-sm">
                  {assessment ? t('journey.final.again') : t('journey.final.open')}
                </Link>
              ) : (
                <p className="mt-4 text-sm text-navy/70">{t('journey.final.soon')}</p>
              )}
            </div>
          )}

          {/* CERTIFICATE */}
          {course.hasCertificate && (
            <div className="mt-4 flex max-w-3xl items-start gap-4 rounded-xl border border-slate-200 p-6 md:p-7">
              <Award size={22} className="mt-0.5 flex-shrink-0 text-navy" aria-hidden="true" />
              <div>
                <span className="text-[11px] tracking-[0.18em] text-navy/60">{t('site.course.info.certificate')}</span>
                <h3 className="mt-1.5 text-lg font-medium text-navy">{course.certificate.title}</h3>
                <p className="mt-2 max-w-xl text-sm leading-relaxed text-navy/80">{course.certificate.description}</p>
                {certificate ? (
                  <Link to={`/certificate/${course.slug}`} className="link-btn mt-3 inline-block text-sm">
                    {t('journey.cert.view')}
                  </Link>
                ) : null}
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  )

  /* FILES INCLUDED: the course downloads and every lesson worksheet */
  const filesSection = (
    <>
      {files.length > 0 && (
        <section className="border-b border-slate-100 bg-slate-50 px-8 py-16 md:px-12 md:py-20">
          <div className="mx-auto max-w-5xl">
            <h2 className="font-serif text-3xl font-medium tracking-tight text-navy md:text-4xl">
              {t('site.course.resources.title')}
            </h2>
            <p className="mt-3 text-sm text-navy/70 md:text-base">
              {t('site.course.resources.lead')}
            </p>

            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {files.map(({ resource, lesson }) => {
                return (
                  <div
                    key={resource.id}
                    className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5"
                  >
                    <div>
                      <FileText size={20} className="text-navy" aria-hidden="true" />
                      <h3 className="mt-3 text-sm font-medium leading-snug text-navy">
                        {resource.title}
                      </h3>
                      <p className="mt-1 text-[12px] text-navy/55">
                        {lesson ? (
                          <Link to={`/courses/${course.slug}/lessons/${lesson.id}`} className="hover:underline">
                            {t('site.course.files.inLesson', { n: lesson.number })}
                          </Link>
                        ) : (
                          t('site.course.files.wholeCourse')
                        )}
                        {' · '}
                        {resource.type}
                      </p>
                    </div>

                    {/* No file uploaded yet shows "Coming soon", never a fake link. */}
                    <div className="mt-5">
                      <ResourceLink
                        resource={resource}
                        className="inline-flex items-center gap-1.5 text-[13px] font-medium text-navy hover:underline disabled:opacity-50"
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </section>
      )}
    </>
  )

  /* WHAT YOU'LL LEARN */
  const learnSection = (
    <>
      <section className="border-b border-slate-100 bg-white px-8 py-16 md:px-12 md:py-20">
        <div className="mx-auto max-w-5xl">
          <h2 className="font-serif text-3xl font-medium tracking-tight text-navy md:text-4xl">
            {t('site.course.learn.title')}
          </h2>
          <p className="mt-3 text-sm text-navy/70 md:text-base">
            {t('site.course.learn.lead')}
          </p>

          <ul className="mt-8 grid gap-x-10 gap-y-3 md:grid-cols-2">
            {course.outcomes.map((outcome) => (
              <li key={outcome} className="flex gap-3 text-sm leading-relaxed text-navy/80">
                <Check size={16} className="mt-0.5 flex-shrink-0 text-navy" aria-hidden="true" />
                {outcome}
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  )

  /* CERTIFICATE */
  const certificateSection = (
    <>
      {course.hasCertificate && (
        <section className="bg-navy px-8 py-16 md:px-12 md:py-20">
          <div className="mx-auto flex max-w-5xl flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
            <div className="max-w-xl">
              <Award size={24} className="text-white" aria-hidden="true" />
              <h2 className="mt-3 font-serif text-2xl font-medium text-white md:text-3xl">
                {course.certificate.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-white/80">
                {course.certificate.description}
              </p>
            </div>

            {certificate ? (
              <Link to={`/certificate/${course.slug}`} className="lf-quiet-light flex-shrink-0">
                {t('journey.cert.view')}
                <span className="arw" aria-hidden="true">&rarr;</span>
              </Link>
            ) : (
              <span className="flex-shrink-0 text-sm text-white/70">
                {t('site.card.complete', { percent: progress.percent })}
              </span>
            )}
          </div>
        </section>
      )}
    </>
  )

  /* PACKAGES (the closing): the course page is where someone decides, so it offers a way on; without it the page is a dead end */
  const packagesSection = (
    <>
      {action.kind !== 'loading' ? (
        <section className="band band--surface">
          <div className="wrap">
            <div className="b2b lf-close" style={{ marginTop: 0 }}>
              <div>
                <h3>{access ? t('journey.buy.moreTitle') : t('site.course.buy.title')}</h3>
                <p>{access ? t('journey.buy.moreText') : t('journey.buy.text')}</p>
              </div>
              <div className="lf-close-act">
                {access ? (
                  <Link to="/packages" className="btn btn--ghost">
                    {t('site.cta.seePackages')}
                    <span className="arw" aria-hidden="true">&rarr;</span>
                  </Link>
                ) : (
                  <>
                    <MainButton course={course} action={action} />
                    {action.kind !== 'unlock' ? (
                      <Link to="/packages" className="link-btn lf-side">
                        {t('journey.link.plans')}
                      </Link>
                    ) : null}
                  </>
                )}
              </div>
            </div>
          </div>
        </section>
      ) : null}
    </>
  )

  /*
   * The order. Signed in: as before (part 9 redoes it). A visitor (part 8):
   * headline and the free lesson button; what you will be able to do; the
   * course map with the free lesson marked; how every course works; what is
   * included (files and a certificate preview); the instructor; questions
   * and answers; the closing button. Every section is on both.
   */
  if (visitor) {
    return (
      <>
        {headerSection}
        {learnSection}
        {structureSection}
        <HowItWorks className="how--course" />
        <CourseIncluded course={course} />
        {filesSection}
        <section className="band band--paper vz-ins-band">
          <div className="wrap">
            <Instructor heading={<h2 className="vz-h2">{t('visitor.course.instructor')}</h2>} />
          </div>
        </section>
        <CourseFaq course={course} />
        {packagesSection}
      </>
    )
  }

  /* COURSE MAP (part 9): a signed-in student's path through the course, with every step and its state */
  const mapSection = (
    <section className="cm-band bg-slate-50 px-8 md:px-12" aria-labelledby="cm-h">
      <div className="mx-auto max-w-5xl">
        <h2 id="cm-h" className="font-serif text-3xl font-medium tracking-tight text-navy md:text-4xl">
          {t('flow.map.h2')}
        </h2>
        <p className="mt-3 text-sm text-navy/70 md:text-base">
          {t('site.count.modules', { count: stats.modules })} · {t('site.count.lessons', { count: stats.lessons })} · {course.duration}
        </p>
        <CourseMap course={course} />
      </div>
    </section>
  )

  // Signed in (part 9): the course map first, then every section as before
  return (
    <>
      {headerSection}
      {mapSection}
      {filesSection}
      {learnSection}
      {certificateSection}
      {packagesSection}
    </>
  )
}

export default CourseLanding
