/**
 * PAYMENTS  —  /admin/payments  (read-only)
 * Filled by the payment provider's server once MyFatoorah or Tap is added.
 * Nobody, not even an admin, can write this table from the browser.
 */

import { supabase } from '../../lib/supabase'
import { dateTime, must, useAdminQuery } from '../../lib/admin'
import { kwd } from '../../lib/courseHelpers'
import { AdminPage, Card, Empty, Query, Status } from '../../components/admin/AdminUI'

function Payments() {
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
    <AdminPage title="Payments" lead="Read-only. Online payment is not connected yet; plans are given by hand from a student's page.">
      <Card>
        <Query query={query} label="Loading payments…">
          {(list) =>
            list.length === 0 ? (
              <Empty>No payments yet. They will appear here once MyFatoorah or Tap is connected.</Empty>
            ) : (
              <ul className="adm-rows is-plain">
                {list.map((p) => (
                  <li key={p.id}>
                    <span className="main">
                      <strong>{p.profiles?.full_name || p.profiles?.email || 'Deleted account'}</strong>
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
