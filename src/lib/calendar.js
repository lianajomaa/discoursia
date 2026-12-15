/**
 * CALENDAR FILE (part 11) — the study sessions of a plan as an .ics file,
 * made in the browser from the plan the database returned. One weekly
 * repeating event on the plan's study days, at 7 pm Kuwait time, from the
 * next study day until the planned finish date, with a link to the course
 * and a reminder 15 minutes before. Same UID for the same plan, so
 * importing it again updates the sessions instead of doubling them.
 * RFC 5545: CRLF line endings, lines folded at 75 octets, text escaped.
 */

import { addDays, kuwaitToday, weekday } from './studyPlan'

const BYDAY = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA']
const SESSION_HOUR = 19 // 7 pm, after work or classes

const compact = (iso) => iso.replaceAll('-', '')
const pad = (n) => String(n).padStart(2, '0')
function utcStamp(date) {
  return `${date.getUTCFullYear()}${pad(date.getUTCMonth() + 1)}${pad(date.getUTCDate())}T${pad(date.getUTCHours())}${pad(date.getUTCMinutes())}${pad(date.getUTCSeconds())}Z`
}

/** Text values: backslash, semicolon, comma and new lines escaped. */
export function escapeText(value) {
  return String(value ?? '')
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n')
}

/** Folds a content line at 75 octets (UTF-8), never inside a character. */
export function foldLine(line) {
  const encoder = new TextEncoder()
  if (encoder.encode(line).length <= 75) return line
  const parts = []
  let current = ''
  let size = 0
  let limit = 75
  for (const ch of line) {
    const bytes = encoder.encode(ch).length
    if (size + bytes > limit) {
      parts.push(current)
      current = ''
      size = 0
      limit = 74 // the leading space of a continuation line counts
    }
    current += ch
    size += bytes
  }
  parts.push(current)
  return parts.join('\r\n ')
}

/** The first study day on or after `from`. */
function firstSession(days, from) {
  for (let i = 0; i < 7; i++) {
    const day = addDays(from, i)
    if (days.includes(weekday(day))) return day
  }
  return null
}

/**
 * Builds the file. plan: the database's plan status (study_days,
 * steps_per_session, starts_on, finish_on, course_id). words: { title,
 * description, calendarName, reminder } already in the student's language.
 * Returns null when there is no session left to add.
 */
export function buildIcs({ plan, url, words, now = new Date() }) {
  const days = (plan?.study_days || []).map(Number)
  if (!days.length || !plan.finish_on) return null
  const today = kuwaitToday(now)
  const from = plan.starts_on > today ? plan.starts_on : today
  const first = firstSession(days, from)
  if (!first || first > plan.finish_on) return null

  const minutes = Math.min(120, 30 * (plan.steps_per_session || 1))
  // the end of the finish day in Kuwait (UTC+3), written in UTC as RFC 5545 asks
  const until = `${compact(plan.finish_on)}T205959Z`
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Discoursia//Study plan//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${escapeText(words.calendarName)}`,
    'BEGIN:VTIMEZONE',
    'TZID:Asia/Kuwait',
    'BEGIN:STANDARD',
    'DTSTART:19700101T000000',
    'TZOFFSETFROM:+0300',
    'TZOFFSETTO:+0300',
    'TZNAME:+03',
    'END:STANDARD',
    'END:VTIMEZONE',
    'BEGIN:VEVENT',
    `UID:study-${plan.course_id}-${compact(plan.starts_on)}@discoursia`,
    `DTSTAMP:${utcStamp(now)}`,
    `DTSTART;TZID=Asia/Kuwait:${compact(first)}T${pad(SESSION_HOUR)}0000`,
    `DURATION:PT${minutes}M`,
    `RRULE:FREQ=WEEKLY;BYDAY=${[...days].sort().map((d) => BYDAY[d]).join(',')};UNTIL=${until}`,
    `SUMMARY:${escapeText(words.title)}`,
    `DESCRIPTION:${escapeText(`${words.description}\n${url}`)}`,
    `URL:${url}`,
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    'TRIGGER:-PT15M',
    `DESCRIPTION:${escapeText(words.reminder)}`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ]
  return `${lines.map(foldLine).join('\r\n')}\r\n`
}

/** Starts the download of the file in the browser. */
export function downloadIcs(text, filename) {
  const blob = new Blob([text], { type: 'text/calendar;charset=utf-8' })
  const href = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = href
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  window.setTimeout(() => URL.revokeObjectURL(href), 1000)
}
