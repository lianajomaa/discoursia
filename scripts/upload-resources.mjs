/**
 * ONE-TIME UPLOAD of the PDFs in content/resources/ to the live site.
 *
 *   npm run upload-resources              uploads every file that has none yet
 *   npm run upload-resources -- --replace also replaces files already uploaded
 *
 * It asks for an admin's email and password in this window, signs in with
 * them (the same way the website does), uploads each PDF to the private
 * "course-files" storage and links it to its course or lesson. The password
 * is typed hidden, used once and never saved or printed. It uses only the
 * public project URL and publishable key from .env.local: the database's own
 * rules check that the person signing in is an admin.
 */

import { existsSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import readline from 'node:readline'
import { createClient } from '@supabase/supabase-js'
import { courses } from '../src/data/courses.js'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const replace = process.argv.includes('--replace')

/* ---------------- settings from .env.local ---------------- */

function readEnv() {
  const file = join(root, '.env.local')
  if (!existsSync(file)) return {}
  const out = {}
  for (const line of readFileSync(file, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/)
    if (m) out[m[1]] = m[2].replace(/^["']|["']$/g, '')
  }
  return out
}

/* ---------------- questions in the terminal ---------------- */

function ask(question) {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout })
  return new Promise((resolve) => rl.question(question, (answer) => {
    rl.close()
    resolve(answer.trim())
  }))
}

/** Reads a password without showing it. */
function askHidden(question) {
  return new Promise((resolve, reject) => {
    const input = process.stdin
    process.stdout.write(question)
    if (!input.isTTY) {
      reject(new Error('Run this in a terminal window so the password can be typed.'))
      return
    }
    let value = ''
    input.setRawMode(true)
    input.resume()
    input.setEncoding('utf8')
    const onData = (chunk) => {
      for (const ch of chunk) {
        if (ch === '\r' || ch === '\n' || ch === '\u0004') {
          input.setRawMode(false)
          input.pause()
          input.removeListener('data', onData)
          process.stdout.write('\n')
          resolve(value)
          return
        }
        if (ch === '\u0003') {
          input.setRawMode(false)
          process.stdout.write('\n')
          process.exit(1)
        }
        if (ch === '\u007f' || ch === '\b') {
          if (value) {
            value = value.slice(0, -1)
            process.stdout.write('\b \b')
          }
        } else {
          value += ch
          process.stdout.write('*')
        }
      }
    }
    input.on('data', onData)
  })
}

/* ---------------- the files ---------------- */

function filesToUpload() {
  const list = []
  for (const course of courses) {
    const all = [
      ...course.resources.map((r) => ({ ...r, lessonTitle: null })),
      ...course.modules.flatMap((m) => m.lessons.filter((l) => l.resource).map((l) => ({ ...l.resource, lessonTitle: l.title }))),
    ]
    for (const r of all) {
      list.push({ slug: course.slug, courseTitle: course.title, key: r.id, title: r.title, lessonTitle: r.lessonTitle, file: join(root, 'content', 'resources', course.slug, `${r.id}.pdf`) })
    }
  }
  return list
}

/* ---------------- run ---------------- */

async function main() {
  const env = readEnv()
  const url = process.env.VITE_SUPABASE_URL || env.VITE_SUPABASE_URL
  const key = process.env.VITE_SUPABASE_ANON_KEY || env.VITE_SUPABASE_ANON_KEY
  if (!url || !key) {
    console.log('The project URL and publishable key were not found in .env.local (VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY).')
    process.exit(1)
  }

  const files = filesToUpload()
  const missing = files.filter((f) => !existsSync(f.file))
  if (missing.length) {
    console.log('These PDFs are missing. Make them first with:  node scripts/build-resources.mjs')
    for (const f of missing) console.log(`  ${f.file}`)
    process.exit(1)
  }

  console.log(`\nUpload ${files.length} course files to Discoursia${replace ? ' (replacing files already there)' : ''}.`)
  console.log('Sign in with an admin account. The password is not shown or saved.\n')
  const email = await ask('Admin email: ')
  const password = await askHidden('Password: ')

  const supabase = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } })
  const { error: signInError } = await supabase.auth.signInWithPassword({ email, password })
  if (signInError) {
    console.log(`\nCould not sign in: ${signInError.message}`)
    process.exit(1)
  }
  const { data: admin } = await supabase.rpc('is_admin')
  if (!admin) {
    console.log('\nThis account is not an admin, so it cannot upload course files.')
    await supabase.auth.signOut()
    process.exit(1)
  }

  const { data: courseRows, error: courseError } = await supabase.from('courses').select('id, slug')
  if (courseError) throw courseError
  const courseId = Object.fromEntries(courseRows.map((c) => [c.slug, c.id]))

  const done = { uploaded: 0, skipped: 0, failed: 0 }
  console.log('')
  for (const f of files) {
    const label = `${f.title}${f.lessonTitle ? ` (lesson: ${f.lessonTitle})` : ''}`
    try {
      if (!courseId[f.slug]) throw new Error(`the course "${f.courseTitle}" is not in the database`)
      const { data: row, error } = await supabase
        .from('resources')
        .select('id, file_path')
        .eq('course_id', courseId[f.slug])
        .eq('key', f.key)
        .maybeSingle()
      if (error) throw error
      if (!row) throw new Error('this file is not listed in the course (it may have been deleted in the admin)')
      if (row.file_path && !replace) {
        console.log(`  skipped   ${label}: already has a file`)
        done.skipped += 1
        continue
      }
      const path = `${f.slug}/${f.key}/discoursia-${f.key}.pdf`
      const { error: upError } = await supabase.storage
        .from('course-files')
        .upload(path, readFileSync(f.file), { contentType: 'application/pdf', upsert: true })
      if (upError) throw upError
      const { error: linkError } = await supabase.from('resources').update({ file_path: path, type: 'PDF' }).eq('id', row.id)
      if (linkError) throw linkError
      if (row.file_path && row.file_path !== path) {
        await supabase.storage.from('course-files').remove([row.file_path]) // the old file, best effort
      }
      console.log(`  uploaded  ${label}`)
      done.uploaded += 1
    } catch (failure) {
      console.log(`  FAILED    ${label}: ${failure.message || failure}`)
      done.failed += 1
    }
  }

  await supabase.auth.signOut()
  console.log(`\nDone. Uploaded ${done.uploaded}, skipped ${done.skipped}, failed ${done.failed}.`)
  if (done.skipped && !replace) console.log('To replace files that were already there, run:  npm run upload-resources -- --replace')
  process.exit(done.failed ? 1 : 0)
}

main().catch((error) => {
  console.log(`\nSomething went wrong: ${error.message || error}`)
  process.exit(1)
})
