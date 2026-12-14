/**
 * HOMEPAGE  —  /
 *
 * A short landing page: a glimpse of each part of the business, and a way
 * through to the page that holds the rest. Courses and the full "inside every
 * course" list live on their own pages now, not here.
 *
 * Rules this page follows:
 *   · the banner is short — the first section is visible without scrolling
 *   · one idea per section, said once
 *   · everything that looks clickable is, and goes to its own page
 *   · navy appears at the top and at the close, and inside one panel
 *
 * The words live in src/i18n/en/site.js and src/i18n/ar/site.js; the lists
 * below hold their keys.
 */

import { Fragment } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight, ArrowUpRight, Briefcase, Building2, Check, Globe,
  GraduationCap, MessagesSquare, Scale, Search, Sparkles,
} from 'lucide-react'
import markWhite from '../assets/mark-white.png'
import Explorer from '../components/academy/Explorer'
import Reveal from '../components/academy/Reveal'
import Rotator from '../components/academy/Rotator'
import SectionHead from '../components/academy/SectionHead'
import { useT } from '../i18n/index.jsx'

const outcomeKeys = ['site.home.outcome1', 'site.home.outcome2', 'site.home.outcome3', 'site.home.outcome4']

const steps = [
  { n: '01', id: 'watch' },
  { n: '02', id: 'practice' },
  { n: '03', id: 'check' },
  { n: '04', id: 'apply' },
]

const pillars = [
  { icon: Search, id: 'research' },
  { icon: Scale, id: 'judgement' },
  { icon: MessagesSquare, id: 'communication' },
]

const disciplines = [
  { icon: Sparkles, id: 'ai', to: '/courses/prompt-engineering', ctaKey: 'site.home.disc.ctaCourse' },
  { icon: Search, id: 'research', to: '/courses/academic-research-writing', ctaKey: 'site.home.disc.ctaCourse' },
  { icon: MessagesSquare, id: 'communication', to: '/professionals', ctaKey: 'site.home.disc.ctaProfessionals' },
  { icon: Globe, id: 'digital', to: '/about', ctaKey: 'site.home.disc.ctaApproach' },
  { icon: Building2, id: 'corporate', to: '/contact?topic=organisations', ctaKey: 'site.cta.talk' },
]

const audiences = [
  { icon: GraduationCap, id: 'students', to: '/students' },
  { icon: Briefcase, id: 'professionals', to: '/professionals' },
]

const tickerKeys = [
  'site.home.ticker1', 'site.home.ticker2', 'site.home.ticker3', 'site.home.ticker4',
  'site.home.ticker5', 'site.home.ticker6', 'site.home.ticker7',
  'site.home.ticker8', 'site.home.ticker9',
]

function Home() {
  const { t, tr } = useT()
  const outcomes = outcomeKeys.map((key) => t(key))
  const ticker = tickerKeys.map((key) => t(key))
  const explorerItems = disciplines.map((d) => ({
    icon: d.icon,
    title: t(`site.home.disc.${d.id}.title`),
    text: t(`site.home.disc.${d.id}.text`),
    to: d.to,
    cta: t(d.ctaKey),
  }))

  return (
    <>
      {/* ---------------- HERO ---------------- */}
      <section className="hero">
        <div className="glow" aria-hidden="true" />
        <div className="wrap">
          <div className="kicker rise d1">{t('site.home.hero.kicker')}</div>

          {/* three spans: one line on a desktop, one sentence per line on a phone */}
          <h1>
            <span>{t('site.home.hero.line1')}</span>{' '}
            <span>
              <em>{t('site.home.hero.line2')}</em>
            </span>{' '}
            <span>{t('site.home.hero.line3')}</span>
          </h1>

          <p className="tagline rise d3">{t('site.home.hero.tagline')}</p>
          <p className="tagsub rise d3">
            {t('site.home.hero.tagsub')}
          </p>

          <div className="rise d4">
            <Rotator lines={outcomes} />
          </div>

          <div className="actions rise d4">
            <Link className="btn btn--light" to="/courses">
              {t('site.home.hero.explore')}<span className="arw">&rarr;</span>
            </Link>
            <Link className="btn btn--outline-light" to="/packages">
              {t('site.cta.seePackages')}
            </Link>
          </div>
        </div>
      </section>

      {/* ---------------- TICKER ---------------- */}
      <div className="ticker" aria-hidden="true">
        <div className="ticker-row">
          {[...ticker, ...ticker].map((item, i) => (
            <span key={i}>{item}</span>
          ))}
        </div>
      </div>

      {/* ---------------- HOW EVERY COURSE WORKS ---------------- */}
      <Link className="how" to="/courses" aria-label={t('site.home.how.aria')}>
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
      </Link>

      {/* ---------------- 01 THE IDEA ---------------- */}
      <section className="band band--paper">
        <div className="wrap">
          <SectionHead
            no="01"
            label={t('site.idea.label')}
            to="/about"
            go={t('site.home.idea.go')}
            title={tr('site.idea.title', { em: <em>{t('site.idea.titleEm')}</em> })}
            lead={t('site.idea.lead')}
          />

          <div className="pillars">
            {pillars.map((pillar, i) => (
              <Reveal key={pillar.id} delay={i * 90} className="fill">
                <Link to="/about" className="xcard pillar">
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

      {/* ---------------- 02 DISCIPLINES ---------------- */}
      <section className="band band--surface">
        <div className="wrap">
          <SectionHead
            no="02"
            label={t('site.home.disc.label')}
            to="/courses"
            go={t('site.home.disc.go')}
            title={tr('site.home.disc.heading', { em: <em>{t('site.home.disc.headingEm')}</em> })}
            lead={t('site.home.disc.lead')}
          />

          <Reveal>
            <Explorer items={explorerItems} />
          </Reveal>
        </div>
      </section>

      {/* ---------------- 03 WHO IT IS FOR ---------------- */}
      <section className="band band--paper">
        <div className="wrap">
          <SectionHead
            no="03"
            label={t('site.home.who.label')}
            title={tr('site.home.who.title', { em: <em>{t('site.home.who.titleEm')}</em> })}
            lead={t('site.home.who.lead')}
          />

          <div className="aud">
            {audiences.map((audience, i) => (
              <Reveal key={audience.id} delay={i * 110} className="fill">
                <Link to={audience.to}>
                  <div className="top">
                    <span className="tag">{t(`site.audience.${audience.id}`)}</span>
                    <span className="ic">
                      <audience.icon size={21} aria-hidden="true" />
                    </span>
                  </div>
                  <h3>{t(`site.aud.${audience.id}.title`)}</h3>
                  <p>{t(`site.aud.${audience.id}.text`)}</p>
                  <span className="more">
                    {t(`site.aud.${audience.id}.cta`)}
                    <span className="orb" aria-hidden="true">
                      <ArrowRight size={16} />
                    </span>
                  </span>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- 04 OUR THINKING ---------------- */}
      <section className="band band--surface">
        <div className="wrap">
          <Reveal className="quote">
            <span className="mark" aria-hidden="true">&ldquo;</span>
            <blockquote>
              {tr('site.home.quote.text', { em: <em>{t('site.home.quote.em')}</em> })}
            </blockquote>
            <p className="sub">
              {t('site.home.quote.sub')}
            </p>
            <Link className="link" to="/about">
              {t('site.home.quote.link')}
              <span className="orb" aria-hidden="true">
                <ArrowRight size={16} />
              </span>
            </Link>
          </Reveal>
        </div>
      </section>

      {/* ---------------- CLOSING ---------------- */}
      <section className="closing">
        <div className="glow" aria-hidden="true" />
        <div className="wrap">
          <img src={markWhite} alt="" aria-hidden="true" />
          <h2>
            {tr('site.home.close.title', { em: <em>{t('site.home.close.titleEm')}</em> })}
          </h2>
          <p>{t('site.home.close.text')}</p>
          <div className="actions">
            <Link className="btn btn--light" to="/courses">
              {t('site.home.close.start')}<span className="arw">&rarr;</span>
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

export default Home
