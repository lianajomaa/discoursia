/**
 * LANGUAGE SWITCH — "EN" and "العربية". Used in the header, the mobile menu,
 * the footer and the lesson bar. tone: 'dark' (on navy) or 'light'.
 */

import { useT } from '../i18n/index.jsx'

function LanguageSwitch({ tone = 'dark', className = '' }) {
  const { lang, setLang, t } = useT()
  return (
    <div className={`lang-switch is-${tone} ${className}`} role="group" aria-label={t('common.language')}>
      <button type="button" lang="en" aria-pressed={lang === 'en'} onClick={() => setLang('en')}>
        EN
      </button>
      <button type="button" lang="ar" aria-pressed={lang === 'ar'} onClick={() => setLang('ar')}>
        العربية
      </button>
    </div>
  )
}

export default LanguageSwitch
