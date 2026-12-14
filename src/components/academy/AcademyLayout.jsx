/**
 * SITE LAYOUT — header, mobile menu, footer.
 *
 * Styling comes from the design system in index.css (.site-header, .nav,
 * .menu-btn, .mobile-nav, .site-footer), so this file carries structure and
 * behaviour only.
 */

import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'

import { useAuth } from '../../context/AuthContext'
import { useProgress } from '../../context/ProgressContext'
import { useCatalog } from '../../context/CatalogContext'
import AccountMenu, { displayName } from './AccountMenu'
import LanguageSwitch from '../LanguageSwitch'
import { useT } from '../../i18n/index.jsx'

import markWhite from '../../assets/mark-white.png'
import wordWhite from '../../assets/wordmark-white.png'

// Signed-out visitors: the marketing links.
const links = [
  { nameKey: 'site.nav.home', path: '/', end: true },
  { nameKey: 'site.nav.about', path: '/about' },
  { nameKey: 'site.nav.students', path: '/students' },
  { nameKey: 'site.nav.professionals', path: '/professionals' },
  { nameKey: 'site.nav.courses', path: '/courses' },
  { nameKey: 'site.nav.packages', path: '/packages' },
]

// Signed in: a short header (Home first). The other pages live in the footer.
const memberLinks = [
  { nameKey: 'site.nav.home', path: '/', end: true },
  { nameKey: 'site.nav.courses', path: '/courses' },
  { nameKey: 'site.nav.myLearning', path: '/dashboard' },
]

// The footer carries every page, for everyone.
const footerColumns = [
  {
    headingKey: 'site.footer.learn',
    items: [
      { nameKey: 'site.nav.courses', path: '/courses' },
      { nameKey: 'site.nav.students', path: '/students' },
      { nameKey: 'site.nav.professionals', path: '/professionals' },
      { nameKey: 'site.nav.packages', path: '/packages' },
    ],
  },
  {
    headingKey: 'site.footer.company',
    items: [
      { nameKey: 'site.nav.home', path: '/' },
      { nameKey: 'site.nav.about', path: '/about' },
      { nameKey: 'site.nav.contact', path: '/contact' },
    ],
  },
]

function Brand({ onClick }) {
  const { t } = useT()
  return (
    <Link to="/" className="brand" onClick={onClick} aria-label={t('site.nav.homeAria')}>
      <img className="mark" src={markWhite} alt="" />
      <img className="word" src={wordWhite} alt="Discoursia.ai" />
    </Link>
  )
}

function SiteLayout() {
  const { pathname } = useLocation()
  // The phone menu belongs to the page it was opened on, so moving to
  // another page closes it without an effect.
  const [menuAt, setMenuAt] = useState(null)
  const menuOpen = menuAt === pathname
  const setMenuOpen = (open) => setMenuAt(open ? pathname : null)
  const navigate = useNavigate()
  const { configured, user, profile, isAdmin, signOut } = useAuth()
  const { syncError, clearSyncError } = useProgress()
  const { settings } = useCatalog()
  const { t } = useT()
  // from Site settings in the admin dashboard
  const linkedin = settings.social_links?.linkedin || 'https://www.linkedin.com/in/jana-saab/'
  const navLinks = user ? memberLinks : links

  // "Sign in" brings people back to the page they were on.
  const signInPath =
    pathname === '/' || pathname.startsWith('/signin') || pathname.startsWith('/signup')
      ? '/signin'
      : `/signin?next=${encodeURIComponent(pathname)}`

  async function onMobileSignOut() {
    setMenuOpen(false)
    await signOut()
    navigate('/')
  }

  // Return to the top whenever the route changes.
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  // Escape closes it; widening past the breakpoint closes it too, so the
  // panel can't be left open behind the desktop nav.
  useEffect(() => {
    if (!menuOpen) return

    const onKey = (event) => {
      if (event.key === 'Escape') setMenuAt(null)
    }
    const onResize = () => {
      if (window.innerWidth > 880) setMenuAt(null)
    }

    document.addEventListener('keydown', onKey)
    window.addEventListener('resize', onResize)
    return () => {
      document.removeEventListener('keydown', onKey)
      window.removeEventListener('resize', onResize)
    }
  }, [menuOpen])

  return (
    <>
      <header className={user ? 'site-header is-member' : 'site-header'}>
        <div className="wrap">
          <Brand onClick={() => setMenuOpen(false)} />

          <nav className="nav" aria-label={t('site.nav.main')}>
            {navLinks.map((link) => (
              <NavLink
                key={link.path}
                to={link.path}
                end={link.end}
                aria-current={undefined}
                className={({ isActive }) => (isActive ? 'is-active' : undefined)}
              >
                {t(link.nameKey)}
              </NavLink>
            ))}
          </nav>

          <div className="head-actions">
            <LanguageSwitch tone="dark" className="head-lang" />
            {user ? (
              <>
                {isAdmin ? (
                  <Link className="btn btn--outline-light btn--sm head-admin" to="/admin">
                    {t('site.nav.adminDashboard')}
                  </Link>
                ) : null}
                <AccountMenu />
              </>
            ) : (
              <>
                {configured ? (
                  <Link className="head-link" to={signInPath}>
                    {t('site.nav.signIn')}
                  </Link>
                ) : null}
                <Link className="btn btn--light btn--sm" to="/packages">
                  {t('site.nav.getStarted')}<span className="arw">&rarr;</span>
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            className="menu-btn"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            aria-label={menuOpen ? t('site.nav.closeMenu') : t('site.nav.openMenu')}
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <span /><span /><span />
          </button>
        </div>

        {menuOpen && (
          <nav className="mobile-nav" id="mobile-nav" aria-label={t('site.nav.main')}>
            <div className="wrap">
              <LanguageSwitch tone="dark" className="m-lang" />
              {user ? (
                <>
                  <div className="m-who">{t('site.nav.signedInAs', { name: displayName(profile, user) })}</div>
                  {memberLinks.map((link) => (
                    <Link key={link.path} className="m-link" to={link.path}>
                      {t(link.nameKey)}
                      <span className="chev">&rarr;</span>
                    </Link>
                  ))}
                  <Link className="m-link" to="/account">
                    {t('site.nav.account')}
                    <span className="chev">&rarr;</span>
                  </Link>
                  <button type="button" className="m-link" onClick={onMobileSignOut}>
                    {t('site.nav.signOut')}
                  </button>
                  {isAdmin ? (
                    <Link className="btn btn--light" to="/admin">
                      {t('site.nav.adminDashboard')}<span className="arw">&rarr;</span>
                    </Link>
                  ) : null}
                </>
              ) : (
                <>
                  {links.map((link) => (
                    <Link key={link.path} className="m-link" to={link.path}>
                      {t(link.nameKey)}
                      <span className="chev">&rarr;</span>
                    </Link>
                  ))}
                  {configured ? (
                    <Link className="m-link" to={signInPath}>
                      {t('site.nav.signIn')}
                      <span className="chev">&rarr;</span>
                    </Link>
                  ) : null}
                  <Link className="btn btn--light" to="/packages">
                    {t('site.nav.getStarted')}<span className="arw">&rarr;</span>
                  </Link>
                </>
              )}
            </div>
          </nav>
        )}
      </header>

      <main>
        <Outlet />
      </main>

      {syncError ? (
        <div className="toast" role="alert">
          <span>{syncError}</span>
          <button type="button" onClick={clearSyncError} aria-label={t('site.toast.dismiss')}>
            &times;
          </button>
        </div>
      ) : null}

      <footer className="site-footer">
        <div className="wrap">
          <div className="foot-top">
            <div>
              <img src={wordWhite} alt="Discoursia.ai" style={{ height: '19px', width: 'auto' }} />
              <p style={{ marginTop: '16px', maxWidth: '30ch', fontSize: '14.5px', lineHeight: 1.7 }}>
                {t('site.footer.tagline')}
              </p>
            </div>

            <div className="foot-links">
              {footerColumns.map((column) => (
                <div key={column.headingKey}>
                  <span className="h">{t(column.headingKey)}</span>
                  {column.items.map((item) => (
                    <Link key={item.path} to={item.path}>
                      {t(item.nameKey)}
                    </Link>
                  ))}
                </div>
              ))}
            </div>
          </div>

          <div className="foot-bottom">
            <span>{t('site.footer.rights', { year: new Date().getFullYear() })}</span>
            <LanguageSwitch tone="dark" className="foot-lang" />
            <nav>
              <Link to="/terms">{t('site.footer.terms')}</Link>
              <Link to="/privacy">{t('site.footer.privacy')}</Link>
              <a
                href={linkedin}
                target="_blank"
                rel="noopener noreferrer"
              >
                LinkedIn
              </a>
            </nav>
          </div>
        </div>
      </footer>
    </>
  )
}

export default SiteLayout
