/**
 * Shared layout for Terms and Privacy.
 *
 * Shows a visible "draft" notice while the real text is unwritten, so nobody
 * mistakes placeholder copy for an actual policy. In Arabic a second notice
 * says the translation itself still needs a legal review.
 */

import PageHead from './PageHead'
import { useT } from '../../i18n/index.jsx'

function LegalPage({ title, sections }) {
  const { t } = useT()
  const review = t('info.legal.reviewNotice')
  return (
    <>
      <PageHead eyebrow={t('info.legal.eyebrow')} title={title} />

      <section className="band band--surface">
        <div className="wrap">
          <div className="prose">
            {review ? (
              <p className="note" role="note">
                <strong>{review}</strong>
              </p>
            ) : null}

            <p className="note">
              <strong>{t('info.legal.draftStrong')}</strong> {t('info.legal.draftText')}
            </p>

            {sections.map((section) => (
              <section key={section.heading}>
                <h2>{section.heading}</h2>
                <p>{section.body}</p>
              </section>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}

export default LegalPage
