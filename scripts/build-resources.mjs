/**
 * Makes the downloadable PDFs (workbooks, checklists, templates, worksheets
 * and course summaries) in the Discoursia style, into content/resources/.
 *
 *   node scripts/build-resources.mjs
 *
 * What goes inside each file is in content/courses/<course>/resources.mjs;
 * the course summaries are made from the lessons (content/courses/<course>/
 * lessons.mjs). Each page is drawn as HTML and printed to PDF by Chrome
 * (puppeteer-core, using the Chrome already installed on this computer; set
 * CHROME_PATH if it lives elsewhere). Fonts load from Google Fonts, so this
 * needs an internet connection.
 *
 * Upload the results with:  npm run upload-resources
 */

import { existsSync, mkdirSync, readFileSync } from 'node:fs'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { dirname, join } from 'node:path'
import puppeteer from 'puppeteer-core'
import { courses } from '../src/data/courses.js'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const FOLDERS = { 'academic-research-writing': 'arw', 'prompt-engineering': 'pe' }
const CHROME = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
].find((p) => p && existsSync(p))

const dataUri = (file) => `data:image/png;base64,${readFileSync(join(root, 'src', 'assets', file)).toString('base64')}`
const MARK = dataUri('mark-white.png')
const WORD = dataUri('wordmark-white.png')
const WORD_NAVY = dataUri('wordmark-navy.png')

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
/** Escapes, keeps line breaks, and marks [PLACEHOLDERS]. */
const rich = (s) => esc(s).replace(/\[([^\]\n]{1,120})\]/g, '<span class="ph">[$1]</span>').replace(/\n/g, '<br>')

/* ---------------- blocks ---------------- */

function block(b) {
  if (b.pagebreak) return '<div class="pb"></div>'
  if (b.h) return `<h2>${esc(b.h)}</h2>`
  if (b.h3) return `<h3>${esc(b.h3)}</h3>`
  if (b.p) return `<p>${rich(b.p)}</p>`
  if (b.list) return `<ul class="dots">${b.list.map((x) => `<li>${rich(x)}</li>`).join('')}</ul>`
  if (b.checklist) return `<ul class="checks">${b.checklist.map((x) => `<li><span class="tick"></span><span>${rich(x)}</span></li>`).join('')}</ul>`
  if (b.lines) {
    const n = Math.max(1, Math.min(14, Number(b.lines) || 3))
    return `<div class="write">${b.label ? `<p class="write-q">${rich(b.label)}</p>` : ''}${'<div class="line"></div>'.repeat(n)}</div>`
  }
  if (b.box) return `<div class="box">${b.box.title ? `<p class="box-t">${esc(b.box.title)}</p>` : ''}<p>${rich(b.box.text)}</p></div>`
  if (b.template) return `<div class="tpl">${rich(b.template)}</div>`
  if (b.table) {
    const head = b.table.head.map((h) => `<th>${esc(h)}</th>`).join('')
    const rows = b.table.rows.map((r) => `<tr>${r.map((c) => `<td>${c ? rich(c) : '&nbsp;'}</td>`).join('')}</tr>`).join('')
    return `<table><thead><tr>${head}</tr></thead><tbody>${rows}</tbody></table>`
  }
  throw new Error(`Unknown block: ${JSON.stringify(b).slice(0, 80)}`)
}

const CSS = `
@page { size: A4; margin: 18mm 17mm 20mm; }
* { box-sizing: border-box; }
html { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
body { margin: 0; font-family: Inter, system-ui, sans-serif; font-size: 10.2pt; line-height: 1.6; color: #333B60; }
@page :first { margin-top: 12mm; }
.cover { margin: 0 0 9mm; padding: 12mm 12mm 11mm; border-radius: 6px; background: #232942; color: #fff; }
.brand { display: flex; align-items: center; gap: 9px; }
.brand .mark { height: 26px; }
.brand .word { height: 13px; }
.kicker { margin: 11mm 0 0; font-size: 8.2pt; letter-spacing: .18em; text-transform: uppercase; color: #8FADDC; }
h1 { margin: 3mm 0 0; font-family: Fraunces, Georgia, serif; font-weight: 500; font-size: 27pt; line-height: 1.1; letter-spacing: -.01em; }
.sub { margin: 4mm 0 0; max-width: 135mm; font-size: 11pt; color: rgba(255,255,255,.82); }
.meta { margin-top: 7mm; display: flex; gap: 16px; font-size: 8.4pt; color: rgba(255,255,255,.7); }
.meta span + span::before { content: "·"; margin-right: 16px; color: #8FADDC; }
h2 { margin: 8mm 0 2.5mm; font-family: Fraunces, Georgia, serif; font-weight: 500; font-size: 15.5pt; line-height: 1.2; color: #232942; break-after: avoid; padding-bottom: 2mm; border-bottom: 1px solid #E3E6EF; }
h3 { margin: 5mm 0 1.5mm; font-family: Fraunces, Georgia, serif; font-weight: 500; font-size: 12pt; color: #232942; break-after: avoid; }
p { margin: 0 0 2.6mm; }
ul { margin: 0 0 3mm; padding: 0; list-style: none; }
.dots li { position: relative; padding-left: 14px; margin-bottom: 1.4mm; }
.dots li::before { content: ""; position: absolute; left: 3px; top: .62em; width: 5px; height: 5px; border-radius: 50%; background: #5A7FBF; }
.checks li { display: flex; gap: 9px; margin-bottom: 2mm; break-inside: avoid; }
.tick { flex: none; width: 11px; height: 11px; margin-top: .3em; border: 1.3px solid #5A7FBF; border-radius: 2px; }
.write { margin: 2mm 0 4mm; break-inside: avoid; }
.write-q { margin-bottom: 1mm; font-weight: 500; color: #232942; }
.line { height: 8.2mm; border-bottom: 1px solid #C9D2E6; }
.box { margin: 3mm 0 4mm; padding: 3.6mm 4.5mm; background: #EEF2FA; border-left: 3px solid #5A7FBF; break-inside: avoid; }
.box p:last-child { margin-bottom: 0; }
.box-t { margin-bottom: 1mm; font-size: 8.2pt; font-weight: 600; letter-spacing: .12em; text-transform: uppercase; color: #5A7FBF; }
.tpl { margin: 2mm 0 4mm; padding: 3.6mm 4.5mm; border: 1px solid #D5DDEE; border-radius: 4px; background: #F7F8FB; font-size: 9.6pt; line-height: 1.6; break-inside: avoid; }
.ph { color: #5A7FBF; font-weight: 600; }
table { width: 100%; margin: 2mm 0 4mm; border-collapse: collapse; font-size: 9.2pt; break-inside: auto; }
th { text-align: left; padding: 2mm 2.4mm; background: #EEF2FA; color: #232942; font-weight: 600; border: 1px solid #D5DDEE; }
td { padding: 2.4mm; border: 1px solid #E3E6EF; vertical-align: top; height: 9mm; }
tr { break-inside: avoid; }
.pb { break-after: page; }
.close { margin-top: 10mm; padding-top: 4mm; border-top: 1px solid #E3E6EF; display: flex; justify-content: space-between; align-items: center; font-size: 8.4pt; color: #4C5476; break-inside: avoid; }
.close img { height: 11px; }
`

function page({ title, subtitle, course, kind }) {
  return (blocksHtml) => `<!doctype html><html lang="en"><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600&family=Inter:wght@400;500;600&display=swap">
<style>${CSS}</style></head><body>
<header class="cover">
  <div class="brand"><img class="mark" src="${MARK}" alt=""><img class="word" src="${WORD}" alt="Discoursia.ai"></div>
  <p class="kicker">${esc(kind)}</p>
  <h1>${esc(title)}</h1>
  ${subtitle ? `<p class="sub">${esc(subtitle)}</p>` : ''}
  <div class="meta"><span>${esc(course.title)}</span><span>${esc(course.level)}</span></div>
</header>
${blocksHtml}
<div class="close"><span>Part of the ${esc(course.title)} course. For your own learning.</span><img src="${WORD_NAVY}" alt="Discoursia.ai"></div>
</body></html>`
}

const footer = (course) => `<div style="width:100%;padding:0 17mm;font-family:Arial,sans-serif;font-size:7.5pt;color:#7A819C;display:flex;justify-content:space-between;">
<span>Discoursia.ai · ${esc(course.title)}</span><span><span class="pageNumber"></span> / <span class="totalPages"></span></span></div>`

/** The course summary, made from the lessons themselves. */
function summaryBlocks(course, lessons) {
  const out = [
    { p: `A short summary of the whole course: what each lesson teaches and the points to remember. Keep it next to you while you work, or use it to revise before the final assessment.` },
  ]
  course.modules.forEach((module, mi) => {
    out.push({ h: `Module ${mi + 1}: ${module.title}` })
    for (const lesson of module.lessons) {
      const d = lessons[lesson.id]?.en
      if (!d) continue
      out.push({ h3: lesson.title })
      out.push({ list: d.takeaways })
    }
  })
  const fa = course.finalAssessment
  out.push({ h: 'Finishing the course' })
  out.push({
    list: [
      `Final assessment: ${fa.title}, ten questions across the whole course. The pass mark is ${fa.passingScore}%, and you can try again.`,
      `${course.certificate.title}: ${course.certificate.description}`,
    ],
  })
  return out
}

/* ---------------- build ---------------- */

if (!CHROME) {
  console.error('Chrome was not found. Set CHROME_PATH to the Chrome or Edge program and try again.')
  process.exit(1)
}

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true })
let made = 0
try {
  for (const course of courses) {
    const folder = FOLDERS[course.slug]
    const base = join(root, 'content', 'courses', folder)
    const { default: specs } = await import(pathToFileURL(join(base, 'resources.mjs')).href)
    const { default: lessons } = await import(pathToFileURL(join(base, 'lessons.mjs')).href)
    const outDir = join(root, 'content', 'resources', course.slug)
    mkdirSync(outDir, { recursive: true })

    const list = [
      ...course.resources.map((r) => ({ ...r, lesson: null })),
      ...course.modules.flatMap((m) => m.lessons.filter((l) => l.resource).map((l) => ({ ...l.resource, lesson: l }))),
    ]
    for (const r of list) {
      const summary = /summary/i.test(r.title) && !specs[r.id]
      const spec = specs[r.id] || (summary ? { title: r.title, subtitle: 'Every lesson in one place, to keep and revise from.', blocks: summaryBlocks(course, lessons) } : null)
      if (!spec) throw new Error(`No content for ${r.id} (${r.title}) in ${folder}/resources.mjs`)
      const kind = r.lesson ? `Worksheet · ${r.lesson.title}` : summary ? 'Course summary' : 'Course resource'
      const html = page({ title: r.title, subtitle: spec.subtitle, course, kind })(spec.blocks.map(block).join('\n'))
      const tab = await browser.newPage()
      await tab.setContent(html, { waitUntil: 'networkidle0' })
      await tab.evaluate(() => document.fonts.ready)
      const file = join(outDir, `${r.id}.pdf`)
      await tab.pdf({
        path: file,
        format: 'A4',
        printBackground: true,
        displayHeaderFooter: true,
        headerTemplate: '<span></span>',
        footerTemplate: footer(course),
        preferCSSPageSize: true,
      })
      await tab.close()
      made += 1
      console.log(`  ${course.slug}/${r.id}.pdf  ${r.title}`)
    }
  }
} finally {
  await browser.close()
}
console.log(`Made ${made} PDFs in content/resources/`)
