/**
 * SITE SETTINGS  —  /admin/settings/site (a tab of Settings)
 * The contact email (Contact page) and the LinkedIn link (Contact page and
 * footer). Both are required: the Contact page promises "two ways" to reach us.
 * "Meet your instructor" (home page and course pages, part 8): name, photo,
 * a short biography and areas of expertise, in English and Arabic. Empty
 * fields show the placeholder text on the site.
 */

import { useRef, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { linesToList, listToLines, must, useAdminQuery } from '../../lib/admin'
import { looksLikeEmail } from '../../lib/authMessages'
import { useCatalog } from '../../context/CatalogContext'
import {
  Card, ListInput, Query, StickySave, TextArea, TextInput, useAdmin, useSave, useUnsavedWarning,
} from '../../components/admin/AdminUI'
import { InstructorPhoto } from '../../components/academy/Instructor'
import { SettingsSection } from './SettingsHub'
import { useT } from '../../i18n/index.jsx'

/** The instructor setting as form fields (lists as one item per line). */
function instructorFields(value) {
  const v = value && typeof value === 'object' ? value : {}
  return {
    name: v.name || '',
    name_ar: v.name_ar || '',
    role: v.role || '',
    role_ar: v.role_ar || '',
    bio: v.bio || '',
    bio_ar: v.bio_ar || '',
    expertise: listToLines(v.expertise),
    expertise_ar: listToLines(v.expertise_ar),
    photo_url: v.photo_url || '',
  }
}

/** A photo for the instructor: upload to the public course-media bucket, or paste a link. */
function PhotoField({ value, name, onChange }) {
  const { t } = useT()
  const { notify } = useAdmin()
  const input = useRef(null)
  const [busy, setBusy] = useState(false)
  const upload = async (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    if (!/^image\/(jpeg|png|webp)$/.test(file.type) || file.size > 3 * 1024 * 1024) {
      notify.error(t('visitor.admin.photoBad'))
      return
    }
    setBusy(true)
    const ext = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg'
    const path = `instructor/photo-${Date.now()}.${ext}`
    const { error } = await supabase.storage.from('course-media').upload(path, file, { contentType: file.type, upsert: false })
    setBusy(false)
    if (error) {
      notify.error(error)
      return
    }
    onChange(supabase.storage.from('course-media').getPublicUrl(path).data.publicUrl)
  }
  const shown = /^https:\/\/\S+$/i.test(value) ? value : ''
  return (
    <div className="ins-admin-photo">
      <InstructorPhoto instructor={{ name: name || t('visitor.instructor.defaultName'), photo: shown }} size="sm" />
      <div className="ins-admin-photo-fields">
        <TextInput
          label={t('visitor.admin.photo')}
          type="url"
          dir="ltr"
          placeholder="https://…"
          value={value}
          onChange={onChange}
          maxLength={500}
          optional
          hint={t('visitor.admin.photoHint')}
        />
        <div className="ins-admin-photo-actions">
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => input.current?.click()} disabled={busy}>
            {busy ? t('visitor.admin.uploading') : t('visitor.admin.upload')}
          </button>
          {value ? (
            <button type="button" className="link-btn" onClick={() => onChange('')}>
              {t('visitor.admin.photoRemove')}
            </button>
          ) : null}
          <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={upload} />
        </div>
      </div>
    </div>
  )
}

function SettingsForm({ settings, onSaved }) {
  const { t } = useT()
  const [run, busy] = useSave()
  const links = settings.social_links || {}
  const initial = {
    contact_email: settings.contact_email || '',
    linkedin: links.linkedin || '',
    instructor: instructorFields(settings.instructor),
  }
  const [form, setForm] = useState(initial)
  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }))
  const setIns = (key) => (value) => setForm((f) => ({ ...f, instructor: { ...f.instructor, [key]: value } }))
  const ins = form.instructor
  const dirty = JSON.stringify(form) !== JSON.stringify(initial)
  useUnsavedWarning(dirty)

  const problem = !looksLikeEmail(form.contact_email.trim())
    ? t('admin.settings.badEmail')
    : !/^https:\/\/\S+$/i.test(form.linkedin.trim())
      ? t('admin.settings.badLinkedin')
      : ins.photo_url.trim() && !/^https:\/\/\S+$/i.test(ins.photo_url.trim())
        ? t('visitor.admin.photoLink')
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
            {
              key: 'instructor',
              value: {
                name: ins.name.trim(),
                name_ar: ins.name_ar.trim(),
                role: ins.role.trim(),
                role_ar: ins.role_ar.trim(),
                bio: ins.bio.trim(),
                bio_ar: ins.bio_ar.trim(),
                expertise: linesToList(ins.expertise),
                expertise_ar: linesToList(ins.expertise_ar),
                photo_url: ins.photo_url.trim(),
              },
              is_public: true,
            },
          ])
          .select('key, value')
      )
      onSaved(rows)
    }, t('admin.settings.savedOk'))
  }

  return (
    <form className="adm-form" onSubmit={save}>
      <Card title={t('admin.settings.email.title')} lead={t('admin.settings.email.lead')}>
        <TextInput
          label={t('admin.settings.email.label')}
          type="email"
          dir="ltr"
          value={form.contact_email}
          onChange={set('contact_email')}
          required
          maxLength={320}
          hint={t('admin.settings.email.hint')}
        />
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
          hint={t('admin.settings.linkedin.hint')}
        />
      </Card>
      <Card title={t('visitor.admin.title')} lead={t('visitor.admin.lead')}>
        <div className="adm-form">
          <PhotoField value={ins.photo_url} name={ins.name} onChange={setIns('photo_url')} />
          <div className="adm-two">
            <TextInput label={t('visitor.admin.name')} value={ins.name} onChange={setIns('name')} maxLength={120} optional placeholder={t('visitor.admin.namePh')} />
            <TextInput label={t('visitor.admin.nameAr')} dir="rtl" lang="ar" value={ins.name_ar} onChange={setIns('name_ar')} maxLength={120} optional />
            <TextInput label={t('visitor.admin.role')} value={ins.role} onChange={setIns('role')} maxLength={160} optional />
            <TextInput label={t('visitor.admin.roleAr')} dir="rtl" lang="ar" value={ins.role_ar} onChange={setIns('role_ar')} maxLength={160} optional />
          </div>
          <TextArea label={t('visitor.admin.bio')} value={ins.bio} onChange={setIns('bio')} rows={5} maxLength={1500} optional hint={t('visitor.admin.bioHint')} />
          <TextArea label={t('visitor.admin.bioAr')} dir="rtl" lang="ar" value={ins.bio_ar} onChange={setIns('bio_ar')} rows={5} maxLength={1500} optional />
          <div className="adm-two">
            <ListInput label={t('visitor.admin.areas')} value={ins.expertise} onChange={setIns('expertise')} rows={4} />
            <ListInput label={t('visitor.admin.areasAr')} dir="rtl" lang="ar" value={ins.expertise_ar} onChange={setIns('expertise_ar')} rows={4} />
          </div>
        </div>
      </Card>
      {problem && dirty ? (
        <p className="adm-unsaved" role="alert">
          {problem}
        </p>
      ) : null}
      <StickySave dirty={dirty} busy={busy}>
        {t('admin.settings.save')}
      </StickySave>
    </form>
  )
}

function SiteSettings() {
  const { t } = useT()
  const catalog = useCatalog()
  const query = useAdminQuery('settings', async () => {
    const rows = must(await supabase.from('site_settings').select('key, value').in('key', ['contact_email', 'social_links', 'instructor']))
    return Object.fromEntries(rows.map((r) => [r.key, r.value]))
  })

  return (
    <SettingsSection lead={t('admin.settings.lead')}>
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
    </SettingsSection>
  )
}

export default SiteSettings
