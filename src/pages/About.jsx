/**
 * ABOUT  —  /about
 *
 * Short banner, three numbered sections, a quote, the close. Same structure
 * and the same card behaviour as every other page.
 */

import { Link } from 'react-router-dom'
import {
  ArrowRight, ArrowUpRight, Award, MessagesSquare, Scale, Search, Target, Timer, Users,
} from 'lucide-react'
import PageHead from '../components/academy/PageHead'
import Reveal from '../components/academy/Reveal'
import SectionHead from '../components/academy/SectionHead'
import markWhite from '../assets/mark-white.png'
import { useT } from '../i18n/index.jsx'

const pillars = [
  { icon: Search, id: 'research', to: '/courses/academic-research-writing' },
  { icon: Scale, id: 'judgement', to: '/courses' },
  { icon: MessagesSquare, id: 'communication', to: '/professionals' },
]

const beliefs = [
  { icon: Target, id: 'practical', to: '/courses' },
  { icon: Timer, id: 'short', to: '/courses' },
  { icon: Users, id: 'human', to: '/students' },
  { icon: Award, id: 'quality', to: '/packages' },
]

function About() {
  const { t, tr } = useT()
  return (
    <>
      <PageHead
        eyebrow={t('site.nav.about')}
        title={tr('site.about.title', { em: <em>{t('site.about.titleEm')}</em> })}
        lead={t('site.about.lead')}
      />

      <section className="band band--surface">
        <div className="wrap">
          <SectionHead
            no="01"
            label={t('site.idea.label')}
            title={tr('site.idea.title', { em: <em>{t('site.idea.titleEm')}</em> })}
            lead={t('site.idea.lead')}
          />

          <div className="pillars">
            {pillars.map((pillar, i) => (
              <Reveal key={pillar.id} delay={i * 90} className="fill">
                <Link to={pillar.to} className="xcard pillar">
                  <div className="top">
                    <span className="ic">
                      <pillar.icon size={21} aria-hidden="true" />
                    </span>
                    <span className="orb" aria-hidden="true">
                      <ArrowUpRight size={16} />
                    </span>
                  </div>
                  <h3>{t(`site.pillar.${pillar.id}.title`)}</h3>
                  <p>{t(`site.pillar.${pillar.id}.text`)}</p>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="band band--paper">
        <div className="wrap">
          <SectionHead
            no="02"
            label={t('site.about.beliefs.label')}
            to="/courses"
            go={t('site.about.beliefs.go')}
            title={tr('site.about.beliefs.title', { em: <em>{t('site.about.beliefs.titleEm')}</em> })}
            lead={t('site.about.beliefs.lead')}
          />

          <div className="pillars pillars--4">
            {beliefs.map((belief, i) => (
              <Reveal key={belief.id} delay={i * 80} className="fill">
                <Link to={belief.to} className="xcard pillar">
                  <div className="top">
                    <span className="ic">
                      <belief.icon size={21} aria-hidden="true" />
                    </span>
                    <span className="orb" aria-hidden="true">
                      <ArrowUpRight size={16} />
                    </span>
                  </div>
                  <h3>{t(`site.about.belief.${belief.id}.title`)}</h3>
                  <p>{t(`site.about.belief.${belief.id}.text`)}</p>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="band band--surface">
        <div className="wrap">
          <SectionHead
            no="03"
            label={t('site.about.mv.label')}
            title={tr('site.about.mv.title', { em: <em>{t('site.about.mv.titleEm')}</em> })}
            lead={t('site.about.mv.lead')}
          />

          <div className="duo">
            <Reveal className="fill">
              <Link to="/courses" className="xcard">
                <span className="k">{t('site.about.mission.k')}</span>
                <h3>{t('site.about.mission.title')}</h3>
                <p>{t('site.about.mission.text')}</p>
                <span className="more">
                  {t('site.cta.seeTheCourses')}
                  <span className="orb" aria-hidden="true">
                    <ArrowRight size={16} />
                  </span>
                </span>
              </Link>
            </Reveal>
            <Reveal className="fill" delay={110}>
              <Link to="/contact" className="xcard">
                <span className="k">{t('site.about.vision.k')}</span>
                <h3>{t('site.about.vision.title')}</h3>
                <p>{t('site.about.vision.text')}</p>
                <span className="more">
                  {t('site.about.vision.more')}
                  <span className="orb" aria-hidden="true">
                    <ArrowRight size={16} />
                  </span>
                </span>
              </Link>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="closing">
        <div className="glow" aria-hidden="true" />
        <div className="wrap">
          <img src={markWhite} alt="" aria-hidden="true" />
          <h2>
            {tr('site.about.close.title', { em: <em>{t('site.about.close.titleEm')}</em> })}
          </h2>
          <p>{t('site.about.close.text')}</p>
          <div className="actions">
            <Link className="btn btn--light" to="/courses">
              {t('site.cta.browseCourses')}<span className="arw">&rarr;</span>
            </Link>
            <Link className="btn btn--outline-light" to="/contact">
              {t('site.cta.talk')}
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}

export default About
