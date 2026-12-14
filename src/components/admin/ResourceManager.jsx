/**
 * RESOURCES — worksheets and workbooks for a course (lessonId null) or for
 * one lesson. Files go to the private "course-files" bucket; students get a
 * 60-second download link only if they have access (database rule).
 */

import { useRef, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { coursePrefix, must, nextKey, swapOrder } from '../../lib/admin'
import { arabicMissing, hasAr } from '../../lib/adminCourse'
import { useT } from '../../i18n/index.jsx'
import BilingualField, { MissingMark } from './BilingualField'
import { Empty, EmptyAdd, MoveButtons, useAdmin, useSave } from './AdminUI'

const MAX_MB = 50

function cleanName(name) {
  const dot = name.lastIndexOf('.')
  const base = (dot > 0 ? name.slice(0, dot) : name)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)
  const ext = dot > 0 ? name.slice(dot + 1).toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 8) : ''
  return `${base || 'file'}${ext ? `.${ext}` : ''}`
}

const typeFromFile = (name) => {
  const ext = name.split('.').pop()?.toUpperCase() || 'FILE'
  return ext.length <= 6 ? ext : 'FILE'
}

const tooBig = (file) => Boolean(file && file.size > MAX_MB * 1024 * 1024)

async function upload(course, key, file) {
  const path = `${course.slug}/${key}/${Date.now()}-${cleanName(file.name)}`
  must(await supabase.storage.from('course-files').upload(path, file, { upsert: false, contentType: file.type || undefined }))
  return path
}

async function removeFile(path) {
  if (path) await supabase.storage.from('course-files').remove([path]) // best effort
}

function FileButton({ label, busy, onFile }) {
  const input = useRef(null)
  return (
    <>
      <button type="button" className="adm-textlink" disabled={busy} onClick={() => input.current?.click()}>
        {label}
      </button>
      <input
        ref={input}
        type="file"
        hidden
        onChange={(e) => {
          const file = e.target.files?.[0]
          e.target.value = ''
          if (file) onFile(file)
        }}
      />
    </>
  )
}

/**
 * With addHelp, an empty list shows one line of help and an "Add a file"
 * button; the form opens when it is pressed.
 */
function ResourceManager({ course, lessonId = null, resources, allKeys, onChange, single = false, addHelp = '' }) {
  const { t } = useT()
  const [formOpen, setFormOpen] = useState(false)
  const { confirm, notify } = useAdmin()
  const [run, busy] = useSave()
  // checked before uploading, so the message is ours and plain
  const sizeOk = (f) => {
    if (!tooBig(f)) return true
    notify.error(t('ac.res.tooBig', { mb: MAX_MB }))
    return false
  }
  // resources gain title_ar in the same update as courses; with no row to look at, ask the course
  const ar = hasAr(resources[0], 'title_ar', hasAr(course))
  const [title, setTitle] = useState('')
  const [titleAr, setTitleAr] = useState('')
  const [file, setFile] = useState(null)
  const fileInput = useRef(null)

  const list = resources.filter((r) => (r.lesson_id || null) === lessonId).sort((a, b) => a.position - b.position)

  const add = async (event) => {
    event.preventDefault()
    if (!sizeOk(file)) return
    const key = nextKey(coursePrefix(course.slug, allKeys), 'r', allKeys)
    let uploaded = null
    const done = await run(async () => {
      if (file) uploaded = await upload(course, key, file)
      try {
        const row = must(
          await supabase
            .from('resources')
            .insert({
              course_id: course.id,
              lesson_id: lessonId,
              key,
              title: title.trim(),
              ...(ar ? { title_ar: titleAr.trim() } : {}),
              type: file ? typeFromFile(file.name) : 'PDF',
              file_path: uploaded,
              position: (list.at(-1)?.position ?? 0) + 1,
            })
            .select('*')
            .single()
        )
        onChange((all) => [...all, row])
      } catch (error) {
        await removeFile(uploaded)
        throw error
      }
    }, file ? t('ac.res.addedUploaded') : t('ac.res.added'))
    if (done) {
      setTitle('')
      setTitleAr('')
      setFile(null)
      setFormOpen(false)
      if (fileInput.current) fileInput.current.value = ''
    }
  }

  // an empty list with help: the button first, the form once it is pressed
  const showButton = Boolean(addHelp) && list.length === 0 && !formOpen

  const replaceFile = (resource) => async (newFile) => {
    if (!sizeOk(newFile)) return
    await run(async () => {
      const path = await upload(course, resource.key, newFile)
      try {
        const row = must(
          await supabase
            .from('resources')
            .update({ file_path: path, type: typeFromFile(newFile.name) })
            .eq('id', resource.id)
            .select('*')
            .single()
        )
        await removeFile(resource.file_path)
        onChange((all) => all.map((r) => (r.id === row.id ? row : r)))
      } catch (error) {
        await removeFile(path)
        throw error
      }
    }, t('ac.res.uploaded'))
  }

  const rename = async (resource, newTitle) => {
    if (!newTitle.trim() || newTitle.trim() === resource.title) return
    await run(async () => {
      const row = must(await supabase.from('resources').update({ title: newTitle.trim() }).eq('id', resource.id).select('*').single())
      onChange((all) => all.map((r) => (r.id === row.id ? row : r)))
    }, t('ac.res.renamed'))
  }

  // Arabic title; may be cleared
  const renameAr = async (resource, newTitle) => {
    if (newTitle.trim() === (resource.title_ar || '')) return
    await run(async () => {
      const row = must(await supabase.from('resources').update({ title_ar: newTitle.trim() }).eq('id', resource.id).select('*').single())
      onChange((all) => all.map((r) => (r.id === row.id ? row : r)))
    }, t('ac.res.arSaved'))
  }

  const download = async (resource) => {
    await run(async () => {
      const { signedUrl } = must(await supabase.storage.from('course-files').createSignedUrl(resource.file_path, 60))
      window.open(signedUrl, '_blank', 'noopener')
    }, null)
  }

  const remove = async (resource) => {
    const ok = await confirm({
      title: t('ac.res.deleteTitle', { title: resource.title }),
      body: t('ac.res.deleteBody'),
      action: t('ac.res.delete'),
    })
    if (!ok) return
    await run(async () => {
      must(await supabase.from('resources').delete().eq('id', resource.id).select('id').single())
      await removeFile(resource.file_path)
      onChange((all) => all.filter((r) => r.id !== resource.id))
    }, t('ac.res.deleted'))
  }

  const move = async (index, direction) => {
    const a = list[index]
    const b = list[index + direction]
    await run(async () => {
      const { aValue, bValue } = await swapOrder('resources', 'position', a, b)
      onChange((all) => all.map((r) => (r.id === a.id ? { ...r, position: aValue } : r.id === b.id ? { ...r, position: bValue } : r)))
    }, t('ac.orderSaved'))
  }

  return (
    <div className="adm-resources">
      {showButton ? (
        <EmptyAdd help={addHelp} label={t('ac.res.addFile')} onAdd={() => setFormOpen(true)} />
      ) : list.length === 0 ? (
        <Empty>{t('ac.res.empty')}</Empty>
      ) : (
        <ul className="adm-rows is-plain">
          {list.map((r, i) => (
            <li key={r.id}>
              {!single ? (
                <MoveButtons
                  label={r.title}
                  onUp={i > 0 && !busy ? () => move(i, -1) : null}
                  onDown={i < list.length - 1 && !busy ? () => move(i, 1) : null}
                />
              ) : null}
              <span className="main">
                <input
                  className="adm-inline-input"
                  defaultValue={r.title}
                  aria-label={t('ac.res.titleLabel')}
                  maxLength={200}
                  onBlur={(e) => rename(r, e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
                />
                {hasAr(r) ? (
                  <input
                    className="adm-inline-input"
                    dir="rtl"
                    lang="ar"
                    defaultValue={r.title_ar || ''}
                    placeholder={t('ac.res.arPlaceholder')}
                    aria-label={t('ac.res.arLabel')}
                    maxLength={200}
                    onBlur={(e) => renameAr(r, e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
                  />
                ) : null}
                <span>
                  {r.file_path ? t('ac.res.fileUploaded', { type: r.type }) : t('ac.res.noFile')}
                  {hasAr(r) && arabicMissing(r.title, r.title_ar) ? (
                    <>
                      {' '}
                      <MissingMark show />
                    </>
                  ) : null}
                </span>
              </span>
              <span className="meta adm-actions">
                {r.file_path ? (
                  <button type="button" className="adm-textlink" disabled={busy} onClick={() => download(r)}>
                    {t('ac.res.open')}
                  </button>
                ) : null}
                <FileButton label={r.file_path ? t('ac.res.replace') : t('ac.res.upload')} busy={busy} onFile={replaceFile(r)} />
                <button type="button" className="adm-textlink is-danger" disabled={busy} onClick={() => remove(r)}>
                  {t('ac.delete')}
                </button>
              </span>
            </li>
          ))}
        </ul>
      )}

      {!showButton && (!single || list.length === 0) ? (
        <form className="adm-form adm-inline-form" onSubmit={add}>
          <BilingualField
            label={t('ac.res.new')}
            placeholder={t('ac.res.newPlaceholder')}
            value={title}
            onChange={setTitle}
            arValue={titleAr}
            onArChange={setTitleAr}
            arReady={ar}
            maxLength={200}
            required
          />
          <label className="adm-field">
            <span>
              {t('ac.res.file')}
              <em>{t('ac.optional')}</em>
            </span>
            <input
              ref={fileInput}
              type="file"
              onChange={(e) => {
                const picked = e.target.files?.[0] || null
                if (picked && !sizeOk(picked)) {
                  e.target.value = ''
                  setFile(null)
                  return
                }
                setFile(picked)
              }}
            />
            <small>{t('ac.res.fileHint', { mb: MAX_MB })}</small>
          </label>
          <div className="adm-form-actions">
            <button type="submit" className="btn btn--solid btn--sm" disabled={busy || !title.trim()}>
              {busy ? t('ac.saving') : t('ac.res.add')}
            </button>
            {formOpen && list.length === 0 ? (
              <button type="button" className="btn btn--ghost btn--sm" disabled={busy} onClick={() => setFormOpen(false)}>
                {t('common.cancel')}
              </button>
            ) : null}
          </div>
        </form>
      ) : null}
    </div>
  )
}

export default ResourceManager
