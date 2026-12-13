/**
 * PRIVACY POLICY  —  /privacy
 *
 * PLACEHOLDER. Not legal advice. Once accounts and payments exist you will be
 * handling personal data and must describe it accurately — what you collect,
 * why, who processes it, and how long you keep it.
 *
 * The text lives in src/i18n/en/info.js and src/i18n/ar/info.js
 * (info.privacy.<section>.h for the heading, .p for the paragraph).
 */

import LegalPage from '../components/academy/LegalPage'
import { useT } from '../i18n/index.jsx'

const sections = ['collect', 'use', 'share', 'keep', 'rights', 'contact']

function Privacy() {
  const { t } = useT()
  return (
    <LegalPage
      title={t('info.privacy.title')}
      sections={sections.map((key) => ({
        heading: t(`info.privacy.${key}.h`),
        body: t(`info.privacy.${key}.p`),
      }))}
    />
  )
}

export default Privacy
