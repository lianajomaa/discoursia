/**
 * Redraws the pages when the language changes, so every word, date and
 * price switches at once (the data stays loaded in the providers above).
 */

import { Fragment } from 'react'
import { useT } from './index.jsx'

function LanguageKeyed({ children }) {
  const { lang } = useT()
  return <Fragment key={lang}>{children}</Fragment>
}

export default LanguageKeyed
