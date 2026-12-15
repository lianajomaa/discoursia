/**
 * NEXT COURSE (part 9) — one suggested course the student has not started,
 * matching their goal and track when possible. The whole card is one link
 * to the course page. Renders nothing when every course is started.
 */

import { Link } from 'react-router-dom'
import { ArrowRight, Compass } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useCatalog } from '../../context/CatalogContext'
import { useProgress } from '../../context/ProgressContext'
import { getCourseStats } from '../../lib/courseHelpers'
import { suggestCourse } from '../../lib/lessonTools'
import { useT } from '../../i18n/index.jsx'

function NextCourse({ exceptSlug = null }) {
  const { courses } = useCatalog()
  const progress = useProgress()
  const { profile } = useAuth()
  const { t } = useT()
  const course = suggestCourse(courses, progress, profile, exceptSlug)
  if (!course) return null
  const stats = getCourseStats(course)

  return (
    <section className="fl-next" aria-labelledby="fl-next-h">
      <div className="pt-section-head">
        <h2 id="fl-next-h">{t('flow.next.h2')}</h2>
      </div>
      <Link className="xcard fl-next-card" to={`/courses/${course.slug}`}>
        <span className="fl-next-ic" aria-hidden="true">
          <Compass size={20} />
        </span>
        <span className="fl-next-body">
          <span className="fl-next-k">
            {course.audience === 'students' ? t('portal.row.students') : t('portal.row.professionals')}
          </span>
          <strong>{course.title}</strong>
          <span className="fl-next-meta">
            {t('portal.count.modules', { count: stats.modules })} · {t('portal.count.lessons', { count: stats.lessons })}
          </span>
          {course.subtitle ? <span className="fl-next-sub">{course.subtitle}</span> : null}
        </span>
        <span className="fl-next-go">
          <span>{t('flow.next.see')}</span>
          <span className="orb" aria-hidden="true">
            <ArrowRight size={16} />
          </span>
        </span>
      </Link>
    </section>
  )
}

export default NextCourse
