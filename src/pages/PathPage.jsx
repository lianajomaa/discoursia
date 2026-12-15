/**
 * PATH PAGE  —  /students  and  /professionals
 *
 * One template, two audiences. App.jsx passes the audience:
 *
 *   <Route path="/students"      element={<PathPage audience="students" />} />
 *   <Route path="/professionals" element={<PathPage audience="professionals" />} />
 *
 * A third audience needs a new entry in the "paths" site setting and one route —
 * no new page component.
 *
 * The path's own words come from site settings in English. In Arabic they
 * come from the dictionary (site.path.<id>.<field>), falling back to the
 * settings when a path has no Arabic there.
 */

import { Link, Navigate } from 'react-router-dom'
import { ArrowRight, Briefcase, Check, GraduationCap, Layers } from 'lucide-react'
import { useCatalog } from '../context/CatalogContext'
import { getPreviewLesson } from '../lib/courseHelpers'
import { recommendCourse } from '../lib/visitor'
import CourseCard from '../components/academy/CourseCard'
import PageHead from '../components/academy/PageHead'
import Reveal from '../components/academy/Reveal'
import SectionHead from '../components/academy/SectionHead'
import markWhite from '../assets/mark-white.png'
import { useT } from '../i18n/index.jsx'

function PathPage({ audience }) {
  const { getCoursesByAudience, getPath, courses } = useCatalog()
  const { t, tr, isAr } = useT()
  const path = getPath(audience)
  const audienceCourses = getCoursesByAudience(audience)

  // Guard against a bad audience prop rather than rendering a blank page.
  if (!path) return <Navigate to="/" replace />

  const pathText = (field) => {
    if (!isAr) return path[field]
    const key = `site.path.${path.id}.${field}`
    const text = t(key)
    return text === key ? path[field] : text
  }

  const featured = audienceCourses[0] || null
  // the page ends with its recommended course and the free lesson (part 8)
  const recommended = recommendCourse(courses, { role: audience === 'professionals' ? 'professional' : 'student' })
  const freeLesson = recommended ? getPreviewLesson(recommended) : null
  const others = audienceCourses.slice(1)
  const forStudents = audience === 'students'

  return (
    <>
      <PageHead eyebrow={pathText('label')} title={pathText('heroTitle')} lead={pathText('heroSubtitle')}>
        <Link className="btn btn--light btn--sm" to="/courses">
          {t('site.pathPage.browseAll')}<span className="arw">&rarr;</span>
        </Link>
        <Link className="btn btn--outline-light btn--sm" to="/packages">
          {t('site.cta.seePackages')}
        </Link>
      </PageHead>

      {/* ---------------- 01 FEATURED COURSE ---------------- */}
      <section className="band band--surface">
        <div className="wrap">
          <SectionHead
            no="01"
            label={t('site.pathPage.featured.label')}
            title={tr('site.pathPage.featured.title', { em: <em>{t('site.pathPage.featured.titleEm')}</em> })}
            lead={t('site.pathPage.featured.lead')}
          />

          {featured ? (
            <div className="feature">
              <Reveal className="fill">
                <CourseCard course={featured} featured />
              </Reveal>

              <div>
                <Reveal>
                  <h3 className="sub">{t('site.pathPage.ableTo')}</h3>
                </Reveal>
                <ul className="ticks">
                  {featured.outcomes.map((outcome, i) => (
                    <Reveal as="li" key={outcome} delay={i * 55}>
                      <span className="tk">
                        <Check size={13} aria-hidden="true" />
                      </span>
                      {outcome}
                    </Reveal>
                  ))}
                </ul>

                <Reveal>
                  <h3 className="sub" style={{ marginTop: '32px', fontSize: '1.1rem', fontFamily: 'var(--body)', fontWeight: 600 }}>
                    {t('site.pathPage.includes')}
                  </h3>
                  <ul className="chips">
                    {featured.includes.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>

                  <Link className="btn btn--solid" style={{ marginTop: '28px' }} to={`/courses/${featured.slug}`}>
                    {t('site.pathPage.startLearning')}<span className="arw">&rarr;</span>
                  </Link>
                </Reveal>
              </div>
            </div>
          ) : (
            <p className="section-sub">{t('site.pathPage.comingSoon')}</p>
          )}
        </div>
      </section>

      {/* ---------------- MORE COURSES (empty today, ready for course 3) ---------------- */}
      {others.length > 0 && (
        <section className="band band--paper">
          <div className="wrap">
            <SectionHead no="02" label={t('site.pathPage.more.label')} title={t('site.pathPage.more.title')} />
            <div className="courses">
              {others.map((course, i) => (
                <Reveal key={course.slug} delay={i * 90} className="fill">
                  <CourseCard course={course} />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ---------------- WHERE NEXT ---------------- */}
      <section className="band band--paper">
        <div className="wrap">
          <SectionHead
            no={others.length > 0 ? '03' : '02'}
            label={t('site.pathPage.next.label')}
            title={tr('site.pathPage.next.title', { em: <em>{t('site.pathPage.next.titleEm')}</em> })}
            lead={t('site.pathPage.next.lead')}
          />

          <div className="aud">
            <Reveal className="fill">
              <Link to={forStudents ? '/professionals' : '/students'}>
                <div className="top">
                  <span className="tag">{forStudents ? t('site.audience.professionals') : t('site.audience.students')}</span>
                  <span className="ic">
                    {forStudents ? <Briefcase size={21} aria-hidden="true" /> : <GraduationCap size={21} aria-hidden="true" />}
                  </span>
                </div>
                <h3>{forStudents ? t('site.aud.professionals.title') : t('site.aud.students.title')}</h3>
                <p>
                  {forStudents
                    ? t('site.aud.professionals.text')
                    : t('site.aud.students.textShort')}
                </p>
                <span className="more">
                  {t('site.pathPage.next.other')}
                  <span className="orb" aria-hidden="true">
                    <ArrowRight size={16} />
                  </span>
                </span>
              </Link>
            </Reveal>

            <Reveal className="fill" delay={110}>
              <Link to="/packages">
                <div className="top">
                  <span className="tag">{t('site.nav.packages')}</span>
                  <span className="ic">
                    <Layers size={21} aria-hidden="true" />
                  </span>
                </div>
                <h3>{t('site.pathPage.packages.title')}</h3>
                <p>{t('site.pathPage.packages.text')}</p>
                <span className="more">
                  {t('site.pathPage.packages.more')}
                  <span className="orb" aria-hidden="true">
                    <ArrowRight size={16} />
                  </span>
                </span>
              </Link>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ---------------- CLOSING: the recommended course and its free lesson (part 8) ---------------- */}
      <section className="closing">
        <div className="glow" aria-hidden="true" />
        <div className="wrap">
          <img src={markWhite} alt="" aria-hidden="true" />
          {recommended ? (
            <>
              <p className="vz-close-k">{t('visitor.path.recommended')}</p>
              <h2>
                <Link to={`/courses/${recommended.slug}`} className="vz-close-course">
                  {recommended.title}
                </Link>
              </h2>
              <p>{t('visitor.path.closeText')}</p>
            </>
          ) : (
            <>
              <h2>
                {tr('site.pathPage.close.title', { em: <em>{t('site.pathPage.close.titleEm')}</em> })}
              </h2>
              <p>{t('site.pathPage.close.text')}</p>
            </>
          )}
          <div className="actions">
            {freeLesson ? (
              <Link className="btn btn--light" to={`/courses/${recommended.slug}/lessons/${freeLesson.id}`}>
                {t('journey.cta.free')}<span className="arw">&rarr;</span>
              </Link>
            ) : null}
            <Link className={freeLesson ? 'btn btn--outline-light' : 'btn btn--light'} to="/contact">
              {t('site.pathPage.close.ask')}
              {freeLesson ? null : <span className="arw">&rarr;</span>}
            </Link>
            <Link className="btn btn--outline-light" to="/courses">
              {t('site.cta.browseCourses')}
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}

export default PathPage
