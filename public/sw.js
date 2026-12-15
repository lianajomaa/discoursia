/* Discoursia service worker: opens fast, and opens at all without a connection.
 *
 * What it keeps (public files only):
 *   - the built code, styles and images under /assets/ (their names change
 *     with every build, so a kept copy is never out of date)
 *   - the icons, the manifest and the favicon
 *   - Google Fonts (the font css and the font files)
 *   - the app shell (index.html), refreshed on every page load that reaches
 *     the network, and used only when there is no connection
 *
 * What it never keeps: anything from Supabase (sign-in, lessons, answers,
 * notes, progress), any request that is not a plain GET, any request that
 * carries an Authorization header, and any /rest/, /auth/, /storage/ or
 * /functions/ path. Those always go straight to the network.
 *
 * New deploys: page loads go to the network first, so a new index.html (and
 * with it the new code) is used as soon as there is a connection. Change
 * VERSION only when this file's rules change; old caches are then removed.
 */

const VERSION = 'v1'
const SHELL = `discoursia-shell-${VERSION}`
const STATIC = `discoursia-static-${VERSION}`
const FONTS = `discoursia-fonts-${VERSION}`
const KEEP = [SHELL, STATIC, FONTS]
const SHELL_URL = '/index.html'
const MAX_STATIC = 120
const MAX_FONTS = 40

const STATIC_FILES = ['/manifest.webmanifest', '/icons/icon-192.png', '/icons/icon-512.png', '/icons/favicon-32.png']
const FONT_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com']
const PRIVATE_PATH = /\/(rest|auth|storage|functions|realtime)\//

/* ---------- install: keep the shell and the files it needs ---------- */
self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const shell = await caches.open(SHELL)
      const res = await fetch('/', { cache: 'no-cache' })
      if (res.ok) {
        const html = await res.clone().text()
        await shell.put(SHELL_URL, res)
        // the code and styles the shell points to
        const assets = [...html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)].map((m) => m[1])
        const files = await caches.open(STATIC)
        await files.addAll([...new Set([...assets, ...STATIC_FILES])]).catch(() => {})
      }
      await self.skipWaiting()
    })(),
  )
})

/* ---------- activate: remove caches from older versions ---------- */
self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys()
      await Promise.all(names.filter((n) => n.startsWith('discoursia-') && !KEEP.includes(n)).map((n) => caches.delete(n)))
      await self.clients.claim()
    })(),
  )
})

/* ---------- which requests may be kept ---------- */
function isPrivate(request, url) {
  if (request.method !== 'GET') return true
  if (request.headers.has('authorization')) return true
  if (url.hostname.endsWith('supabase.co') || url.hostname.endsWith('supabase.in')) return true
  if (PRIVATE_PATH.test(url.pathname)) return true
  return false
}

function isStatic(url) {
  if (url.origin !== self.location.origin) return false
  return url.pathname.startsWith('/assets/') || url.pathname.startsWith('/icons/') ||
    url.pathname === '/manifest.webmanifest' || url.pathname === '/favicon.svg'
}

const isFont = (url) => FONT_HOSTS.includes(url.hostname)

async function trim(cacheName, max) {
  const cache = await caches.open(cacheName)
  const keys = await cache.keys()
  // oldest first
  for (let i = 0; i < keys.length - max; i++) await cache.delete(keys[i])
}

/* cache first: hashed files and fonts never change under the same address */
async function cacheFirst(request, cacheName, max) {
  const cache = await caches.open(cacheName)
  const hit = await cache.match(request)
  if (hit) return hit
  const res = await fetch(request)
  // fonts css is fetched without cors, so its response is opaque (status 0)
  // (a missing file comes back as the site's index.html: never keep that)
  const html = (res.headers.get('content-type') || '').includes('text/html')
  if ((res.ok && !html) || (res.type === 'opaque' && cacheName === FONTS)) {
    await cache.put(request, res.clone())
    trim(cacheName, max)
  }
  return res
}

/* network first for pages, the kept shell when offline */
async function page(request, url) {
  try {
    const res = await fetch(request)
    const html = (res.headers.get('content-type') || '').includes('text/html')
    if (res.ok && html && url.origin === self.location.origin && !PRIVATE_PATH.test(url.pathname) && !url.pathname.startsWith('/auth/')) {
      const shell = await caches.open(SHELL)
      await shell.put(SHELL_URL, res.clone())
    }
    return res
  } catch (err) {
    const shell = await caches.open(SHELL)
    const kept = await shell.match(SHELL_URL)
    if (kept) return kept
    throw err
  }
}

self.addEventListener('fetch', (event) => {
  const { request } = event
  const url = new URL(request.url)
  if (isPrivate(request, url)) return // straight to the network, never kept

  if (request.mode === 'navigate') {
    if (url.origin !== self.location.origin) return
    event.respondWith(page(request, url))
    return
  }
  if (isStatic(url)) {
    event.respondWith(cacheFirst(request, STATIC, MAX_STATIC))
    return
  }
  if (isFont(url)) {
    event.respondWith(cacheFirst(request, FONTS, MAX_FONTS))
  }
  // everything else: the browser's normal behaviour
})
