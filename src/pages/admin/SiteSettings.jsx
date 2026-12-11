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

function SettingsForm({ settings, onSaved }) {
  const [run, busy] = useSave()
  const links = settings.social_links || {}
  const initial = { contact_email: settings.contact_email || '', linkedin: links.linkedin || '' }
  const [form, setForm] = useState(initial)
  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }))
  const dirty = JSON.stringify(form) !== JSON.stringify(initial)
  useUnsavedWarning(dirty)

  const problem = !looksLikeEmail(form.contact_email.trim())
    ? 'Enter a valid contact email.'
    : !/^https:\/\/\S+$/i.test(form.linkedin.trim())
      ? 'The LinkedIn link must start with https://'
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
    }, 'Settings saved.')
  }

  return (
    <form className="adm-form" onSubmit={save}>
      <Card title="Contact email" lead="Shown on the Contact page.">
        <TextInput label="Email" type="email" value={form.contact_email} onChange={set('contact_email')} required maxLength={320} />
      </Card>
      <Card title="LinkedIn" lead="Shown in the footer and on the Contact page.">
        <TextInput
          label="LinkedIn link"
          type="url"
          placeholder="https://www.linkedin.com/company/…"
          value={form.linkedin}
          onChange={set('linkedin')}
          required
          maxLength={300}
        />
      </Card>
      <div className="adm-form-actions adm-sticky">
        <SaveButton busy={busy} disabled={busy || !dirty || Boolean(problem)}>
          Save settings
        </SaveButton>
        {problem && dirty ? <span className="adm-unsaved">{problem}</span> : dirty ? <span className="adm-unsaved">Unsaved changes</span> : null}
      </div>
    </form>
  )
}

function SiteSettings() {
  const catalog = useCatalog()
  const query = useAdminQuery('settings', async () => {
    const rows = must(await supabase.from('site_settings').select('key, value').in('key', ['contact_email', 'social_links']))
    return Object.fromEntries(rows.map((r) => [r.key, r.value]))
  })

  return (
    <AdminPage title="Site settings" lead="Details visitors see across the site.">
      <Query query={query} label="Loading settings…">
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
