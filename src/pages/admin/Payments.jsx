/**
 * PAYMENTS  —  /admin/payments  (read-only)
 * Filled by the payment provider's server once MyFatoorah or Tap is added.
 * Nobody, not even an admin, can write this table from the browser.
 */

import { supabase } from '../../lib/supabase'
import { dateTime, must, useAdminQuery } from '../../lib/admin'
import { kwd } from '../../lib/courseHelpers'
import { AdminPage, Card, Empty, Query, Status } from '../../components/admin/AdminUI'
import { useT } from '../../i18n/index.jsx'

function Payments() {
  const { t } = useT()
  const query = useAdminQuery('payments', async () =>
    must(
      await supabase
        .from('payments')
        .select('id, amount_kwd, provider, provider_ref, method, status, created_at, plan_id, profiles(full_name, email)')
        .order('created_at', { ascending: false })
        .limit(500)
    )
  )

  return (
    <AdminPage title={t('admin.nav.payments')} lead={t('admin.payments.lead')}>
      <Card>
        <Query query={query} label={t('admin.payments.loading')}>
          {(list) =>
            list.length === 0 ? (
              <Empty>{t('admin.payments.empty')}</Empty>
            ) : (
              <ul className="adm-rows is-plain">
                {list.map((p) => (
                  <li key={p.id}>
                    <span className="main">
                      <strong>{p.profiles?.full_name || p.profiles?.email || t('admin.payments.deletedAccount')}</strong>
                      <span>
                        {p.plan_id} · {p.provider}
                        {p.method ? ` · ${p.method}` : ''}
                        {p.provider_ref ? ` · ${p.provider_ref}` : ''}
                      </span>
                    </span>
                    <span className="meta">
                      <strong>{kwd(Number(p.amount_kwd))}</strong> <Status value={p.status} />
                      <br />
                      {dateTime(p.created_at)}
                    </span>
                  </li>
                ))}
              </ul>
            )
          }
        </Query>
      </Card>
    </AdminPage>
  )
}

export default Payments
