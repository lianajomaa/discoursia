/**
 * HOW EVERY COURSE WORKS — the strip of four steps and the certificate
 * (Watch, Practice, Check, Apply). On the home page the whole strip is a
 * link to the courses (`to`); on the course page it is plain (part 8).
 */

import { Fragment } from 'react'
import { Link } from 'react-router-dom'
import { Check } from 'lucide-react'
import { useT } from '../../i18n/index.jsx'

const steps = [
  { n: '01', id: 'watch' },
  { n: '02', id: 'practice' },
  { n: '03', id: 'check' },
  { n: '04', id: 'apply' },
]

function HowItWorks({ to, className = '' }) {
  const { t } = useT()
  const inner = (
    <div className="wrap">
      <div className="how-lb">{t('site.home.how.label')}</div>
      <div className="how-steps">
        {/* kept flat (a Fragment, no wrapper): the reveal order is driven by
            each node's position among its siblings */}
        {steps.map((step, i) => (
          <Fragment key={step.n}>
            <div className="hs">
              <span className="dot">{step.n}</span>
              <div className="tx">
                <h4>{t(`site.home.step.${step.id}`)}</h4>
                <p>{t(`site.home.step.${step.id}Short`)}</p>
              </div>
            </div>
            <span className={`hl l${i + 1}`} aria-hidden="true" />
          </Fragment>
        ))}
        <div className="hs hs--cert">
          <span className="dot">
            <Check size={15} aria-hidden="true" />
          </span>
          <div className="tx">
            <h4>{t('site.home.how.cert')}</h4>
            <p>{t('site.home.how.certShort')}</p>
          </div>
        </div>
      </div>
    </div>
  )
  if (to) {
    return (
      <Link className={`how ${className}`} to={to} aria-label={t('site.home.how.aria')}>
        {inner}
      </Link>
    )
  }
  return <section className={`how how--plain ${className}`}>{inner}</section>
}

export default HowItWorks
