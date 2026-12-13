/**
 * LANGUAGE (English and Arabic)
 * ---------------------------------------------------------------------------
 * A small home-made translation layer, no library:
 *
 *   const { t, tr, lang, isAr, date, num, money, loc } = useT()
 *   t('home.hero.title')                     -> text
 *   t('admin.tile.change', { n: 3 })         -> "{n}" filled in
 *   t('lesson.count', { count: 4 })          -> picks lesson.count_one / _other
 *                                               (Arabic: _zero _one _two _few _many _other)
 *   tr('admin.act.signup', { who: <strong>Sara</strong> })  -> React nodes
 *   loc(row)   -> copy of a database row with Arabic fields (title_ar ...)
 *                 used in place of the English ones when Arabic is on and
 *                 the Arabic is not empty
 *
 * The words live in src/i18n/en/*.js and src/i18n/ar/*.js: one file per area,
 * each exporting a flat object of keys. Every file is picked up automatically.
 * A key missing in Arabic falls back to English.
 *
 * The choice is kept in the browser (localStorage) and, for signed-in
 * students, on their profile (profiles.language), so it follows them.
 * html lang and dir are set here; Arabic fonts load only when Arabic is on.
 * ---------------------------------------------------------------------------
 */

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import {
  LANGS, STORE_KEY, applyToDocument, formatDate, formatMoney, formatNumber,
  localize, setCurrentLang, translate, translateRich,
} from './core'

/* ---------------- provider ---------------- */
const LanguageContext = createContext(null)

export function LanguageProvider({ children }) {
  const { user, profile } = useAuth()
  // A choice made in this browser (kept in localStorage), or null
  const [choice, setChoice] = useState(() => {
    try {
      const saved = localStorage.getItem(STORE_KEY)
      return LANGS.includes(saved) ? saved : null
    } catch {
      return null
    }
  })
  const savedOnProfile = user && LANGS.includes(profile?.language) ? profile.language : null
  // This browser's choice wins; otherwise the profile's; otherwise English.
  const lang = choice || savedOnProfile || 'en'
  // plain helpers (kwd, dates) read this while the pages draw
  setCurrentLang(lang)
  const synced = useRef(null)

  useEffect(() => {
    setCurrentLang(lang)
    applyToDocument(lang)
  }, [lang])

  // Signed in with a choice made here: keep the profile in step, so the
  // language follows the student to other devices.
  useEffect(() => {
    if (!user || !savedOnProfile || !choice || choice === savedOnProfile) return
    if (synced.current === `${user.id}:${choice}`) return
    synced.current = `${user.id}:${choice}`
    supabase?.from('profiles').update({ language: choice }).eq('id', user.id).then(() => {})
  }, [user, savedOnProfile, choice])

  const setLang = useCallback((next) => {
    if (!LANGS.includes(next)) return
    setCurrentLang(next)
    setChoice(next)
    try {
      localStorage.setItem(STORE_KEY, next)
    } catch {
      /* ignore */
    }
  }, [])

  const value = useMemo(
    () => ({
      lang,
      setLang,
      isAr: lang === 'ar',
      dir: lang === 'ar' ? 'rtl' : 'ltr',
      t: (key, vars) => translate(lang, key, vars),
      tr: (key, vars) => translateRich(lang, key, vars),
      date: (value, style) => formatDate(value, style, lang),
      num: (value, options) => formatNumber(value, lang, options),
      money: (amount, options) => formatMoney(amount, options, lang),
      loc: (row) => localize(row, lang),
    }),
    [lang, setLang]
  )

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

/** The language tools. See the top of this file. */
// eslint-disable-next-line react-refresh/only-export-components
export function useT() {
  const ctx = useContext(LanguageContext)
  if (!ctx) throw new Error('useT must be used inside LanguageProvider')
  return ctx
}
