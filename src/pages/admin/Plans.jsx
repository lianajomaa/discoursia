/**
 * PLANS AND PRICES  —  /admin/plans
 * The packages on /packages and at checkout. A plan students hold cannot be
 * deleted, so plans are switched off ("not shown") instead.
 */

import { useState } from 'react'
import { supabase } from '../../lib/supabase'
import { kwd } from '../../lib/courseHelpers'
import { linesToList, listToLines, must, slugify, swapOrder, useAdminQuery } from '../../lib/admin'
import { useCatalog } from '../../context/CatalogContext'
import {
  AdminPage,
  Card,
  Empty,
  ListInput,
  MoveButtons,
  Query,
  SaveButton,
  Status,
  TextInput,
  Toggle,
  useAdmin,
  useSave,
  useUnsavedWarning,
} from '../../components/admin/AdminUI'

const toForm = (p) => ({
  name: p.name,
  price_kwd: Number(p.price_kwd).toFixed(3),
  tagline: p.tagline,
  features: listToLines(p.features),
  not_included: listToLines(p.not_included),
  cta: p.cta,
  badge: p.badge || '',
  highlighted: p.highlighted,
  all_courses: p.course_limit == null,
  course_limit: p.course_limit == null ? '1' : String(p.course_limit),
  includes_certificate: p.includes_certificate,
  is_active: p.is_active,
})

function PlanForm({ plan, onSaved, onCancel }) {
  const { confirm } = useAdmin()
  const [run, busy] = useSave()
  const initial = toForm(plan)
  const [form, setForm] = useState(initial)
  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }))
  const dirty = JSON.stringify(form) !== JSON.stringify(initial)
  useUnsavedWarning(dirty)

  const price = Number(form.price_kwd)
  const problem =
    !form.name.trim()
      ? 'Give the plan a name.'
      : !Number.isFinite(price) || price < 0
        ? 'The price must be 0 or more.'
        : !form.all_courses && !(Number.isInteger(Number(form.course_limit)) && Number(form.course_limit) >= 0)
          ? 'The number of courses must be a whole number.'
          : ''

  const save = async (event) => {
    event.preventDefault()
    if (problem) return
    if (plan.is_active && !form.is_active) {
      const ok = await confirm({
        title: `Stop showing ${plan.name}?`,
        body: 'It disappears from the packages page and checkout. Students who already have it keep it until it ends.',
        action: 'Stop showing',
        danger: false,
      })
      if (!ok) return
    }
    await run(async () => {
      const row = must(
        await supabase
          .from('plans')
          .update({
            name: form.name.trim(),
            price_kwd: Math.round(price * 1000) / 1000,
            tagline: form.tagline.trim(),
            features: linesToList(form.features),
            not_included: linesToList(form.not_included),
            cta: form.cta.trim(),
            badge: form.badge.trim() || null,
            highlighted: form.highlighted,
            course_limit: form.all_courses ? null : Number(form.course_limit),
            includes_certificate: form.includes_certificate,
            is_active: form.is_active,
          })
          .eq('id', plan.id)
          .select('*')
          .single()
      )
      // only one package carries the "recommended" look
      if (row.highlighted && !plan.highlighted) {
        must(await supabase.from('plans').update({ highlighted: false }).neq('id', plan.id).eq('highlighted', true))
      }
      onSaved(row)
    }, `${form.name.trim()} saved.`)
  }

  return (
    <form className="adm-form adm-plan-form" onSubmit={save}>
      <div className="adm-two">
        <TextInput label="Name" value={form.name} onChange={set('name')} required maxLength={80} />
        <TextInput
          label="Price (KWD)"
          type="number"
          min={0}
          step={0.001}
          inputMode="decimal"
          value={form.price_kwd}
          onChange={set('price_kwd')}
          onBlur={() => Number.isFinite(price) && set('price_kwd')(price.toFixed(3))}
          hint={Number.isFinite(price) ? `Shown as ${price === 0 ? 'Free' : kwd(price)}` : ''}
          required
        />
      </div>
      <TextInput label="Short line" optional value={form.tagline} onChange={set('tagline')} maxLength={300} />
      <ListInput label="What is included" value={form.features} onChange={set('features')} rows={4} />
      <ListInput label="Not included" hint="One per line. Shown crossed out." value={form.not_included} onChange={set('not_included')} rows={2} />
      <div className="adm-two">
        <TextInput label="Button text" value={form.cta} onChange={set('cta')} maxLength={60} placeholder="Choose Pro" />
        <TextInput label="Badge" optional value={form.badge} onChange={set('badge')} maxLength={40} placeholder="Best value" />
      </div>
      <Toggle label="Every course" hint="Unlocks the whole library." checked={form.all_courses} onChange={set('all_courses')} />
      {!form.all_courses ? (
        <TextInput
          label="Number of courses"
          hint="0 means preview lessons only. Students choose which courses to unlock."
          type="number"
          min={0}
          step={1}
          value={form.course_limit}
          onChange={set('course_limit')}
        />
      ) : null}
      <Toggle label="Includes certificates" checked={form.includes_certificate} onChange={set('includes_certificate')} />
      <Toggle label="Recommended" hint="The highlighted package. Only one can be." checked={form.highlighted} onChange={set('highlighted')} />
      <Toggle label="Shown on the site" checked={form.is_active} onChange={set('is_active')} />
      <div className="adm-form-actions">
        <SaveButton busy={busy} disabled={busy || !dirty || Boolean(problem)}>
          Save plan
        </SaveButton>
        {problem && dirty ? <span className="adm-unsaved">{problem}</span> : dirty ? <span className="adm-unsaved">Unsaved changes</span> : null}
        <button type="button" className="btn btn--ghost btn--sm" onClick={onCancel}>
          Close
        </button>
      </div>
    </form>
  )
}

function NewPlan({ nextOrder, onCreated, onCancel }) {
  const [run, busy] = useSave()
  const [name, setName] = useState('')
  const id = slugify(name).slice(0, 60)

  const create = async (event) => {
    event.preventDefault()
    await run(async () => {
      const row = must(
        await supabase
          .from('plans')
          .insert({ id, name: name.trim(), price_kwd: 0, cta: `Choose ${name.trim()}`.slice(0, 60), course_limit: 1, is_active: false, sort_order: nextOrder })
          .select('*')
          .single()
      )
      onCreated(row)
    }, 'Plan created. It is hidden until you switch on “Shown on the site”.')
  }

  return (
    <Card title="New plan">
      <form className="adm-form adm-inline-form" onSubmit={create}>
        <TextInput label="Name" value={name} onChange={setName} required maxLength={80} autoFocus hint={id ? `Checkout address: /checkout/${id} (cannot be changed later)` : ''} />
        <div className="adm-form-actions">
          <button type="submit" className="btn btn--solid btn--sm" disabled={busy || !id}>
            {busy ? 'Creating…' : 'Create plan'}
          </button>
          <button type="button" className="btn btn--ghost btn--sm" onClick={onCancel}>
            Cancel
          </button>
        </div>
      </form>
    </Card>
  )
}

function Plans() {
  const catalog = useCatalog()
  const [run, busy] = useSave()
  const [open, setOpen] = useState(null)
  const [adding, setAdding] = useState(false)
  const query = useAdminQuery('plans', async () => must(await supabase.from('plans').select('*').order('sort_order').order('created_at')))

  const saved = (row) => {
    query.setData((list) =>
      list.map((p) => (p.id === row.id ? row : row.highlighted && p.highlighted ? { ...p, highlighted: false } : p))
    )
    catalog.reload()
  }

  const move = async (list, index, direction) => {
    const a = list[index]
    const b = list[index + direction]
    const done = await run(async () => {
      const { aValue, bValue } = await swapOrder('plans', 'sort_order', a, b)
      query.setData((all) =>
        all
          .map((p) => (p.id === a.id ? { ...p, sort_order: aValue } : p.id === b.id ? { ...p, sort_order: bValue } : p))
          .sort((x, y) => x.sort_order - y.sort_order)
      )
    }, 'Order saved.')
    if (done) catalog.reload()
  }

  return (
    <AdminPage
      title="Plans and prices"
      lead="Prices are in KWD. The order here is the order on the packages page."
      actions={
        !adding ? (
          <button type="button" className="btn btn--solid btn--sm" onClick={() => setAdding(true)}>
            Add a plan
          </button>
        ) : null
      }
    >
      {adding ? (
        <NewPlan
          nextOrder={Math.max(0, ...(query.data || []).map((p) => p.sort_order)) + 1}
          onCancel={() => setAdding(false)}
          onCreated={(row) => {
            query.setData((list) => [...list, row])
            setAdding(false)
            setOpen(row.id)
          }}
        />
      ) : null}

      <Card>
        <Query query={query} label="Loading plans…">
          {(list) =>
            list.length === 0 ? (
              <Empty>No plans yet.</Empty>
            ) : (
              <ul className="adm-rows is-plain">
                {list.map((plan, i) => (
                  <li key={plan.id} className={open === plan.id ? 'is-open' : ''}>
                    <MoveButtons
                      label={plan.name}
                      onUp={i > 0 && !busy ? () => move(list, i, -1) : null}
                      onDown={i < list.length - 1 && !busy ? () => move(list, i, 1) : null}
                    />
                    <span className="main">
                      <button type="button" className="adm-title-link" onClick={() => setOpen(open === plan.id ? null : plan.id)}>
                        {plan.name}
                      </button>
                      <span>
                        {Number(plan.price_kwd) === 0 ? 'Free' : kwd(plan.price_kwd)} ·{' '}
                        {plan.course_limit == null ? 'every course' : `${plan.course_limit} course${plan.course_limit === 1 ? '' : 's'}`}
                        {plan.includes_certificate ? ' · certificates' : ''}
                        {plan.highlighted ? ' · recommended' : ''}
                      </span>
                    </span>
                    <span className="meta">
                      {plan.is_active ? <Status value="published">Shown</Status> : <Status value="draft">Hidden</Status>}
                      <button type="button" className="adm-textlink" onClick={() => setOpen(open === plan.id ? null : plan.id)}>
                        {open === plan.id ? 'Close' : 'Edit'}
                      </button>
                    </span>
                    {open === plan.id ? (
                      <div className="adm-row-body">
                        <PlanForm key={plan.updated_at} plan={plan} onSaved={saved} onCancel={() => setOpen(null)} />
                      </div>
                    ) : null}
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

export default Plans
