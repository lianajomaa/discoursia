/**
 * HELP  —  /help  (in the signed-in menu and the phone bar; part 9)
 *
 * Short answers to the common questions, grouped: account, plan, lessons
 * and knowledge checks, certificate, Arabic. Each answer points to the
 * place where the thing is done. It ends with a way to reach the team, so
 * it is never a dead end. Part 10 adds the message form ("Message the
 * Discoursia team") and "My messages" under the answers (src/components/
 * help/HelpMessages.jsx): signed-in students only; a visitor keeps the
 * answers and the way to the Contact page (or to sign in).
 * /help?lesson=<lesson uuid>#message opens the form with that lesson
 * attached ("Ask about this lesson" in the lesson's side panel);
 * ?topic=plan (or another topic) picks the topic.
 */

import { useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ChevronDown } from 'lucide-react'
import PageHead from '../components/academy/PageHead'
import HelpMessages from '../components/help/HelpMessages'
import { useAuth } from '../context/AuthContext'
import { useHelpUnread } from '../lib/help'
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
  const { t, tr } = useT()
  const { user } = useAuth()
  const { pathname, hash } = useLocation()
  const unread = useHelpUnread(user?.id, pathname)

  // #message and #my-messages (from the lesson panel, the dot, the menu)
  useEffect(() => {
    if (!hash) return undefined
    const id = window.setTimeout(() => {
      const target = document.getElementById(hash.slice(1))
      if (!target) return
      const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
      target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
    }, 120)
    return () => window.clearTimeout(id)
  }, [hash, user])

  return (
    <>
      <PageHead tight eyebrow={t('flow.help.eyebrow')} title={t('flow.help.title')} lead={t('flow.help.lead')} />
      <section className="band band--paper fl-help">
        <div className="wrap">
          {/* a reply is waiting: say so first, with the way to it */}
          {user && unread > 0 ? (
            <p className="hp-alert" role="status">
              <span className="hp-dot" aria-hidden="true" />
              <span>{t('help.top.reply')}</span>
              <a href="#my-messages" className="pt-head-link">
                {t('help.top.read')} <span className="arw" aria-hidden="true">&rarr;</span>
              </a>
            </p>
          ) : null}
          <nav className="fl-help-jump" aria-label={t('flow.help.topics')}>
            {TOPICS.map((topic) => (
              <a key={topic.id} href={`#help-${topic.id}`}>
                {t(`flow.help.${topic.id}.h2`)}
              </a>
            ))}
            {user ? (
              <>
                <a href="#message" className="hp-jump-main">{t('help.jump.message')}</a>
                <a href="#my-messages">{t('help.jump.mine')}</a>
              </>
            ) : null}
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

          {/* never a dead end: a student writes to the team right here;
              a visitor goes to the Contact page, or signs in */}
          {user ? (
            <HelpMessages userId={user.id} />
          ) : (
            <div className="fl-help-more">
              <div>
                <h2>{t('flow.help.more.h2')}</h2>
                <p>{t('flow.help.more.text')}</p>
                <p className="hp-visitor">
                  {tr('help.visitor.signin', {
                    link: <Link to={`/signin?next=${encodeURIComponent('/help#message')}`}>{t('help.visitor.signinLink')}</Link>,
                  })}
                </p>
              </div>
              <Link to="/contact" className="btn btn--solid">
                {t('flow.help.more.cta')}
                <span className="arw" aria-hidden="true">&rarr;</span>
              </Link>
            </div>
          )}
        </div>
      </section>
    </>
  )
}

export default Help
