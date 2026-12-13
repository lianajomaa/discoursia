/**
 * Language helpers that are not React components: dictionaries, lookup,
 * plural forms, dates, numbers, money and Arabic database fields.
 * See src/i18n/index.jsx for how to use them.
 */

import { createElement, Fragment } from 'react'

export const STORE_KEY = 'discoursia.lang'
export const LANGS = ['en', 'ar']

/* ---------------- dictionaries ---------------- */
function collect(modules) {
  return Object.values(modules).reduce((all, mod) => Object.assign(all, mod.default || {}), {})
}
const DICT = {
  en: collect(import.meta.glob('./en/*.js', { eager: true })),
  ar: collect(import.meta.glob('./ar/*.js', { eager: true })),
}

/* ---------------- current language, also for plain functions ---------------- */
function initialLang() {
  try {
    const saved = localStorage.getItem(STORE_KEY)
    if (LANGS.includes(saved)) return saved
  } catch {
    /* storage blocked: English */
  }
  return 'en'
}

let current = typeof window === 'undefined' ? 'en' : initialLang()
/** The language now on screen, for helpers outside React (kwd, dates). */
export const currentLang = () => current
export function setCurrentLang(lang) {
  current = lang
}

/* ---------------- formatting ---------------- */
const LOCALE = { en: 'en-GB', ar: 'ar-KW-u-nu-latn' }

const DATE_STYLES = {
  short: { day: 'numeric', month: 'short', year: 'numeric' },
  long: { day: 'numeric', month: 'long', year: 'numeric' },
  dayMonth: { day: 'numeric', month: 'short' },
  monthYear: { month: 'long', year: 'numeric' },
  weekday: { weekday: 'short' },
  time: { hour: 'numeric', minute: '2-digit' },
}

/** A date in Kuwait time, written for the chosen language (Western digits). */
export function formatDate(value, style = 'short', lang = current) {
  if (!value) return ''
  const d = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(d.getTime())) return ''
  const options = typeof style === 'string' ? DATE_STYLES[style] || DATE_STYLES.short : style
  return d.toLocaleDateString(LOCALE[lang], { timeZone: 'Asia/Kuwait', ...options })
}

export function formatNumber(value, lang = current, options) {
  return Number(value || 0).toLocaleString(LOCALE[lang], options)
}

/** "5.000 KWD" in English, "5.000 د.ك" in Arabic. */
export function formatMoney(amount, { decimals = 3 } = {}, lang = current) {
  const n = Number(amount || 0).toFixed(decimals)
  return lang === 'ar' ? `${n} د.ك` : `${n} KWD`
}

/* ---------------- lookup ---------------- */
const RULES = { en: new Intl.PluralRules('en'), ar: new Intl.PluralRules('ar') }

function lookup(lang, key) {
  const a = DICT[lang]?.[key]
  if (a !== undefined) return a
  const b = DICT.en[key]
  if (b !== undefined) return b
  if (import.meta.env.DEV) console.warn(`[i18n] missing key: ${key}`)
  return key
}

function fill(text, vars) {
  if (!vars) return text
  return text.replace(/\{(\w+)\}/g, (m, name) => (vars[name] === undefined || vars[name] === null ? m : String(vars[name])))
}

/** Translate a key. With vars.count, picks the plural form. */
export function translate(lang, key, vars) {
  if (vars && typeof vars.count === 'number') {
    const form = RULES[lang]?.select(vars.count) || 'other'
    const found =
      DICT[lang]?.[`${key}_${form}`] ?? DICT[lang]?.[`${key}_other`] ??
      DICT.en[`${key}_${RULES.en.select(vars.count)}`] ?? DICT.en[`${key}_other`]
    if (found !== undefined) return fill(found, vars)
  }
  return fill(lookup(lang, key), vars)
}

/** Like translate, but placeholders may be React nodes. Returns an array. */
export function translateRich(lang, key, vars = {}) {
  const text = translate(lang, key, Object.fromEntries(Object.entries(vars).filter(([, v]) => typeof v !== 'object' || v === null)))
  return text.split(/(\{\w+\})/g).map((part, i) => {
    const m = part.match(/^\{(\w+)\}$/)
    if (m && vars[m[1]] !== undefined) {
      const node = vars[m[1]]
      return typeof node === 'object' && node !== null ? createElement(Fragment, { key: `r${i}` }, node) : String(node)
    }
    return part
  })
}

/** Arabic fields of a database row in place of the English ones. */
export function localize(row, lang = current) {
  if (!row || lang !== 'ar' || typeof row !== 'object') return row
  const out = { ...row }
  for (const [k, v] of Object.entries(row)) {
    if (!k.endsWith('_ar')) continue
    const filled = Array.isArray(v) ? v.length > 0 : typeof v === 'string' ? v.trim() !== '' : v != null
    if (filled) out[k.slice(0, -3)] = v
  }
  return out
}

/* ---------------- fonts ---------------- */
const FONT_HREF =
  'https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&family=Noto+Naskh+Arabic:wght@500;600;700&display=swap'

export function applyToDocument(lang) {
  const html = document.documentElement
  html.lang = lang
  html.dir = lang === 'ar' ? 'rtl' : 'ltr'
  if (lang === 'ar' && !document.getElementById('font-arabic')) {
    const link = document.createElement('link')
    link.id = 'font-arabic'
    link.rel = 'stylesheet'
    link.href = FONT_HREF
    document.head.appendChild(link)
  }
}

