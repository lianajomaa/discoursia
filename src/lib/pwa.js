/**
 * WORKS LIKE A PHONE APP (upgrade part 13)
 * ---------------------------------------------------------------------------
 * - registerServiceWorker(): public/sw.js, production builds only, so the
 *   Vite dev server is never cached.
 * - rememberPath(): the last page a student was on, kept in this browser.
 * - resumeWhereStopped(): when the app is opened from the home screen on
 *   the home page, go straight back to that page. Ordinary visits to "/" in
 *   a browser tab are never redirected.
 * - phoneKind(), isStandalone() and the browser's install offer, for the
 *   "Add to your home screen" hint (src/components/InstallHint.jsx).
 * ---------------------------------------------------------------------------
 */

const LAST_PATH = 'discoursia.lastPath'
const LAUNCHED = 'discoursia.launched'

/* ---------------- service worker ---------------- */
export function registerServiceWorker() {
  if (!import.meta.env.PROD || typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return
  const register = () => navigator.serviceWorker.register('/sw.js').catch(() => {})
  if (document.readyState === 'complete') register()
  else window.addEventListener('load', register, { once: true })
}

/* ---------------- where the app is running ---------------- */
export function isStandalone() {
  if (typeof window === 'undefined') return false
  return window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone === true
}

/** 'ios' (iPhone, iPad), 'android', or null for computers and in-app browsers. */
export function phoneKind() {
  if (typeof navigator === 'undefined') return null
  const ua = navigator.userAgent || ''
  // in-app browsers (Instagram, Facebook, Android web views) cannot add to the home screen
  if (/FBAN|FBAV|Instagram|; wv\)/.test(ua)) return null
  if (/iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) return 'ios'
  if (/Android/.test(ua)) return 'android'
  return null
}

/* ---------------- remember and return to the last page ---------------- */
// Sign-in pages and anything carrying a sign-in token are never remembered.
const SKIP_PATH = /^\/(signin|signup|forgot-password|reset-password|auth\/)/
const SKIP_QUERY = /(^|[?&])(access_token|refresh_token|token|token_hash|code|type|error|error_description)=/

export function rememberPath(pathname, search = '') {
  if (!pathname || SKIP_PATH.test(pathname) || SKIP_QUERY.test(search)) return
  const params = new URLSearchParams(search)
  params.delete('source')
  const query = params.toString()
  try {
    localStorage.setItem(LAST_PATH, pathname + (query ? `?${query}` : ''))
  } catch {
    /* storage blocked: nothing to remember */
  }
}

/**
 * Runs once before the app draws. Only when opened as an installed app, on
 * the home page, at the start of a launch (not a reload later on), and with
 * no sign-in details in the address.
 */
export function resumeWhereStopped() {
  if (typeof window === 'undefined' || !isStandalone()) return
  const { pathname, search, hash } = window.location
  if (pathname !== '/' || hash) return
  const params = new URLSearchParams(search)
  const fromHomeScreen = params.get('source') === 'pwa' || search === ''
  try {
    if (sessionStorage.getItem(LAUNCHED)) return
    sessionStorage.setItem(LAUNCHED, '1')
    if (!fromHomeScreen) return
    const last = localStorage.getItem(LAST_PATH)
    if (last && last.startsWith('/') && !last.startsWith('//') && last !== '/') {
      window.history.replaceState(null, '', last)
    } else if (params.has('source')) {
      window.history.replaceState(null, '', '/')
    }
  } catch {
    /* storage blocked: open the home page */
  }
}

/* ---------------- the browser's own install offer (Android Chrome) ---------------- */
let installOffer = null
const listeners = new Set()
const tell = () => listeners.forEach((fn) => fn())

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault() // we show our own calm hint instead of the browser's bar
    installOffer = event
    tell()
  })
  window.addEventListener('appinstalled', () => {
    installOffer = null
    try {
      localStorage.setItem('discoursia.installHint', 'installed')
    } catch {
      /* ignore */
    }
    tell()
  })
}

export const hasInstallOffer = () => installOffer !== null

export function onInstallOfferChange(fn) {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

/** Shows the browser's install question. Resolves true when accepted. */
export async function askToInstall() {
  if (!installOffer) return false
  const offer = installOffer
  installOffer = null
  tell()
  try {
    await offer.prompt()
    const choice = await offer.userChoice
    return choice?.outcome === 'accepted'
  } catch {
    return false
  }
}
