/**
 * TERMS & CONDITIONS  —  /terms
 *
 * PLACEHOLDER. This is not legal advice and is not a usable policy.
 * Have a lawyer draft the real terms before taking payments, especially
 * around refunds, which are regulated.
 *
 * The text lives in src/i18n/en/info.js and src/i18n/ar/info.js
 * (info.terms.<section>.h for the heading, .p for the paragraph).
 */

import LegalPage from '../components/academy/LegalPage'
import { useT } from '../i18n/index.jsx'

const sections = ['use', 'access', 'pay', 'cert', 'ip', 'contact']

function Terms() {
  const { t } = useT()
  return (
    <LegalPage
      title={t('info.terms.title')}
      sections={sections.map((key) => ({
        heading: t(`info.terms.${key}.h`),
        body: t(`info.terms.${key}.p`),
      }))}
    />
  )
}

export default Terms
