/**
 * CONTACT  —  /contact
 *
 * A mailto link rather than a form, deliberately: a form needs a server to
 * send the message, and there isn't one yet. A form that silently discarded
 * enquiries would be worse than no form.
 *
 * Swap in a real form once the backend exists.
 *
 * The email and LinkedIn link come from Site settings in the admin
 * dashboard; the values below are used until those have loaded.
 */

// lucide dropped brand icons, so LinkedIn uses the generic external-link mark
import { Link } from 'react-router-dom'
import { ArrowUpRight, ExternalLink, Mail } from 'lucide-react'
import PageHead from '../components/academy/PageHead'
import Reveal from '../components/academy/Reveal'
import SectionHead from '../components/academy/SectionHead'
import { useCatalog } from '../context/CatalogContext'
import { useT } from '../i18n/index.jsx'

const DEFAULT_EMAIL = 'janamsaab15@gmail.com'
const DEFAULT_LINKEDIN = 'https://www.linkedin.com/in/jana-saab/'

function Contact() {
  const { settings } = useCatalog()
  const { t, tr } = useT()
  const EMAIL = settings.contact_email || DEFAULT_EMAIL
  const LINKEDIN = settings.social_links?.linkedin || DEFAULT_LINKEDIN
  return (
    <>
      <PageHead
        eyebrow={t('info.contact.eyebrow')}
        title={<>{tr('info.contact.title', { em: <em>{t('info.contact.titleEm')}</em> })}</>}
        lead={t('info.contact.lead')}
      />

      <section className="band band--surface">
        <div className="wrap">
          <SectionHead
            no="01"
            label={t('info.contact.s1.label')}
            title={<>{tr('info.contact.s1.title', { em: <em>{t('info.contact.s1.titleEm')}</em> })}</>}
            lead={t('info.contact.s1.lead')}
          />

          <div className="reach">
            <Reveal className="fill">
              <a className="xcard" href={`mailto:${EMAIL}`}>
                <div className="top">
                  <span className="ic">
                    <Mail size={21} aria-hidden="true" />
                  </span>
                  <span className="orb" aria-hidden="true">
                    <ArrowUpRight size={16} />
                  </span>
                </div>
                <div className="k">{t('info.contact.email')}</div>
                <div className="v">{EMAIL}</div>
                <p className="s">{t('info.contact.emailSub')}</p>
              </a>
            </Reveal>

            <Reveal className="fill" delay={110}>
              <a
                className="xcard"
                href={LINKEDIN}
                target="_blank"
                rel="noopener noreferrer"
              >
                <div className="top">
                  <span className="ic">
                    <ExternalLink size={21} aria-hidden="true" />
                  </span>
                  <span className="orb" aria-hidden="true">
                    <ArrowUpRight size={16} />
                  </span>
                </div>
                <div className="k">{t('info.contact.linkedin')}</div>
                <div className="v">{t('info.contact.linkedinCta')}</div>
                <p className="s">{t('info.contact.linkedinSub')}</p>
              </a>
            </Reveal>
          </div>

          <Reveal>
            <div className="b2b" style={{ marginTop: '18px' }}>
              <div>
                <h3>{t('info.contact.teams.title')}</h3>
                <p>{t('info.contact.teams.text')}</p>
              </div>
              <Link className="btn btn--solid" to="/packages">
                {t('info.contact.teams.cta')}<span className="arw">&rarr;</span>
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  )
}

export default Contact
