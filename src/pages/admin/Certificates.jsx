/**
 * CERTIFICATES  —  /admin/students/certificates (a tab of Students)
 * Every certificate issued, newest first: who, which course, when, and its
 * number with a link to the public check page (/verify/:serial).
 * Withdrawing or restoring one is done on the student's own page.
 */

import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { must, shortDate, useAdminQuery } from '../../lib/admin'
import { AdminPage, Card, Empty, Query, Status } from '../../components/admin/AdminUI'
import { StudentsTabs } from './Students'
import { useT } from '../../i18n/index.jsx'

const LIMIT = 1000

function Certificates() {
  const { t, num } = useT()
  const [search, setSearch] = useState('')
  const query = useAdminQuery('certificates', async () =>
    must(await supabase.from('certificates').select('*').order('issued_at', { ascending: false }).limit(LIMIT))
  )

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase()
    const list = query.data || []
    if (!q) return list
    return list.filter((c) => [c.learner_name, c.course_title, c.serial].some((v) => String(v || '').toLowerCase().includes(q)))
  }, [query.data, search])

  return (
    <AdminPage title={t('admin.nav.students')} lead={t('admin.certs.lead')}>
      <StudentsTabs />
      <Card>
        <div className="adm-toolbar">
          <input
            type="search"
            className="adm-search"
            placeholder={t('admin.certs.search')}
            aria-label={t('admin.certs.searchLabel')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Query query={query} label={t('admin.certs.loading')}>
          {(all) =>
            rows.length === 0 ? (
              <Empty>{all.length === 0 ? t('admin.certs.empty') : t('admin.certs.emptySearch')}</Empty>
            ) : (
              <>
                <ul className="adm-rows is-plain">
                  {rows.map((c) => (
                    <li key={c.id}>
                      <span className="main">
                        <strong>
                          <Link to={`/admin/students/${c.user_id}`} className="adm-title-link">
                            {c.learner_name}
                          </Link>
                          {c.revoked_at ? <Status value="failed">{t('admin.student.certs.withdrawn')}</Status> : null}
                        </strong>
                        <span>{c.course_title}</span>
                      </span>
                      <span className="meta">
                        {shortDate(c.issued_at)}
                        <br />
                        <Link
                          to={`/verify/${c.serial}`}
                          target="_blank"
                          rel="noreferrer"
                          className="adm-mono"
                          dir="ltr"
                          title={t('admin.certs.check')}
                        >
                          {c.serial}
                        </Link>
                      </span>
                    </li>
                  ))}
                </ul>
                <p className="adm-foot-note">
                  {t('admin.certs.showing', { shown: num(rows.length), total: num(all.length) })}
                </p>
              </>
            )
          }
        </Query>
      </Card>
    </AdminPage>
  )
}

export default Certificates
