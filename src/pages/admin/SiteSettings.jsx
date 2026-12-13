/**
 * SITE SETTINGS  —  /admin/settings
 * The contact email (Contact page) and the LinkedIn link (Contact page and
 * footer). Both are required: the Contact page promises "two ways" to reach us.
 */

import { useState } from 'react'
import { supabase } from '../../lib/supabase'
import { must, useAdminQuery } from '../../lib/admin'
import { looksLikeEmail } from '../../lib/authMessages'
import { useCatalog } from '../../context/CatalogContext'
import { AdminPage, Card, Query, SaveButton, TextInput, useSave, useUnsavedWarning } from '../../components/admin/AdminUI'
import { useT } from '../../i18n/index.jsx'

function SettingsForm({ settings, onSaved }) {
  const { t } = useT()
  const [run, busy] = useSave()
  const links = settings.social_links || {}
  const initial = { contact_email: settings.contact_email || '', linkedin: links.linkedin || '' }
  const [form, setForm] = useState(initial)
  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }))
  const dirty = JSON.stringify(form) !== JSON.stringify(initial)
  useUnsavedWarning(dirty)

  const problem = !looksLikeEmail(form.contact_email.trim())
    ? t('admin.settings.badEmail')
    : !/^https:\/\/\S+$/i.test(form.linkedin.trim())
      ? t('admin.settings.badLinkedin')
      : ''

  const save = async (event) => {
    event.preventDefault()
    if (problem) return
    await run(async () => {
      const rows = must(
        await supabase
          .from('site_settings')
          .upsert([
            { key: 'contact_email', value: form.contact_email.trim(), is_public: true },
            // keep any other links already stored; change only LinkedIn
            { key: 'social_links', value: { ...links, linkedin: form.linkedin.trim() }, is_public: true },
          ])
          .select('key, value')
      )
      onSaved(rows)
    }, t('admin.settings.savedOk'))
  }

  return (
    <form className="adm-form" onSubmit={save}>
      <Card title={t('admin.settings.email.title')} lead={t('admin.settings.email.lead')}>
        <TextInput label={t('admin.settings.email.label')} type="email" dir="ltr" value={form.contact_email} onChange={set('contact_email')} required maxLength={320} />
      </Card>
      <Card title={t('admin.settings.linkedin.title')} lead={t('admin.settings.linkedin.lead')}>
        <TextInput
          label={t('admin.settings.linkedin.label')}
          type="url"
          dir="ltr"
          placeholder="https://www.linkedin.com/company/…"
          value={form.linkedin}
          onChange={set('linkedin')}
          required
          maxLength={300}
        />
      </Card>
      <div className="adm-form-actions adm-sticky">
        <SaveButton busy={busy} disabled={busy || !dirty || Boolean(problem)}>
          {t('admin.settings.save')}
        </SaveButton>
        {problem && dirty ? <span className="adm-unsaved">{problem}</span> : dirty ? <span className="adm-unsaved">{t('admin.settings.unsaved')}</span> : null}
      </div>
    </form>
  )
}

function SiteSettings() {
  const { t } = useT()
  const catalog = useCatalog()
  const query = useAdminQuery('settings', async () => {
    const rows = must(await supabase.from('site_settings').select('key, value').in('key', ['contact_email', 'social_links']))
    return Object.fromEntries(rows.map((r) => [r.key, r.value]))
  })

  return (
    <AdminPage title={t('admin.nav.siteSettings')} lead={t('admin.settings.lead')}>
      <Query query={query} label={t('admin.settings.loading')}>
        {(settings) => (
          <SettingsForm
            key={JSON.stringify(settings)}
            settings={settings}
            onSaved={(rows) => {
              query.setData((s) => ({ ...s, ...Object.fromEntries(rows.map((r) => [r.key, r.value])) }))
              catalog.reload()
            }}
          />
        )}
      </Query>
    </AdminPage>
  )
}

export default SiteSettings
