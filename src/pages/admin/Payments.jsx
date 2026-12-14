/**
 * PAYMENTS  —  /admin/settings/payments (a tab of Settings, read-only)
 * Filled by the payment provider's server once MyFatoorah or Tap is added.
 * Nobody, not even an admin, can write this table from the browser.
 */

import { supabase } from '../../lib/supabase'
import { dateTime, must, useAdminQuery } from '../../lib/admin'
import { kwd } from '../../lib/courseHelpers'
import { Card, Empty, Query, Status } from '../../components/admin/AdminUI'
import { SettingsSection } from './SettingsHub'
import { useT } from '../../i18n/index.jsx'

const PROVIDERS = { myfatoorah: 'MyFatoorah', tap: 'Tap' }
const METHODS = { knet: 'admin.payments.method.knet', card: 'admin.payments.method.card' }

async function loadPayments() {
  const [payments, plans] = await Promise.all([
    supabase
      .from('payments')
      .select('id, amount_kwd, provider, provider_ref, method, status, created_at, plan_id, profiles(full_name, email)')
      .order('created_at', { ascending: false })
      .limit(500),
    supabase.from('plans').select('id, name'),
  ])
  const planName = new Map((plans.data || []).map((p) => [p.id, p.name]))
  return must(payments).map((p) => ({ ...p, planName: planName.get(p.plan_id) || p.plan_id || '' }))
}

function Payments() {
  const { t } = useT()
  const query = useAdminQuery('payments', loadPayments)

  return (
    <SettingsSection lead={t('admin.payments.lead')}>
      <Card>
        <Query query={query} label={t('admin.payments.loading')}>
          {(list) =>
            list.length === 0 ? (
              <Empty>{t('admin.payments.empty')}</Empty>
            ) : (
              <ul className="adm-rows is-plain">
                {list.map((p) => {
                  const method = String(p.method || '').toLowerCase()
                  return (
                    <li key={p.id}>
                      <span className="main">
                        <strong>{p.profiles?.full_name || p.profiles?.email || t('admin.payments.deletedAccount')}</strong>
                        <span>
                          {[
                            p.planName,
                            PROVIDERS[p.provider] || p.provider,
                            method ? (METHODS[method] ? t(METHODS[method]) : p.method) : null,
                            p.provider_ref ? t('admin.payments.reference', { ref: p.provider_ref }) : null,
                          ]
                            .filter(Boolean)
                            .join(' · ')}
                        </span>
                      </span>
                      <span className="meta">
                        <strong>{kwd(Number(p.amount_kwd))}</strong> <Status value={p.status}>{p.status === 'cancelled' ? t('admin.payments.cancelled') : null}</Status>
                        <br />
                        {dateTime(p.created_at)}
                      </span>
                    </li>
                  )
                })}
              </ul>
            )
          }
        </Query>
      </Card>
    </SettingsSection>
  )
}

export default Payments
