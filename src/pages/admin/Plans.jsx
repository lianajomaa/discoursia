/**
 * PLANS AND PRICES  —  /admin/settings/plans (a tab of Settings)
 * The packages on /packages and at checkout. A plan students hold cannot be
 * deleted, so plans are switched off ("not shown") instead.
 */

import { useState } from 'react'
import { supabase } from '../../lib/supabase'
import { kwd } from '../../lib/courseHelpers'
import { linesToList, listToLines, must, slugify, swapOrder, useAdminQuery } from '../../lib/admin'
import { hasAr } from '../../lib/adminCourse'
import { useCatalog } from '../../context/CatalogContext'
import { useT } from '../../i18n/index.jsx'
import BilingualField, { ArabicPending } from '../../components/admin/BilingualField'
import { SettingsSection } from './SettingsHub'
import {
  Card,
  Empty,
  MoveButtons,
  Query,
  Status,
  StickySave,
  TextInput,
  Toggle,
  useAdmin,
  useSave,
  useUnsavedWarning,
} from '../../components/admin/AdminUI'

// Arabic fields (update 005); lists are kept as lines while editing
const AR_TEXT = ['name', 'tagline', 'cta', 'badge']
const AR_LISTS = ['features', 'not_included']

const toForm = (p, ar) => ({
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
  ...(ar
    ? {
        ...Object.fromEntries(AR_TEXT.map((k) => [`${k}_ar`, p[`${k}_ar`] || ''])),
        ...Object.fromEntries(AR_LISTS.map((k) => [`${k}_ar`, listToLines(p[`${k}_ar`])])),
      }
    : {}),
})

function PlanForm({ plan, onSaved, onCancel }) {
  const { t } = useT()
  const { confirm } = useAdmin()
  const [run, busy] = useSave()
  const ar = hasAr(plan, 'name_ar')
  const initial = toForm(plan, ar)
  const [form, setForm] = useState(initial)
  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }))
  const dirty = JSON.stringify(form) !== JSON.stringify(initial)
  useUnsavedWarning(dirty)

  const price = Number(form.price_kwd)
  const problem =
    !form.name.trim()
      ? t('ac.plans.problemName')
      : !Number.isFinite(price) || price < 0
        ? t('ac.plans.problemPrice')
        : !form.all_courses && !(Number.isInteger(Number(form.course_limit)) && Number(form.course_limit) >= 0)
          ? t('ac.plans.problemLimit')
          : ''

  const bi = (key) => ({ value: form[key], onChange: set(key), arValue: form[`${key}_ar`], onArChange: set(`${key}_ar`), arReady: ar })
  const priceField = (
    <TextInput
      label={t('ac.plans.price')}
      type="number"
      min={0}
      step={0.001}
      inputMode="decimal"
      value={form.price_kwd}
      onChange={set('price_kwd')}
      onBlur={() => Number.isFinite(price) && set('price_kwd')(price.toFixed(3))}
      hint={Number.isFinite(price) ? t('ac.plans.shownAs', { price: price === 0 ? t('ac.plans.free') : kwd(price) }) : ''}
      required
    />
  )

  const save = async (event) => {
    event.preventDefault()
    if (problem) return
    if (plan.is_active && !form.is_active) {
      const ok = await confirm({
        title: t('ac.plans.stopTitle', { name: plan.name }),
        body: t('ac.plans.stopBody'),
        action: t('ac.plans.stop'),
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
            // only once the Arabic columns exist
            ...(ar
              ? {
                  ...Object.fromEntries(AR_TEXT.map((k) => [`${k}_ar`, form[`${k}_ar`].trim()])),
                  ...Object.fromEntries(AR_LISTS.map((k) => [`${k}_ar`, linesToList(form[`${k}_ar`])])),
                }
              : {}),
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
    }, t('ac.plans.saved', { name: form.name.trim() }))
  }

  return (
    <form className="adm-form adm-plan-form" onSubmit={save}>
      {ar ? (
        <>
          <BilingualField {...bi('name')} label={t('ac.plans.name')} required maxLength={80} />
          <div className="adm-two">{priceField}</div>
        </>
      ) : (
        <div className="adm-two">
          <TextInput label={t('ac.plans.name')} value={form.name} onChange={set('name')} required maxLength={80} />
          {priceField}
        </div>
      )}
      <BilingualField {...bi('tagline')} label={t('ac.plans.tagline')} optional maxLength={300} />
      <BilingualField {...bi('features')} kind="list" label={t('ac.plans.features')} rows={4} />
      <BilingualField {...bi('not_included')} kind="list" label={t('ac.plans.notIncluded')} hint={t('ac.plans.notIncludedHint')} rows={2} />
      {ar ? (
        <>
          <BilingualField {...bi('cta')} label={t('ac.plans.cta')} maxLength={60} placeholder="Choose Pro" arPlaceholder="اختر Pro" />
          <BilingualField {...bi('badge')} label={t('ac.plans.badge')} optional maxLength={40} placeholder="Best value" arPlaceholder="الأفضل قيمة" />
        </>
      ) : (
        <div className="adm-two">
          <TextInput label={t('ac.plans.cta')} value={form.cta} onChange={set('cta')} maxLength={60} placeholder="Choose Pro" />
          <TextInput label={t('ac.plans.badge')} optional value={form.badge} onChange={set('badge')} maxLength={40} placeholder="Best value" />
        </div>
      )}
      <Toggle label={t('ac.plans.every')} hint={t('ac.plans.everyHint')} checked={form.all_courses} onChange={set('all_courses')} />
      {!form.all_courses ? (
        <TextInput
          label={t('ac.plans.limit')}
          hint={t('ac.plans.limitHint')}
          type="number"
          min={0}
          step={1}
          value={form.course_limit}
          onChange={set('course_limit')}
        />
      ) : null}
      <Toggle label={t('ac.plans.certificates')} checked={form.includes_certificate} onChange={set('includes_certificate')} />
      <Toggle label={t('ac.plans.recommended')} hint={t('ac.plans.recommendedHint')} checked={form.highlighted} onChange={set('highlighted')} />
      <Toggle label={t('ac.plans.shown')} checked={form.is_active} onChange={set('is_active')} />
      {problem && dirty ? (
        <p className="adm-unsaved" role="alert">
          {problem}
        </p>
      ) : null}
      <StickySave dirty={dirty} busy={busy}>
        {t('ac.plans.save')}
      </StickySave>
      <div className="adm-form-actions">
        <button type="button" className="btn btn--ghost btn--sm" onClick={onCancel}>
          {t('common.close')}
        </button>
      </div>
    </form>
  )
}

function NewPlan({ nextOrder, onCreated, onCancel }) {
  const { t } = useT()
  const [run, busy] = useSave()
  const [name, setName] = useState('')
  // the internal name comes from the title (a short code when it has no Latin letters)
  const [fallback] = useState(() => `plan-${Date.now().toString(36)}`)
  const id = name.trim() ? slugify(name).slice(0, 60) || fallback : ''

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
    }, t('ac.plans.created'))
  }

  return (
    <Card title={t('ac.plans.newTitle')}>
      <form className="adm-form adm-inline-form" onSubmit={create}>
        <TextInput label={t('ac.plans.name')} value={name} onChange={setName} required maxLength={80} autoFocus hint={id ? `${t('admin.plans.newHint')} ${t('ac.plans.checkoutHint', { path: `/checkout/${id}` })}` : t('admin.plans.newHint')} />
        <div className="adm-form-actions">
          <button type="submit" className="btn btn--solid btn--sm" disabled={busy || !id}>
            {busy ? t('ac.creating') : t('ac.plans.create')}
          </button>
          <button type="button" className="btn btn--ghost btn--sm" onClick={onCancel}>
            {t('common.cancel')}
          </button>
        </div>
      </form>
    </Card>
  )
}

function Plans() {
  const { t } = useT()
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
    }, t('ac.orderSaved'))
    if (done) catalog.reload()
  }

  return (
    <SettingsSection
      lead={t('ac.plans.lead')}
      actions={
        !adding ? (
          <button type="button" className="btn btn--solid btn--sm" onClick={() => setAdding(true)}>
            {t('ac.plans.add')}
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

      <ArabicPending show={query.status === 'ready' && query.data?.length > 0 && !hasAr(query.data[0], 'name_ar')} />

      <Card>
        <Query query={query} label={t('ac.plans.loading')}>
          {(list) =>
            list.length === 0 ? (
              <Empty>{t('ac.plans.empty')}</Empty>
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
                        {Number(plan.price_kwd) === 0 ? t('ac.plans.free') : kwd(plan.price_kwd)} ·{' '}
                        {plan.course_limit == null ? t('ac.plans.everyCourse') : t('ac.plans.courseCount', { count: plan.course_limit })}
                        {plan.includes_certificate ? ` · ${t('ac.plans.withCertificates')}` : ''}
                        {plan.highlighted ? ` · ${t('ac.plans.isRecommended')}` : ''}
                      </span>
                    </span>
                    <span className="meta">
                      {plan.is_active ? <Status value="published">{t('ac.plans.statusShown')}</Status> : <Status value="draft">{t('ac.plans.statusHidden')}</Status>}
                      <button type="button" className="adm-textlink" onClick={() => setOpen(open === plan.id ? null : plan.id)}>
                        {open === plan.id ? t('common.close') : t('ac.edit')}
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
    </SettingsSection>
  )
}

export default Plans
