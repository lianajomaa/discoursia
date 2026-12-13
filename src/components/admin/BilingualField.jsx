/**
 * BILINGUAL FIELD — one piece of course text in English and in Arabic.
 *
 * Wide screens: English on one side, Arabic on the other. Phones: stacked.
 * The Arabic box is right-to-left. When the English is filled in and the
 * Arabic is empty, a small "Arabic missing" marker shows by its label.
 *
 * With arReady false (database update 005 not run yet, so the *_ar columns
 * do not exist) only the English field shows, exactly as before.
 *
 *   <BilingualField label="Title" value={form.title} onChange={set('title')}
 *     arValue={form.title_ar} onArChange={set('title_ar')} arReady={ar} />
 *
 * kind: 'input' (default), 'textarea' or 'list' (a textarea, one item per line).
 */

import { useT } from '../../i18n/index.jsx'
import { arabicMissing } from '../../lib/adminCourse'
import { Field } from './AdminUI'

function Box({ kind, rows, value, onChange, ...rest }) {
  if (kind === 'textarea' || kind === 'list') {
    return <textarea rows={rows} value={value ?? ''} onChange={(e) => onChange(e.target.value)} {...rest} />
  }
  return <input value={value ?? ''} onChange={(e) => onChange(e.target.value)} {...rest} />
}

/** The small "Arabic missing" marker. */
export function MissingMark({ show }) {
  const { t } = useT()
  return show ? <span className="adm-missing">{t('common.arabicMissing')}</span> : null
}

function BilingualField({
  label,
  hint,
  arHint,
  optional,
  value,
  onChange,
  arValue,
  onArChange,
  arReady,
  kind = 'input',
  rows = 4,
  placeholder,
  arPlaceholder,
  required,
  ...rest
}) {
  const { t } = useT()
  const enHint = hint ?? (kind === 'list' ? t('ac.bi.onePerLine') : undefined)

  if (!arReady) {
    return (
      <Field label={label} hint={enHint} optional={optional}>
        <Box kind={kind} rows={rows} value={value} onChange={onChange} placeholder={placeholder} required={required} {...rest} />
      </Field>
    )
  }

  return (
    <div className="adm-bi">
      <Field
        label={
          <>
            {label}
            <em>{t('ac.bi.english')}</em>
          </>
        }
        hint={enHint}
        optional={optional}
      >
        <Box kind={kind} rows={rows} value={value} onChange={onChange} placeholder={placeholder} required={required} dir="ltr" lang="en" {...rest} />
      </Field>
      <Field
        label={
          <>
            {label}
            <em>{t('ac.bi.arabic')}</em>
            <MissingMark show={arabicMissing(value, arValue)} />
          </>
        }
        hint={arHint ?? (kind === 'list' ? t('ac.bi.onePerLine') : undefined)}
      >
        <Box kind={kind} rows={rows} value={arValue} onChange={onArChange} placeholder={arPlaceholder} dir="rtl" lang="ar" {...rest} />
      </Field>
    </div>
  )
}

/** Shown once on a page while the Arabic columns do not exist yet. */
export function ArabicPending({ show }) {
  const { t } = useT()
  return show ? <p className="notice adm-notice">{t('ac.bi.pending')}</p> : null
}

export default BilingualField
