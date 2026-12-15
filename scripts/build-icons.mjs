/**
 * Makes the app icons in public/icons/ from the logo (src/assets/mark-white.png
 * on navy). Run once after the logo changes, then commit the PNGs:
 *
 *   node scripts/build-icons.mjs
 *
 * Uses puppeteer-core with the local Chrome (set CHROME_PATH to use another).
 *
 *   icon-192.png, icon-512.png   home screen icons (Android, installed app)
 *   icon-maskable-512.png        the same, with room for Android's round mask
 *   apple-touch-icon.png (180)   iPhone and iPad home screen
 *   favicon-32.png               browser tab
 */

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import puppeteer from 'puppeteer-core'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const outDir = path.join(root, 'public', 'icons')
const chrome = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const NAVY = '#232942'

const logo = fs.readFileSync(path.join(root, 'src', 'assets', 'mark-white.png')).toString('base64')

// size in pixels, and how wide the logo is as a share of the icon
const ICONS = [
  { file: 'icon-192.png', size: 192, logo: 0.6 },
  { file: 'icon-512.png', size: 512, logo: 0.6 },
  // maskable: everything important inside the middle 80% circle
  { file: 'icon-maskable-512.png', size: 512, logo: 0.46 },
  { file: 'apple-touch-icon.png', size: 180, logo: 0.6 },
  { file: 'favicon-32.png', size: 32, logo: 0.72, rounded: true },
]

const page = (icon) => `<!doctype html><html><head><style>
  html, body { margin: 0; width: ${icon.size}px; height: ${icon.size}px; background: transparent; }
  .bg { width: 100%; height: 100%; display: grid; place-items: center; background: ${NAVY};
        border-radius: ${icon.rounded ? '18%' : '0'}; }
  img { width: ${Math.round(icon.size * icon.logo)}px; height: auto; display: block; }
</style></head><body><div class="bg"><img src="data:image/png;base64,${logo}" alt=""></div></body></html>`

fs.mkdirSync(outDir, { recursive: true })
const browser = await puppeteer.launch({ executablePath: chrome, headless: true })
try {
  const tab = await browser.newPage()
  for (const icon of ICONS) {
    await tab.setViewport({ width: icon.size, height: icon.size, deviceScaleFactor: 1 })
    await tab.setContent(page(icon), { waitUntil: 'load' })
    await tab.screenshot({ path: path.join(outDir, icon.file), omitBackground: true })
    console.log('wrote public/icons/' + icon.file)
  }
} finally {
  await browser.close()
}
