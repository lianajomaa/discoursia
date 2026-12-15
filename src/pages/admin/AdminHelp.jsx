/**
 * HOW TO USE THIS DASHBOARD  —  /admin/help
 * One short paragraph per everyday job, each with a link to where it is
 * done. The words live in the dictionaries (admin.help.<job>.title/body).
 */

import { Link } from 'react-router-dom'
import { AdminPage } from '../../components/admin/AdminUI'
import { useT } from '../../i18n/index.jsx'

const JOBS = [
  { id: 'addCourse', to: '/admin/courses?new=course' },
  { id: 'addLesson', to: '/admin/courses?new=lesson' },
  { id: 'publish', to: '/admin/courses' },
  { id: 'giveAccess', to: '/admin/students?task=access' },
  { id: 'endAccess', to: '/admin/students' },
  { id: 'messages', to: '/admin/messages' },
  { id: 'plans', to: '/admin/settings/plans' },
  { id: 'email', to: '/admin/settings/site' },
  { id: 'admins', to: '/admin/settings/admins' },
  { id: 'arabic', to: '/admin/courses' },
  { id: 'certificates', to: '/admin/students/certificates' },
  { id: 'groups', to: '/admin/courses/groups' },
]

function AdminHelp() {
  const { t } = useT()
  return (
    <AdminPage title={t('admin.help.title')} lead={t('admin.help.lead')}>
      <ol className="adm-help">
        {JOBS.map((job, i) => (
          <li key={job.id} className="adm-help-item">
            <span className="adm-help-no" aria-hidden="true">
              {String(i + 1).padStart(2, '0')}
            </span>
            <div>
              <h2>{t(`admin.help.${job.id}.title`)}</h2>
              <p>{t(`admin.help.${job.id}.body`)}</p>
              <Link className="adm-textlink" to={job.to}>
                {t('admin.help.go')} <span className="arw" aria-hidden="true">&rarr;</span>
              </Link>
            </div>
          </li>
        ))}
      </ol>
      <p className="adm-foot-note">{t('admin.help.stuck')}</p>
    </AdminPage>
  )
}

export default AdminHelp
