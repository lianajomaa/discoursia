/**
 * CHECKOUT  —  /checkout/:planId
 *
 * This is the real checkout LAYOUT, built ahead of the payment integration so
 * the design is settled before the plumbing goes in.
 *
 * Every input is deliberately `disabled` and the page says plainly, twice,
 * that payment is not live. A page that looks like a working checkout and
 * accepts a card number while nothing is connected would let someone believe
 * they had paid. Until a provider is wired up, this collects nothing.
 *
 * WHEN PAYMENTS GO LIVE:
 *   1. Remove `disabled` from the fields and drop the <PreviewNotice /> block.
 *   2. Mount the provider's hosted fields inside `.co-card-fields` — do not
 *      hand-roll card inputs, it drags you into PCI scope for no benefit.
 *   3. Grant access on the SERVER after the provider confirms payment, via a
 *      webhook. Never from this component — the browser can be lied to.
 *
 * For Kuwait the realistic providers are MyFatoorah or Tap Payments, because
 * both support KNET, which most Kuwaiti customers expect to see. Stripe does
 * not support KNET.
 */

import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Lock, Mail, CreditCard, ShieldCheck } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useCatalog } from '../context/CatalogContext'
import { useT } from '../i18n/index.jsx'
import PageHead from '../components/academy/PageHead'

/* KWD is a three-decimal currency — 1 dinar is 1000 fils. Showing 3.00 instead
   of 3.000 is the kind of detail a Kuwaiti customer notices immediately.
   money() from useT() always gives three decimals: "5.000 KWD" / "5.000 د.ك". */

function PreviewNotice() {
  const { t } = useT()
  return (
    <div className="co-preview">
      <strong>{t('info.checkout.preview.strong')}</strong> {t('info.checkout.preview.text')}
    </div>
  )
}

function Checkout() {
  const { planId } = useParams()
  const { getPlan } = useCatalog()
  const { user, isAdmin } = useAuth()
  const { t, tr, isAr, money: kwd } = useT()
  const plan = getPlan(planId)

  /* unknown plan in the URL */
  if (!plan) {
    return (
      <>
        <PageHead
          eyebrow={t('info.checkout.eyebrow')}
          title={t('info.checkout.missing.title')}
          lead={t('info.checkout.missing.lead')}
        >
          <Link className="btn btn--light" to="/packages">
            {t('info.checkout.viewPackages')}<span className="arw">&rarr;</span>
          </Link>
        </PageHead>
      </>
    )
  }

  const isFree = plan.price === 0

  /* ------------------------------------------------------------------ free */
  if (isFree) {
    return (
      <>
        <PageHead
          eyebrow={t('info.checkout.eyebrow')}
          title={t('info.checkout.free.title')}
          lead={t('info.checkout.free.lead')}
        >
          <Link className="btn btn--light" to="/courses">
            {t('info.checkout.free.browse')}<span className="arw">&rarr;</span>
          </Link>
          <Link className="btn btn--outline-light" to="/packages">
            {t('info.checkout.free.compare')}
          </Link>
        </PageHead>

        <section className="band band--surface">
          <div className="wrap">
            <div className="eyebrow">{t('info.checkout.free.eyebrow')}</div>
            <h2 className="section-title">{plan.tagline}</h2>

            <div className="grid grid--3" style={{ marginTop: '44px' }}>
              {plan.features.map((feature) => (
                <div className="cell" key={feature}>
                  <h3 style={{ fontSize: '1.2rem' }}>{feature}</h3>
                </div>
              ))}
            </div>

            <p className="section-sub" style={{ marginTop: '36px' }}>
              {t('info.checkout.free.notIncluded', {
                list: isAr ? plan.notIncluded.join('، ') : plan.notIncluded.join(', ').toLowerCase(),
              })}
            </p>
          </div>
        </section>
      </>
    )
  }

  /* ------------------------------------------------------------------ paid */
  return (
    <>
      <PageHead
        tight
        eyebrow={t('info.checkout.eyebrow')}
        title={t('info.checkout.paid.title')}
        lead={t('info.checkout.paid.lead', { plan: plan.name })}
      />

      <section className="band band--surface" style={{ paddingTop: 'clamp(34px, 4vw, 52px)' }}>
        <div className="wrap">
          <Link className="co-back" to="/packages">
            <ArrowLeft size={15} aria-hidden="true" />
            {t('info.checkout.back')}
          </Link>

          <div className="checkout">
            <PreviewNotice />

            {/* ------------------------------ left: the form ------------------ */}
            <div>
              {/* step 1 */}
              <div className="co-step">
                <div className="co-step-head">
                  <span className="n">1</span>
                  <h2>{t('info.checkout.step1')}</h2>
                </div>

                <div className="co-fields">
                  <label className="co-field">
                    <span>{t('info.checkout.name')}</span>
                    <input type="text" placeholder={t('info.checkout.namePh')} disabled />
                  </label>

                  <label className="co-field">
                    <span>{t('info.checkout.email')}</span>
                    <input type="email" placeholder="you@example.com" disabled />
                    <small>{t('info.checkout.emailHint')}</small>
                  </label>

                  <label className="co-field">
                    <span>{t('info.checkout.org')} <em>{t('info.checkout.optional')}</em></span>
                    <input type="text" placeholder={t('info.checkout.orgPh')} disabled />
                  </label>
                </div>
              </div>

              {/* step 2 */}
              <div className="co-step">
                <div className="co-step-head">
                  <span className="n">2</span>
                  <h2>{t('info.checkout.step2')}</h2>
                </div>

                <div className="co-methods" role="group" aria-label={t('info.checkout.methodLabel')}>
                  <label className="co-method is-on">
                    <input type="radio" name="method" defaultChecked disabled />
                    <span className="mk">{t('info.checkout.knet')}</span>
                    <span className="ms">{t('info.checkout.knetSub')}</span>
                  </label>
                  <label className="co-method">
                    <input type="radio" name="method" disabled />
                    <span className="mk">
                      <CreditCard size={15} aria-hidden="true" /> {t('info.checkout.card')}
                    </span>
                    <span className="ms">{t('info.checkout.cardSub')}</span>
                  </label>
                </div>

                <div className="co-card-fields">
                  <label className="co-field">
                    <span>{t('info.checkout.cardNumber')}</span>
                    <input type="text" inputMode="numeric" placeholder="•••• •••• •••• ••••" disabled />
                  </label>

                  <div className="co-row">
                    <label className="co-field">
                      <span>{t('info.checkout.expiry')}</span>
                      <input type="text" placeholder={t('info.checkout.expiryPh')} disabled />
                    </label>
                    <label className="co-field">
                      <span>{t('info.checkout.cvc')}</span>
                      <input type="text" placeholder="•••" disabled />
                    </label>
                  </div>
                </div>

                <p className="co-secure">
                  <Lock size={14} aria-hidden="true" />
                  {t('info.checkout.secure')}
                </p>
              </div>

              {/* step 3 */}
              <div className="co-step">
                <div className="co-step-head">
                  <span className="n">3</span>
                  <h2>{t('info.checkout.step3')}</h2>
                </div>

                <label className="co-check">
                  <input type="checkbox" disabled />
                  <span>
                    {tr('info.checkout.agree', {
                      terms: <Link to="/terms">{t('info.checkout.terms')}</Link>,
                      privacy: <Link to="/privacy">{t('info.checkout.privacy')}</Link>,
                    })}
                  </span>
                </label>

                <button type="button" className="btn btn--solid co-pay" disabled>
                  {t('info.checkout.pay', { amount: kwd(plan.price) })}
                </button>

                <p className="co-fine">{t('info.checkout.fine')}</p>
              </div>

              {/* the honest route to actually enrolling, today */}
              <div className="b2b" style={{ marginTop: '34px' }}>
                <div>
                  <h3>{t('info.checkout.enrolNow.title')}</h3>
                  <p>{t('info.checkout.enrolNow.text', { plan: plan.name })}</p>
                </div>
                {/* a student asks the team from Help (part 10); a visitor uses Contact */}
                <Link className="btn btn--solid" to={user && !isAdmin ? '/help?topic=plan#message' : '/contact'}>
                  <Mail size={15} aria-hidden="true" />
                  {t('info.checkout.contact')}
                </Link>
              </div>
            </div>

            {/* ------------------------------ right: the summary -------------- */}
            <aside className="summary">
              <div className="summary-head">{t('info.checkout.summary')}</div>

              <div className="summary-body">
                <div className="summary-plan">
                  <span className="pn">{plan.name}</span>
                  <span className="pp">{kwd(plan.price)}</span>
                </div>
                {plan.tagline ? <p className="summary-tag">{plan.tagline}</p> : null}

                <ul className="summary-list">
                  {plan.features.map((feature) => (
                    <li key={feature}>{feature}</li>
                  ))}
                </ul>

                <div className="summary-rows">
                  <div className="summary-row">
                    <span>{t('info.checkout.subtotal')}</span>
                    <span>{kwd(plan.price)}</span>
                  </div>
                  <div className="summary-row">
                    <span>{t('info.checkout.tax')}</span>
                    <span>—</span>
                  </div>
                </div>

                <div className="summary-total">
                  <span>{t('info.checkout.total')}</span>
                  <span className="t">{kwd(plan.price)}</span>
                </div>

                <Link className="summary-change" to="/packages">
                  {t('info.checkout.change')}
                </Link>
              </div>

              <div className="summary-foot">
                <ShieldCheck size={16} aria-hidden="true" />
                <span>
                  <strong>{t('info.checkout.foot.strong')}</strong> {t('info.checkout.foot.text')}
                </span>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  )
}

export default Checkout
