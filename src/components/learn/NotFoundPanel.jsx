/** A missing lesson, exercise, assessment or certificate: say so, offer a way on. */

import { Link } from 'react-router-dom'
import { useT } from '../../i18n/index.jsx'

function NotFoundPanel({ title, text, to = '/courses', cta }) {
  const { t } = useT()
  return (
    <section className="band band--paper">
      <div className="wrap">
        <div className="pt-empty learn-missing">
          <div>
            <strong>{title}</strong>
            <p>{text}</p>
            <Link to={to} className="btn btn--solid">
              {cta || t('learn.missing.browse')}
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}

export default NotFoundPanel
