/**
 * ACCOUNT MENU — the header button for a signed-in person.
 * Opens a small panel (part 9): Account, My plan, Certificates, Admin
 * dashboard (admins only), Sign out. My learning is in the header itself.
 * Closes on outside click, Escape, or choosing an item.
 */

import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useT } from '../../i18n/index.jsx'

/** "Jana Saab" -> "JS"; falls back to the first letter of the email. */
// eslint-disable-next-line react-refresh/only-export-components
export function initials(name, email) {
  const parts = (name || '').trim().split(/\s+/).filter(Boolean)
  if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (email || '?')[0].toUpperCase()
}

// eslint-disable-next-line react-refresh/only-export-components
export function displayName(profile, user) {
  return profile?.full_name || user?.user_metadata?.full_name || user?.email?.split('@')[0] || ''
}

function AccountMenu() {
  const { user, profile, isAdmin, signOut } = useAuth()
  const [open, setOpen] = useState(false)
  const box = useRef(null)
  const navigate = useNavigate()
  const { t } = useT()

  useEffect(() => {
    if (!open) return undefined
    const onDown = (event) => {
      if (box.current && !box.current.contains(event.target)) setOpen(false)
    }
    const onKey = (event) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const name = displayName(profile, user)

  async function onSignOut() {
    setOpen(false)
    await signOut()
    navigate('/')
  }

  return (
    <div className="acct" ref={box}>
      <button
        type="button"
        className="acct-btn"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        <span className="avatar" aria-hidden="true">{initials(name, user?.email)}</span>
        <span className="nm">{name.split(' ')[0] || t('site.nav.account')}</span>
        <span className="chev" aria-hidden="true">&#9662;</span>
      </button>

      {open ? (
        <div className="acct-menu" role="menu">
          <div className="who">
            <strong>{name}</strong>
            <span>{user?.email}</span>
          </div>
          <Link role="menuitem" to="/account" onClick={() => setOpen(false)}>
            {t('site.nav.account')}
          </Link>
          <Link role="menuitem" to="/account#plan" onClick={() => setOpen(false)}>
            {t('flow.nav.myPlan')}
          </Link>
          <Link role="menuitem" to="/account#certificates" onClick={() => setOpen(false)}>
            {t('flow.nav.certificates')}
          </Link>
          {isAdmin ? (
            <Link role="menuitem" to="/admin" onClick={() => setOpen(false)}>
              {t('site.nav.adminDashboard')}
            </Link>
          ) : null}
          <div className="sep" />
          <button type="button" role="menuitem" onClick={onSignOut}>
            {t('site.nav.signOut')}
          </button>
        </div>
      ) : null}
    </div>
  )
}

export default AccountMenu
