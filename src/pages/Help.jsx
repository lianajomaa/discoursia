/**
 * HELP  —  /help  (in the signed-in menu and the phone bar; part 9)
 *
 * Short answers to the common questions, grouped: account, plan, lessons
 * and knowledge checks, certificate, Arabic. Each answer points to the
 * place where the thing is done. It ends with a way to reach the team, so
 * it is never a dead end. Part 10 adds the message form ("Message the
 * Discoursia team") and "My messages" under the answers.
 * Open to everyone: a visitor who lands here still gets answers.
 */

import { Link } from 'react-router-dom'
import { ChevronDown } from 'lucide-react'
import PageHead from '../components/academy/PageHead'
import { useAuth } from '../context/AuthContext'
import { useT } from '../i18n/index.jsx'

// question / answer keys in src/i18n/*/flow.js, with the place to go
const TOPICS = [
  {
    id: 'account',
    items: [
      { id: 'details', to: '/account', member: true },
      { id: 'password', to: '/forgot-password' },
    ],
  },
  {
    id: 'plan',
    items: [
      { id: 'what', to: '/account#plan', member: true },
      { id: 'get', to: '/packages' },
    ],
  },
  {
    id: 'lessons',
    items: [{ id: 'steps' }, { id: 'checks' }, { id: 'retry' }, { id: 'notes' }, { id: 'final' }],
  },
  {
    id: 'cert',
    items: [
      { id: 'how', to: '/account#certificates', member: true },
      { id: 'check' },
    ],
  },
  {
    id: 'arabic',
    items: [{ id: 'switch', to: '/account', member: true }, { id: 'missing' }],
  },
]

function Help() {
  const { t } = useT()
  const { user } = useAuth()

  return (
    <>
      <PageHead tight eyebrow={t('flow.help.eyebrow')} title={t('flow.help.title')} lead={t('flow.help.lead')} />
      <section className="band band--paper fl-help">
        <div className="wrap">
          <nav className="fl-help-jump" aria-label={t('flow.help.topics')}>
            {TOPICS.map((topic) => (
              <a key={topic.id} href={`#help-${topic.id}`}>
                {t(`flow.help.${topic.id}.h2`)}
              </a>
            ))}
          </nav>

          {TOPICS.map((topic) => (
            <section key={topic.id} id={`help-${topic.id}`} className="fl-help-topic" aria-labelledby={`help-${topic.id}-h`}>
              <h2 id={`help-${topic.id}-h`}>{t(`flow.help.${topic.id}.h2`)}</h2>
              <div className="vz-faq-list">
                {topic.items.map((item) => {
                  const base = `flow.help.${topic.id}.${item.id}`
                  // links to personal pages only for someone signed in
                  const link = item.to && (!item.member || user) ? item.to : null
                  return (
                    <details key={item.id} className="vz-q">
                      <summary>
                        <span>{t(`${base}.q`)}</span>
                        <ChevronDown size={18} aria-hidden="true" />
                      </summary>
                      <p>{t(`${base}.a`)}</p>
                      {link ? (
                        <p className="fl-help-go">
                          <Link to={link} className="pt-head-link">
                            {t(`${base}.go`)} <span className="arw" aria-hidden="true">&rarr;</span>
                          </Link>
                        </p>
                      ) : null}
                    </details>
                  )
                })}
              </div>
            </section>
          ))}

          {/* never a dead end: the team is one click away (part 10 adds the form here) */}
          <div className="fl-help-more">
            <div>
              <h2>{t('flow.help.more.h2')}</h2>
              <p>{t('flow.help.more.text')}</p>
            </div>
            <Link to="/contact" className="btn btn--solid">
              {t('flow.help.more.cta')}
              <span className="arw" aria-hidden="true">&rarr;</span>
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}

export default Help
