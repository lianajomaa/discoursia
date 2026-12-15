/**
 * SITE LAYOUT — header, mobile menu, footer.
 *
 * Styling comes from the design system in index.css (.site-header, .nav,
 * .menu-btn, .mobile-nav, .site-footer), so this file carries structure and
 * behaviour only.
 *
 * Part 10: a small dot on Help (desktop menu, phone menu, phone bar) when
 * the team has replied and the student has not read it yet, and the public
 * contact address in the footer as "Email us" (Site settings contact_email).
 */

import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { BookOpen, ChevronDown, GraduationCap, Home, LifeBuoy } from 'lucide-react'

import { useAuth } from '../../context/AuthContext'
import { useProgress } from '../../context/ProgressContext'
import { useCatalog } from '../../context/CatalogContext'
import AccountMenu, { displayName } from './AccountMenu'
import LanguageSwitch from '../LanguageSwitch'
import { useT } from '../../i18n/index.jsx'
import { useHelpUnread } from '../../lib/help'

import markWhite from '../../assets/mark-white.png'
import wordWhite from '../../assets/wordmark-white.png'

// Signed-out visitors: only the important pages (part 8). "For students"
// and "For professionals" open from a small dropdown under Courses, and
// stay in the footer.
const links = [
  { nameKey: 'site.nav.home', path: '/', end: true },
  {
    nameKey: 'site.nav.courses',
    path: '/courses',
    children: [
      { nameKey: 'visitor.nav.forStudents', path: '/students' },
      { nameKey: 'visitor.nav.forProfessionals', path: '/professionals' },
    ],
  },
  { nameKey: 'site.nav.packages', path: '/packages' },
  { nameKey: 'site.nav.about', path: '/about' },
  { nameKey: 'site.nav.contact', path: '/contact' },
]

/** Courses, with a small dropdown for the two audience pages. */
function NavDrop({ link }) {
  const { t } = useT()
  const { pathname } = useLocation()
  const [openAt, setOpenAt] = useState(null)
  const open = openAt === pathname
  const ref = useRef(null)
  const active = pathname.startsWith(link.path) || link.children.some((c) => pathname === c.path)

  useEffect(() => {
    if (!open) return undefined
    const onDown = (event) => {
      if (!ref.current?.contains(event.target)) setOpenAt(null)
    }
    const onKey = (event) => {
      if (event.key === 'Escape') setOpenAt(null)
    }
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div className={`nav-drop${open ? ' is-open' : ''}`} ref={ref}>
      <NavLink to={link.path} className={active ? 'is-active' : undefined}>
        {t(link.nameKey)}
      </NavLink>
      <button
        type="button"
        className="nav-drop-btn"
        aria-expanded={open}
        aria-controls="nav-drop-courses"
        aria-label={t('visitor.nav.moreCourses')}
        onClick={() => setOpenAt(open ? null : pathname)}
      >
        <ChevronDown size={14} aria-hidden="true" />
      </button>
      <div className="nav-drop-menu" id="nav-drop-courses">
        {link.children.map((child) => (
          <Link key={child.path} to={child.path} onClick={() => setOpenAt(null)}>
            {t(child.nameKey)}
          </Link>
        ))}
      </div>
    </div>
  )
}

// Signed in (part 9): Home, Courses, My learning, Help. The other pages
// live in the footer; on phones the same four sit in a bottom bar.
const memberLinks = [
  { nameKey: 'site.nav.home', path: '/', end: true, icon: Home },
  { nameKey: 'site.nav.courses', path: '/courses', icon: BookOpen },
  { nameKey: 'site.nav.myLearning', path: '/dashboard', icon: GraduationCap },
  { nameKey: 'flow.nav.help', path: '/help', icon: LifeBuoy, dot: true },
]

/** A link's words, with the "new reply" dot on Help when one is waiting. */
function LinkLabel({ link, unread }) {
  const { t } = useT()
  if (!link.dot || !unread) return t(link.nameKey)
  return (
    <span className="hp-has-dot">
      {t(link.nameKey)}
      <span className="hp-dot" aria-hidden="true" />
      <span className="hp-sr">{t('help.dot')}</span>
    </span>
  )
}

// the account menu's items, repeated in the phone menu
const accountLinks = [
  { nameKey: 'site.nav.account', path: '/account' },
  { nameKey: 'flow.nav.myPlan', path: '/account#plan' },
  { nameKey: 'flow.nav.certificates', path: '/account#certificates' },
]

/**
 * PHONE BAR (part 9) — Home, Courses, My learning, Help at the bottom of
 * the screen on phones, for signed-in students. It sets --phone-bar-h on
 * the root (CSS, src/styles/flow.css) so the page leaves room for it and
 * the "Add to your home screen" hint sits above it. Lessons, exercises and
 * the final assessment use their own layout (LearnLayout) with the slim
 * bar's way back and their own Back / Next buttons, so it is not shown there.
 */
function PhoneBar({ unread }) {
  const { t } = useT()
  return (
    <nav className="phbar" aria-label={t('flow.nav.phone')}>
      {memberLinks.map((link) => (
        <NavLink
          key={link.path}
          to={link.path}
          end={link.end}
          className={({ isActive }) => (isActive ? 'is-active' : undefined)}
        >
          <link.icon size={20} aria-hidden="true" />
          <span>{t(link.nameKey)}</span>
          {link.dot && unread ? (
            <>
              <span className="hp-dot" aria-hidden="true" />
              <span className="hp-sr">{t('help.dot')}</span>
            </>
          ) : null}
        </NavLink>
      ))}
    </nav>
  )
}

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
  const unread = useHelpUnread(user?.id, pathname)
  const contactEmail = settings.contact_email || 'discoursiaai@gmail.com'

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
            {navLinks.map((link) =>
              link.children ? (
                <NavDrop key={link.path} link={link} />
              ) : (
                <NavLink
                  key={link.path}
                  to={link.path}
                  end={link.end}
                  aria-current={undefined}
                  className={({ isActive }) => (isActive ? 'is-active' : undefined)}
                >
                  <LinkLabel link={link} unread={unread} />
                </NavLink>
              )
            )}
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
                <Link className="btn btn--light btn--sm head-start" to="/start">
                  {t('visitor.nav.startFree')}<span className="arw">&rarr;</span>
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
                      <LinkLabel link={link} unread={unread} />
                      <span className="chev">&rarr;</span>
                    </Link>
                  ))}
                  {accountLinks.map((link) => (
                    <Link key={link.path} className="m-link m-sub" to={link.path}>
                      {t(link.nameKey)}
                      <span className="chev">&rarr;</span>
                    </Link>
                  ))}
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
                    <div key={link.path} className="m-group">
                      <Link className="m-link" to={link.path}>
                        {t(link.nameKey)}
                        <span className="chev">&rarr;</span>
                      </Link>
                      {(link.children || []).map((child) => (
                        <Link key={child.path} className="m-link m-sub" to={child.path}>
                          {t(child.nameKey)}
                          <span className="chev">&rarr;</span>
                        </Link>
                      ))}
                    </div>
                  ))}
                  {configured ? (
                    <Link className="m-link" to={signInPath}>
                      {t('site.nav.signIn')}
                      <span className="chev">&rarr;</span>
                    </Link>
                  ) : null}
                  <Link className="btn btn--light" to="/start">
                    {t('visitor.nav.startFree')}<span className="arw">&rarr;</span>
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

      {user ? <PhoneBar unread={unread} /> : null}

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
              {/* the public address, apart from the forms (part 10) */}
              <p className="foot-email">
                <span>{t('help.footer.email')}</span>
                <a href={`mailto:${contactEmail}`} dir="ltr">{contactEmail}</a>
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
