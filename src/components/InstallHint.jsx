/**
 * "Add Discoursia to your home screen": a small, calm hint at the bottom of
 * the screen, on phones only (upgrade part 13). Also remembers the page the
 * student is on, so the installed app opens where they stopped.
 *
 * Shown from the second page view, never in the installed app, never on
 * lessons, sign-in, checkout or admin pages, and never again once closed.
 * It sits above --phone-bar-h (0 until a phone bottom bar sets it).
 */

import { useEffect, useState, useSyncExternalStore } from 'react'
import { useLocation } from 'react-router-dom'
import { EllipsisVertical, Share, X } from 'lucide-react'
import { useT } from '../i18n/index.jsx'
import mark from '../assets/mark-white.png'
import {
  askToInstall, hasInstallOffer, isStandalone, onInstallOfferChange, phoneKind, rememberPath,
} from '../lib/pwa'

const SEEN = 'discoursia.installHint' // 'dismissed' | 'installed'
const VIEWS = 'discoursia.pageViews'
const QUIET_PAGES = /^\/(signin|signup|forgot-password|reset-password|auth\/|admin|checkout|certificate|verify)|\/lessons\/|\/assessment/

function read(key) {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}
function write(key, value) {
  try {
    localStorage.setItem(key, value)
  } catch {
    /* ignore */
  }
}

function InstallHint() {
  const { t, tr } = useT()
  const { pathname, search } = useLocation()
  const [kind] = useState(() => (isStandalone() ? null : phoneKind()))
  const [closed, setClosed] = useState(() => Boolean(read(SEEN)))
  const [views, setViews] = useState(() => ({ path: null, n: Number(read(VIEWS)) || 0 }))
  const offer = useSyncExternalStore(onInstallOfferChange, hasInstallOffer, () => false)

  // every page change: remember it, and count it (the hint waits for the second)
  useEffect(() => {
    rememberPath(pathname, search)
  }, [pathname, search])
  // (counted while drawing, the React way to follow a change of page)
  if (kind && !closed && views.path !== pathname) setViews({ path: pathname, n: views.n + 1 })
  useEffect(() => {
    if (views.path) write(VIEWS, String(views.n))
  }, [views])

  const show = kind && !closed && views.n >= 2 && !QUIET_PAGES.test(pathname) && read(SEEN) == null // (also hides it after an install)
  if (!show) return null

  const close = () => {
    write(SEEN, 'dismissed')
    setClosed(true)
  }
  const install = async () => {
    if (await askToInstall()) {
      write(SEEN, 'installed')
      setClosed(true)
    }
  }

  const steps = kind === 'ios'
    ? tr('install.ios', { share: <Share className="ih-icon" aria-label={t('install.shareIcon')} /> })
    : tr('install.android', { menu: <EllipsisVertical className="ih-icon" aria-label={t('install.menuIcon')} /> })

  return (
    <>
      <div className="ih-spacer" aria-hidden="true" />
      <aside className="ih" role="complementary" aria-label={t('install.title')}>
        <span className="ih-mark" aria-hidden="true"><img src={mark} alt="" /></span>
        <div className="ih-body">
          <p className="ih-title">{t('install.title')}</p>
          {kind === 'android' && offer ? (
            <>
              <p className="ih-text">{t('install.lead')}</p>
              <button type="button" className="ih-install" onClick={install}>{t('install.button')}</button>
            </>
          ) : (
            <p className="ih-text">{steps}</p>
          )}
        </div>
        <button type="button" className="ih-close" onClick={close} aria-label={t('install.close')} title={t('install.close')}>
          <X size={18} aria-hidden="true" />
        </button>
      </aside>
    </>
  )
}

export default InstallHint
