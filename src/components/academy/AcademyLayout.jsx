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

import markWhite from '../../assets/mark-white.png'
import wordWhite from '../../assets/wordmark-white.png'

const links = [
  { name: 'Home', path: '/', end: true },
  { name: 'About', path: '/about' },
  { name: 'Students', path: '/students' },
  { name: 'Professionals', path: '/professionals' },
  { name: 'Courses', path: '/courses' },
  { name: 'Packages', path: '/packages' },
]

const footerColumns = [
  {
    heading: 'Learn',
    items: [
      { name: 'Courses', path: '/courses' },
      { name: 'Students', path: '/students' },
      { name: 'Professionals', path: '/professionals' },
    ],
  },
  {
    heading: 'Company',
    items: [
      { name: 'About', path: '/about' },
      { name: 'Packages', path: '/packages' },
      { name: 'Contact', path: '/contact' },
    ],
  },
]

function Brand({ onClick }) {
  return (
    <Link to="/" className="brand" onClick={onClick} aria-label="Discoursia.ai home">
      <img className="mark" src={markWhite} alt="" />
      <img className="word" src={wordWhite} alt="Discoursia.ai" />
    </Link>
  )
}

function SiteLayout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const { configured, user, profile, isAdmin, signOut } = useAuth()
  const { syncError, clearSyncError } = useProgress()
  const { settings } = useCatalog()
  // from Site settings in the admin dashboard
  const linkedin = settings.social_links?.linkedin || 'https://www.linkedin.com/in/jana-saab/'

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

  // Close the menu and return to the top whenever the route changes.
  useEffect(() => {
    setMenuOpen(false)
    window.scrollTo(0, 0)
  }, [pathname])

  // Escape closes it; widening past the breakpoint closes it too, so the
  // panel can't be left open behind the desktop nav.
  useEffect(() => {
    if (!menuOpen) return

    const onKey = (event) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    const onResize = () => {
      if (window.innerWidth > 880) setMenuOpen(false)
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
      <header className="site-header">
        <div className="wrap">
          <Brand onClick={() => setMenuOpen(false)} />

          <nav className="nav">
            {links.map((link) => (
              <NavLink
                key={link.name}
                to={link.path}
                end={link.end}
                aria-current={undefined}
                className={({ isActive }) => (isActive ? 'is-active' : undefined)}
              >
                {link.name}
              </NavLink>
            ))}
          </nav>

          <div className="head-actions">
            {user ? (
              <AccountMenu />
            ) : (
              <>
                {configured ? (
                  <Link className="head-link" to={signInPath}>
                    Sign in
                  </Link>
                ) : null}
                <Link className="btn btn--light btn--sm" to="/packages">
                  Get started<span className="arw">&rarr;</span>
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            className="menu-btn"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span /><span /><span />
          </button>
        </div>

        {menuOpen && (
          <nav className="mobile-nav" id="mobile-nav">
            <div className="wrap">
              {links.map((link) => (
                <Link key={link.name} className="m-link" to={link.path}>
                  {link.name}
                  <span className="chev">&rarr;</span>
                </Link>
              ))}
              {user ? (
                <>
                  <div className="m-who">Signed in as {displayName(profile, user)}</div>
                  <Link className="m-link" to="/dashboard">
                    My learning
                    <span className="chev">&rarr;</span>
                  </Link>
                  {isAdmin ? (
                    <Link className="m-link" to="/admin">
                      Admin
                      <span className="chev">&rarr;</span>
                    </Link>
                  ) : null}
                  <button type="button" className="m-link" onClick={onMobileSignOut}>
                    Sign out
                  </button>
                </>
              ) : (
                <>
                  {configured ? (
                    <Link className="m-link" to={signInPath}>
                      Sign in
                      <span className="chev">&rarr;</span>
                    </Link>
                  ) : null}
                  <Link className="btn btn--light" to="/packages">
                    Get started<span className="arw">&rarr;</span>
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
          <button type="button" onClick={clearSyncError} aria-label="Dismiss">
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
                AI, research and communication skills for university students and professionals.
              </p>
            </div>

            <div className="foot-links">
              {footerColumns.map((column) => (
                <div key={column.heading}>
                  <span className="h">{column.heading}</span>
                  {column.items.map((item) => (
                    <Link key={item.name} to={item.path}>
                      {item.name}
                    </Link>
                  ))}
                </div>
              ))}
            </div>
          </div>

          <div className="foot-bottom">
            <span>© {new Date().getFullYear()} Discoursia.ai. All rights reserved. Kuwait.</span>
            <nav>
              <Link to="/terms">Terms &amp; conditions</Link>
              <Link to="/privacy">Privacy policy</Link>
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
