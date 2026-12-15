/**
 * Parts of the course page that a visitor sees (part 8):
 *   CourseIncluded — what the course includes and a certificate preview
 *   CourseFaq      — questions and answers: time, prerequisites, the
 *                    certificate, Arabic, what is free
 * Every answer comes from the course and the plans in the catalogue: no
 * invented numbers.
 */

import { Check, ChevronDown } from 'lucide-react'
import { useCatalog } from '../../context/CatalogContext'
import { getLessons, getPreviewLesson, questionCount } from '../../lib/courseHelpers'
import { courseSteps } from '../../lib/visitor'
import markNavy from '../../assets/mark-navy.png'
import wordNavy from '../../assets/wordmark-navy.png'
import { useT } from '../../i18n/index.jsx'

/** A small, clearly marked preview of the certificate (no real name or code). */
function CertificatePreview({ course }) {
  const { t } = useT()
  return (
    <figure className="vz-cert">
      <div className="cert vz-cert-sheet" aria-hidden="true">
        <div className="cert-frame">
          <div className="cert-brand">
            <img src={markNavy} alt="" />
            <img src={wordNavy} alt="" />
          </div>
          <p className="cert-k">{t('portal.cert.k')}</p>
          <p className="cert-small">{t('portal.cert.certify')}</p>
          <p className="cert-name">{t('visitor.course.certName')}</p>
          <p className="cert-small">{t('portal.cert.completed')}</p>
          <p className="cert-course">{course.title}</p>
        </div>
        <span className="vz-cert-tag">{t('visitor.course.certPreview')}</span>
      </div>
      <figcaption>
        <strong>{course.certificate.title}</strong>
        {course.certificate.description ? <span>{course.certificate.description}</span> : null}
      </figcaption>
    </figure>
  )
}

export function CourseIncluded({ course }) {
  const { t } = useT()
  const lessons = getLessons(course)
  // the course's own list, else what it has, counted from the outline
  const items = course.includes.length
    ? course.includes
    : [
        t('visitor.course.incLessons', { count: lessons.length }),
        t('visitor.course.incChecks', { count: lessons.filter((l) => l.quiz).length }),
        t('visitor.course.incExercises', { count: lessons.filter((l) => l.exercise).length }),
      ]
  return (
    <section className="band band--surface vz-inc">
      <div className="wrap">
        <h2 className="vz-h2">{t('visitor.course.includedTitle')}</h2>
        <p className="vz-lead">{t('visitor.course.includedLead')}</p>
        <div className={course.hasCertificate ? 'vz-inc-grid' : ''}>
          <ul className="ticks vz-inc-list">
            {items.map((item) => (
              <li key={item}>
                <span className="tk">
                  <Check size={13} aria-hidden="true" />
                </span>
                {item}
              </li>
            ))}
          </ul>
          {course.hasCertificate ? <CertificatePreview course={course} /> : null}
        </div>
      </div>
    </section>
  )
}

export function CourseFaq({ course }) {
  const { t, money } = useT()
  const { plans } = useCatalog()
  const lessons = getLessons(course)
  const preview = getPreviewLesson(course)
  const steps = courseSteps(course)
  const paid = plans.filter((p) => p.price > 0).sort((a, b) => a.price - b.price)
  const cheapest = paid[0] || null
  const certPlans = plans.some((p) => p.includesCertificate && p.price > 0)
  const final = course.finalAssessment
  const hours = course.durationHours
    ? t('site.count.hours', { count: course.durationHours })
    : course.duration || t('site.count.lessons', { count: lessons.length })

  const parts = []
  if (preview?.quiz) parts.push(t('visitor.faq.freeCheck'))
  if (preview?.exercise) parts.push(t('visitor.faq.freeExercise'))
  const items = [
    {
      id: 'time',
      q: t('visitor.faq.timeQ'),
      a: t('visitor.faq.timeA', { time: hours, lessons: lessons.length, steps, weeks: Math.ceil(steps / 3) }),
    },
    {
      id: 'before',
      q: t('visitor.faq.beforeQ'),
      a: course.level ? `${t('visitor.faq.beforeA')} ${t('visitor.faq.level', { level: course.level })}` : t('visitor.faq.beforeA'),
    },
    {
      id: 'cert',
      q: t('visitor.faq.certQ'),
      a: !course.hasCertificate
        ? t('visitor.faq.certNo')
        : [
            final && questionCount(final) > 0
              ? t('visitor.faq.certA', { score: final.passingScore })
              : t('visitor.faq.certAnoFinal'),
            certPlans ? t('visitor.faq.certPlans') : '',
          ]
            .filter(Boolean)
            .join(' '),
    },
    { id: 'arabic', q: t('visitor.faq.arabicQ'), a: t('visitor.faq.arabicA') },
    {
      id: 'free',
      q: t('visitor.faq.freeQ'),
      a: [
        preview
          ? t(parts.length ? 'visitor.faq.freeA' : 'visitor.faq.freeAplain', { title: preview.title, parts: parts.join(t('visitor.faq.and')) })
          : t('visitor.faq.freeNone'),
        cheapest ? t('visitor.faq.freePlans', { price: money(cheapest.price) }) : '',
      ]
        .filter(Boolean)
        .join(' '),
    },
  ]

  return (
    <section className="band band--surface vz-faq">
      <div className="wrap">
        <h2 className="vz-h2">{t('visitor.faq.title')}</h2>
        <div className="vz-faq-list">
          {items.map((item) => (
            <details key={item.id} className="vz-q">
              <summary>
                <span>{item.q}</span>
                <ChevronDown size={18} aria-hidden="true" />
              </summary>
              <p>{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
