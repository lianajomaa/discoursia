/**
 * RESOURCES — worksheets and workbooks for a course (lessonId null) or for
 * one lesson. Files go to the private "course-files" bucket; students get a
 * 60-second download link only if they have access (database rule).
 */

import { useRef, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { coursePrefix, must, nextKey, swapOrder } from '../../lib/admin'
import { Empty, MoveButtons, TextInput, useAdmin, useSave } from './AdminUI'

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

async function upload(course, key, file) {
  if (file.size > MAX_MB * 1024 * 1024) throw new Error(`exceeded the maximum allowed size (${MAX_MB} MB)`)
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

function ResourceManager({ course, lessonId = null, resources, allKeys, onChange, single = false }) {
  const { confirm } = useAdmin()
  const [run, busy] = useSave()
  const [title, setTitle] = useState('')
  const [file, setFile] = useState(null)
  const fileInput = useRef(null)

  const list = resources.filter((r) => (r.lesson_id || null) === lessonId).sort((a, b) => a.position - b.position)

  const add = async (event) => {
    event.preventDefault()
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
    }, file ? 'Resource added and file uploaded.' : 'Resource added. Upload its file when ready.')
    if (done) {
      setTitle('')
      setFile(null)
      if (fileInput.current) fileInput.current.value = ''
    }
  }

  const replaceFile = (resource) => async (newFile) => {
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
    }, 'File uploaded.')
  }

  const rename = async (resource, newTitle) => {
    if (!newTitle.trim() || newTitle.trim() === resource.title) return
    await run(async () => {
      const row = must(await supabase.from('resources').update({ title: newTitle.trim() }).eq('id', resource.id).select('*').single())
      onChange((all) => all.map((r) => (r.id === row.id ? row : r)))
    }, 'Renamed.')
  }

  const download = async (resource) => {
    await run(async () => {
      const { signedUrl } = must(await supabase.storage.from('course-files').createSignedUrl(resource.file_path, 60))
      window.open(signedUrl, '_blank', 'noopener')
    }, null)
  }

  const remove = async (resource) => {
    const ok = await confirm({
      title: `Delete "${resource.title}"?`,
      body: 'The file is deleted too. Students will no longer see it. This cannot be undone.',
      action: 'Delete',
    })
    if (!ok) return
    await run(async () => {
      must(await supabase.from('resources').delete().eq('id', resource.id).select('id').single())
      await removeFile(resource.file_path)
      onChange((all) => all.filter((r) => r.id !== resource.id))
    }, 'Resource deleted.')
  }

  const move = async (index, direction) => {
    const a = list[index]
    const b = list[index + direction]
    await run(async () => {
      const { aValue, bValue } = await swapOrder('resources', 'position', a, b)
      onChange((all) => all.map((r) => (r.id === a.id ? { ...r, position: aValue } : r.id === b.id ? { ...r, position: bValue } : r)))
    }, 'Order saved.')
  }

  return (
    <div className="adm-resources">
      {list.length === 0 ? (
        <Empty>No downloads yet.</Empty>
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
                  aria-label="Resource title"
                  maxLength={200}
                  onBlur={(e) => rename(r, e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
                />
                <span>{r.file_path ? `${r.type} file uploaded` : 'No file yet: students see "Coming soon"'}</span>
              </span>
              <span className="meta adm-actions">
                {r.file_path ? (
                  <button type="button" className="adm-textlink" disabled={busy} onClick={() => download(r)}>
                    Open
                  </button>
                ) : null}
                <FileButton label={r.file_path ? 'Replace file' : 'Upload file'} busy={busy} onFile={replaceFile(r)} />
                <button type="button" className="adm-textlink is-danger" disabled={busy} onClick={() => remove(r)}>
                  Delete
                </button>
              </span>
            </li>
          ))}
        </ul>
      )}

      {!single || list.length === 0 ? (
        <form className="adm-form adm-inline-form" onSubmit={add}>
          <TextInput label="New download" placeholder="e.g. Source Evaluation Checklist" value={title} onChange={setTitle} maxLength={200} required />
          <label className="adm-field">
            <span>
              File<em>optional</em>
            </span>
            <input ref={fileInput} type="file" onChange={(e) => setFile(e.target.files?.[0] || null)} />
            <small>Up to {MAX_MB} MB. PDF works best.</small>
          </label>
          <div className="adm-form-actions">
            <button type="submit" className="btn btn--solid btn--sm" disabled={busy || !title.trim()}>
              {busy ? 'Saving…' : 'Add download'}
            </button>
          </div>
        </form>
      ) : null}
    </div>
  )
}

export default ResourceManager
