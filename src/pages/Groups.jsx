/**
 * MY GROUPS  —  /groups  (part 12; signed-in students)
 *
 * Every group the student is in (one per course), each a card that opens
 * that course's group page; "Have an invite code?" for universities and
 * companies (the code finds its group, the student lands on its page); and
 * the courses that have open groups right now. Linked from My learning.
 */

import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Users } from 'lucide-react'
import PageHead from '../components/academy/PageHead'
import { CodeForm, MilestoneNow } from '../components/groups/GroupParts'
import { useAuth } from '../context/AuthContext'
import { useCatalog } from '../context/CatalogContext'
import { groupName, loadOpenGroups, useMyGroups } from '../lib/groups'
import { useT } from '../i18n/index.jsx'

function Groups() {
  const { user } = useAuth()
  const { getCourseById } = useCatalog()
  const mine = useMyGroups(user?.id)
  const { t, lang, num } = useT()
  const [open, setOpen] = useState(null)

  useEffect(() => {
    let active = true
    loadOpenGroups()
      .then((list) => active && setOpen(list))
      .catch(() => active && setOpen([]))
    return () => {
      active = false
    }
  }, [mine.groups.length])

  const myCourses = new Set(mine.groups.map((g) => g.course_id))
  // courses with an open group the student is not in yet
  const counts = new Map()
  for (const g of open || []) if (!myCourses.has(g.course_id)) counts.set(g.course_id, (counts.get(g.course_id) || 0) + 1)
  const courses = [...counts.entries()].map(([id, n]) => ({ course: getCourseById(id), n })).filter((x) => x.course)

  return (
    <>
      <PageHead tight eyebrow={t('groups.eyebrow')} title={t('groups.list.title')} lead={t('groups.list.lead')} />
      <section className="band band--paper gr-page">
        <div className="wrap gr-wrap">
          {mine.status === 'missing' ? (
            <div className="gr-panel">
              <p>{t('groups.missing')}</p>
            </div>
          ) : null}

          <section className="gr-panel" aria-labelledby="gr-list-h">
            <h2 id="gr-list-h" className="gr-h2">{t('groups.list.mine')}</h2>
            {mine.status === 'loading' ? (
              <p className="gr-empty">{t('groups.loading')}</p>
            ) : mine.groups.length === 0 ? (
              <p className="gr-empty">{t('groups.list.none')}</p>
            ) : (
              <ul className="gr-links">
                {mine.groups.map((g) => {
                  const course = getCourseById(g.course_id)
                  if (!course) return null
                  return (
                    <li key={g.id}>
                      <Link to={`/courses/${course.slug}/group`} className="gr-strip">
                        <Users size={17} aria-hidden="true" className="gr-strip-ic" />
                        <span className="gr-strip-main">
                          <span className="gr-strip-k">
                            {groupName(g, lang)} · {course.title}
                          </span>
                          <MilestoneNow group={g} compact />
                        </span>
                        <span className="arw" aria-hidden="true">
                          &rarr;
                        </span>
                      </Link>
                    </li>
                  )
                })}
              </ul>
            )}
          </section>

          <section className="gr-panel" aria-labelledby="gr-code-h">
            <h2 id="gr-code-h" className="gr-h2">{t('groups.code.h2')}</h2>
            <CodeForm />
          </section>

          <section className="gr-panel" aria-labelledby="gr-open-h">
            <h2 id="gr-open-h" className="gr-h2">{t('groups.list.open')}</h2>
            {open === null ? (
              <p className="gr-empty">{t('groups.loading')}</p>
            ) : courses.length === 0 ? (
              <p className="gr-empty">{t('groups.list.openNone')}</p>
            ) : (
              <ul className="gr-links">
                {courses.map(({ course, n }) => (
                  <li key={course.id}>
                    <Link to={`/courses/${course.slug}/group`} className="gr-strip is-empty">
                      <Users size={17} aria-hidden="true" className="gr-strip-ic" />
                      <span className="gr-strip-main">
                        <strong>{course.title}</strong>
                        <span>{t('groups.list.openCount', { count: n, n: num(n) })}</span>
                      </span>
                      <span className="arw" aria-hidden="true">
                        &rarr;
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <p className="gr-back">
            <Link to="/dashboard" className="pt-head-link">
              {t('groups.back.learning')} <span className="arw" aria-hidden="true">&rarr;</span>
            </Link>
            <Link to="/courses" className="pt-head-link">
              {t('groups.back.courses')} <span className="arw" aria-hidden="true">&rarr;</span>
            </Link>
          </p>
        </div>
      </section>
    </>
  )
}

export default Groups
