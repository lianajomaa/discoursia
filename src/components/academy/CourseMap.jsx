/**
 * COURSE MAP (part 9) — the course page for a signed-in student.
 * Modules as sections; each lesson a step on one path with its state
 *   done (tick) · current (ringed, "You are here") · next (open) · locked
 * and, on the same path, each lesson's Knowledge check and Exercise, then
 * the Final assessment and the Certificate. Every row is a real link to the
 * place it names (a knowledge check opens its lesson on the Check step).
 * The one Continue button is the page's main button, just above the map.
 * Part 11: the study plan sits at the top of the map: "On track", "Ahead"
 * or "N steps behind", the days and finish date, and quiet buttons to
 * change it, add it to a calendar or restart it (PlanBar).
 * Part 12: under it, the student's group strip (this week's milestone and
 * the days left, linking to the group page), or one quiet line to the
 * group page to join a group (GroupStrip).
 */

import { Link } from 'react-router-dom'
import { Award, Check, CheckCircle2, ClipboardCheck, Lock, PenLine, PlayCircle } from 'lucide-react'
import { useProgress } from '../../context/ProgressContext'
import { finalParts, lessonParts, lessonUrl, resumeTarget } from '../../lib/lessonTools'
import { PlanBar } from '../plan/PlanParts'
import { GroupStrip } from '../groups/GroupParts'
import { useT } from '../../i18n/index.jsx'

function Node({ state, icon: Icon }) {
  return (
    <span className={`cm-node is-${state}`} aria-hidden="true">
      {state === 'done' ? <Check size={13} strokeWidth={3} /> : state === 'locked' ? <Lock size={12} /> : Icon ? <Icon size={13} /> : null}
    </span>
  )
}

function stateWord(state, t) {
  return t(`flow.map.state.${state}`)
}

function CourseMap({ course }) {
  const progress = useProgress()
  const { isLessonComplete, getQuizScore, getExercise, getAssessment, getCertificate, hasAccess } = progress
  const { t } = useT()
  const open = hasAccess(course.slug)
  const target = resumeTarget(course, progress)
  const final = finalParts(course)
  const assessment = getAssessment(course.slug)
  const certificate = getCertificate(course.slug)
  const numbers = new Map(course.modules.flatMap((m) => m.lessons).map((l, i) => [l.id, i + 1]))

  const lessonState = (lesson) => {
    if (isLessonComplete(course.slug, lesson.id)) return 'done'
    if (!open && !lesson.isPreview) return 'locked'
    if (target?.kind === 'lesson' && target.lesson.id === lesson.id) return 'current'
    return 'next'
  }

  return (
    <div className="cm" id="course-map">
      <PlanBar course={course} />
      <GroupStrip course={course} />
      {course.modules.map((module, moduleIndex) => {
        const doneCount = module.lessons.filter((l) => isLessonComplete(course.slug, l.id)).length
        const moduleDone = module.lessons.length > 0 && doneCount === module.lessons.length
        return (
          <section key={module.id} className={`cm-mod${moduleDone ? ' is-done' : ''}`} aria-labelledby={`cm-mod-${module.id}`}>
            <header className="cm-mod-head">
              <p className="cm-mod-k">{t('site.course.module', { n: moduleIndex + 1 })}</p>
              <h3 id={`cm-mod-${module.id}`}>{module.title}</h3>
              <p className="cm-mod-n">
                {moduleDone ? (
                  <span className="cm-mod-done">
                    <Check size={13} strokeWidth={3} aria-hidden="true" /> {t('flow.map.moduleDone')}
                  </span>
                ) : (
                  t('site.course.moduleDone', { done: doneCount, total: module.lessons.length })
                )}
              </p>
            </header>
            <ol className="cm-path">
              {module.lessons.map((lesson) => {
                const state = lessonState(lesson)
                const parts = lessonParts(lesson)
                const here = state === 'current'
                const score = lesson.quiz ? getQuizScore(course.slug, lesson.quiz.id) : null
                const submitted = lesson.exercise ? getExercise(course.slug, lesson.exercise.id) : null
                const subLocked = state === 'locked'
                return (
                  <li key={lesson.id} className={`cm-item is-${state}`}>
                    <Link
                      to={here ? target.to : lessonUrl(course, lesson)}
                      className="cm-row cm-lesson"
                      aria-current={here ? 'step' : undefined}
                    >
                      <Node state={state} icon={PlayCircle} />
                      <span className="cm-body">
                        <span className="cm-title">
                          <span className="cm-num">{numbers.get(lesson.id)}.</span> {lesson.title}
                        </span>
                        <span className="cm-meta">
                          {lesson.durationMinutes ? <span>{t('common.minutes', { count: lesson.durationMinutes })}</span> : null}
                          {lesson.isPreview && !open ? <span className="cm-tag is-free">{t('journey.tag.free')}</span> : null}
                          {here ? <span className="cm-tag is-here">{t('flow.map.here')}</span> : null}
                          <span className="sr-only">{stateWord(state, t)}</span>
                        </span>
                      </span>
                    </Link>
                    {parts.exercise ? (
                      <Link
                        to={lessonUrl(course, lesson, 'practice')}
                        className={`cm-row cm-sub is-${submitted ? 'done' : subLocked ? 'locked' : 'next'}`}
                      >
                        <Node state={submitted ? 'done' : subLocked ? 'locked' : 'next'} icon={PenLine} />
                        <span className="cm-body">
                          <span className="cm-title">{t('journey.tag.exercise')}</span>
                          <span className="cm-meta">
                            <span>{submitted ? t('flow.map.submitted') : lesson.exercise.title}</span>
                          </span>
                        </span>
                      </Link>
                    ) : null}
                    {parts.check ? (
                      <Link
                        to={lessonUrl(course, lesson, 'check')}
                        className={`cm-row cm-sub is-${score ? 'done' : subLocked ? 'locked' : 'next'}`}
                      >
                        <Node state={score ? 'done' : subLocked ? 'locked' : 'next'} icon={CheckCircle2} />
                        <span className="cm-body">
                          <span className="cm-title">{t('journey.tag.check')}</span>
                          <span className="cm-meta">
                            <span>
                              {score
                                ? t('flow.map.score', { n: score.percentage })
                                : parts.checkReady
                                  ? t('flow.map.checkTodo')
                                  : t('learn.soon.short')}
                            </span>
                          </span>
                        </span>
                      </Link>
                    ) : null}
                  </li>
                )
              })}
            </ol>
          </section>
        )
      })}

      {final.listed || course.hasCertificate ? (
        <ol className="cm-path cm-end">
          {final.listed ? (
            <li className={`cm-item is-${assessment?.passed ? 'done' : !open ? 'locked' : target?.kind === 'final' ? 'current' : 'next'}`}>
              <Link
                to={`/courses/${course.slug}/assessment`}
                className="cm-row cm-big"
                aria-current={target?.kind === 'final' ? 'step' : undefined}
              >
                <Node
                  state={assessment?.passed ? 'done' : !open ? 'locked' : target?.kind === 'final' ? 'current' : 'next'}
                  icon={ClipboardCheck}
                />
                <span className="cm-body">
                  <span className="cm-k">{t('site.course.final.label')}</span>
                  <span className="cm-title">{course.finalAssessment.title}</span>
                  {course.finalAssessment.description ? <span className="cm-desc">{course.finalAssessment.description}</span> : null}
                  <span className="cm-meta">
                    <span>
                      {final.ready
                        ? t('site.course.final.passing', { score: course.finalAssessment.passingScore })
                        : t('journey.final.soon')}
                    </span>
                    {assessment ? (
                      <span>
                        {t('site.course.final.yourScore', { score: assessment.percentage })}{' '}
                        {assessment.passed ? t('site.course.final.passed') : t('site.course.final.notPassed')}
                      </span>
                    ) : null}
                    {target?.kind === 'final' ? <span className="cm-tag is-here">{t('flow.map.here')}</span> : null}
                  </span>
                </span>
              </Link>
            </li>
          ) : null}
          {course.hasCertificate ? (
            <li className={`cm-item is-${certificate ? 'done' : target?.kind === 'certificate' ? 'current' : 'next'}`}>
              <Link to={`/certificate/${course.slug}`} className="cm-row cm-big">
                <Node state={certificate ? 'done' : target?.kind === 'certificate' ? 'current' : 'next'} icon={Award} />
                <span className="cm-body">
                  <span className="cm-k">{t('site.course.info.certificate')}</span>
                  <span className="cm-title">{course.certificate.title}</span>
                  {course.certificate.description ? <span className="cm-desc">{course.certificate.description}</span> : null}
                  <span className="cm-meta">
                    <span>{certificate ? t('journey.cert.view') : t('learn.cc.whenDone')}</span>
                  </span>
                </span>
              </Link>
            </li>
          ) : null}
        </ol>
      ) : null}
    </div>
  )
}

export default CourseMap
