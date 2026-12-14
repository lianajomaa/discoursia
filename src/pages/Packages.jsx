/**
 * PACKAGES  —  /packages
 *
 * The full comparison. The home and course pages show the same cards in
 * their compact form; this page lists everything each one includes.
 */

import { Link } from 'react-router-dom'
import { ArrowUpRight, Award, Building2, ShieldCheck } from 'lucide-react'
import { useCatalog } from '../context/CatalogContext'
import { useT } from '../i18n/index.jsx'
import PageHead from '../components/academy/PageHead'
import Reveal from '../components/academy/Reveal'
import SectionHead from '../components/academy/SectionHead'
import Tier from '../components/academy/Tier'

const notes = [
  {
    icon: ShieldCheck,
    key: 'info.packages.note.free',
    to: '/checkout/free',
  },
  {
    icon: Award,
    key: 'info.packages.note.cert',
    to: '/courses',
  },
  {
    icon: Building2,
    key: 'info.packages.note.teams',
    to: '/contact?topic=organisations',
  },
]

function Packages() {
  const { plans, institutions } = useCatalog()
  const { t, tr } = useT()
  const em = (key) => ({ em: <em>{t(key)}</em> })
  return (
    <>
      <PageHead
        eyebrow={t('info.packages.eyebrow')}
        title={<>{tr('info.packages.title', em('info.packages.titleEm'))}</>}
        lead={t('info.packages.lead')}
      />

      <section className="band band--surface">
        <div className="wrap">
          <SectionHead
            no="01"
            label={t('info.packages.s1.label')}
            title={<>{tr('info.packages.s1.title', em('info.packages.s1.titleEm'))}</>}
            lead={t('info.packages.s1.lead')}
          />

          <div className="tiers">
            {plans.map((plan, i) => (
              <Tier key={plan.id} plan={plan} delay={i * 90} />
            ))}
          </div>

          <Reveal>
            <div className="b2b" style={{ marginTop: '44px' }}>
              <div>
                <h3>{institutions.title}</h3>
                <p>{institutions.description}</p>
              </div>
              <Link className="btn btn--solid" to="/contact?topic=organisations">
                {institutions.cta}<span className="arw">&rarr;</span>
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* the questions people actually ask before paying */}
      <section className="band band--paper">
        <div className="wrap">
          <SectionHead
            no="02"
            label={t('info.packages.s2.label')}
            title={<>{tr('info.packages.s2.title', em('info.packages.s2.titleEm'))}</>}
            lead={t('info.packages.s2.lead')}
          />

          <div className="pillars">
            {notes.map((note, i) => (
              <Reveal key={note.key} delay={i * 90} className="fill">
                <Link to={note.to} className="xcard pillar">
                  <div className="top">
                    <span className="ic">
                      <note.icon size={21} aria-hidden="true" />
                    </span>
                    <span className="orb" aria-hidden="true">
                      <ArrowUpRight size={16} />
                    </span>
                  </div>
                  <h3>{t(`${note.key}.title`)}</h3>
                  <p>{t(`${note.key}.text`)}</p>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}

export default Packages
