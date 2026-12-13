/**
 * ALL COURSES  —  /courses
 *
 * One numbered section per audience, then a glimpse of the packages.
 * A path's label and title come from site settings in English; in Arabic
 * from the dictionary (site.path.<id>.<field>), falling back to the settings.
 */

import { Link } from 'react-router-dom'
import { useCatalog } from '../context/CatalogContext'
import CourseCard from '../components/academy/CourseCard'
import PageHead from '../components/academy/PageHead'
import Reveal from '../components/academy/Reveal'
import SectionHead from '../components/academy/SectionHead'
import Tier from '../components/academy/Tier'
import { useT } from '../i18n/index.jsx'

const leadKeys = {
  students: 'site.courses.lead.students',
  professionals: 'site.courses.lead.professionals',
}

function CoursesIndex() {
  const { courses, paths, plans } = useCatalog()
  const { t, tr, isAr } = useT()
  const groups = paths
    .map((path) => ({ path, list: courses.filter((course) => course.audience === path.id) }))
    .filter((group) => group.list.length > 0)

  const pathText = (path, field) => {
    if (!isAr) return path[field]
    const key = `site.path.${path.id}.${field}`
    const text = t(key)
    return text === key ? path[field] : text
  }

  return (
    <>
      <PageHead
        eyebrow={t('site.nav.courses')}
        title={tr('site.courses.title', { em: <em>{t('site.courses.titleEm')}</em> })}
        lead={t('site.courses.lead')}
      />

      {groups.map(({ path, list }, index) => (
        <section
          key={path.id}
          className={`band ${index % 2 === 0 ? 'band--surface' : 'band--paper'}`}
        >
          <div className="wrap">
            <SectionHead
              no={String(index + 1).padStart(2, '0')}
              label={pathText(path, 'label')}
              to={`/${path.id}`}
              go={t('site.courses.go')}
              title={pathText(path, 'heroTitle')}
              lead={leadKeys[path.id] ? t(leadKeys[path.id]) : undefined}
            />

            <div className="courses">
              {list.map((course, i) => (
                <Reveal key={course.slug} delay={i * 90} className="fill">
                  <CourseCard course={course} />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      ))}

      <section className={`band ${groups.length % 2 === 0 ? 'band--surface' : 'band--paper'}`}>
        <div className="wrap">
          <SectionHead
            no={String(groups.length + 1).padStart(2, '0')}
            label={t('site.courses.access.label')}
            to="/packages"
            go={t('site.courses.access.go')}
            title={tr('site.courses.access.title', { em: <em>{t('site.courses.access.titleEm')}</em> })}
            lead={t('site.courses.access.lead')}
          />

          <div className="tiers">
            {plans.map((plan, i) => (
              <Tier key={plan.id} plan={plan} compact delay={i * 90} />
            ))}
          </div>

          <Reveal className="tiers-foot">
            <p>{t('site.courses.access.b2b')}</p>
            <Link className="btn btn--solid" to="/packages">
              {t('site.courses.access.compare')}<span className="arw">&rarr;</span>
            </Link>
          </Reveal>
        </div>
      </section>
    </>
  )
}

export default CoursesIndex
