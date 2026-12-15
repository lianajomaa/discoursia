/**
 * GROUP PARTS (part 12)
 *   MilestoneNow   this week's milestone and the days left (or when the
 *                  group starts, or that every milestone is behind them)
 *   MilestoneList  every milestone, week by week, this week marked
 *   GroupBoard     the weekly board: first name + initial, steps this week,
 *                  a gentle rank, the student's own row marked "You"
 *   CodeForm       "Have an invite code?": joins (or moves to) that group
 *   GroupStrip     the small strip on the course map
 * Everything comes from the database (my_groups, my_course_group,
 * group_board); nothing shows before update 013 is run.
 */

import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Check, Flag, Users } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useCatalog } from '../../context/CatalogContext'
import {
  boardWord,
  groupError,
  groupName,
  joinGroup,
  loadBoard,
  milestoneTitle,
  moveGroup,
  useMyGroups,
} from '../../lib/groups'
import { useT } from '../../i18n/index.jsx'

/** "Week 2 · Write a clear prompt · 4 days left" (or the start, or the end). */
export function MilestoneNow({ group, compact = false }) {
  const { t, lang, date, num } = useT()
  if (!group) return null
  const ms = group.milestone
  // inside a link (the course map strip) everything stays inline
  const Box = compact ? 'span' : 'p'
  if (!group.started) {
    return (
      <Box className={`gr-now${compact ? ' is-compact' : ''}`}>
        <span className="gr-now-k">{t('groups.now.starts', { date: date(group.starts_on, 'long') })}</span>
        <span className="gr-now-meta">
          {t('groups.now.startsIn', { count: group.starts_in, n: num(group.starts_in) })}
          {group.next ? <> · {t('groups.now.first', { title: milestoneTitle(group.next, lang) })}</> : null}
        </span>
      </Box>
    )
  }
  if (group.finished || (!ms && group.weeks > 0 && group.week > group.weeks)) {
    return (
      <Box className={`gr-now${compact ? ' is-compact' : ''}`}>
        <span className="gr-now-k">{t('groups.now.finished')}</span>
        <span className="gr-now-meta">{t('groups.now.finishedText')}</span>
      </Box>
    )
  }
  return (
    <Box className={`gr-now${compact ? ' is-compact' : ''}`}>
      <span className="gr-now-k">
        {t('groups.now.week', { n: num(group.week) })}
        {group.weeks ? <span className="gr-now-of"> {t('groups.now.of', { n: num(group.weeks) })}</span> : null}
      </span>
      <span className="gr-now-title">{ms ? milestoneTitle(ms, lang) : t('groups.now.noMilestone')}</span>
      <span className="gr-now-meta">
        {t('groups.now.daysLeft', { count: group.days_left, n: num(group.days_left) })}
        {ms?.reached ? (
          <span className="gr-reached">
            <Check size={13} strokeWidth={3} aria-hidden="true" /> {t('groups.now.reached')}
          </span>
        ) : null}
      </span>
    </Box>
  )
}

/** Every milestone, week by week. */
export function MilestoneList({ group }) {
  const { t, lang, date, num } = useT()
  const list = group?.milestones || []
  if (list.length === 0) return <p className="gr-empty">{t('groups.ms.none')}</p>
  return (
    <ol className="gr-ms">
      {list.map((m) => {
        const state = m.week < group.week ? 'past' : m.week === group.week ? 'now' : 'next'
        return (
          <li key={m.week} className={`gr-ms-item is-${state}${m.reached ? ' is-reached' : ''}`}>
            <span className="gr-ms-node" aria-hidden="true">
              {m.reached ? <Check size={12} strokeWidth={3} /> : num(m.week)}
            </span>
            <span className="gr-ms-body">
              <span className="gr-ms-k">
                {t('groups.now.week', { n: num(m.week) })} · {date(m.starts_on, 'short')}
                {state === 'now' ? <span className="gr-tag">{t('groups.ms.thisWeek')}</span> : null}
              </span>
              <span className="gr-ms-title">{milestoneTitle(m, lang)}</span>
              {m.reached ? <span className="sr-only">{t('groups.now.reached')}</span> : null}
            </span>
          </li>
        )
      })}
    </ol>
  )
}

/** The weekly board of a group the student is in. */
export function GroupBoard({ groupId, hidden, version = 0 }) {
  const { t, num, date } = useT()
  const [state, setState] = useState({ key: null, board: null, error: null })
  const key = `${groupId}:${hidden}:${version}`

  useEffect(() => {
    let active = true
    loadBoard(groupId)
      .then((board) => active && setState({ key, board, error: null }))
      .catch((error) => active && setState({ key, board: null, error }))
    return () => {
      active = false
    }
  }, [groupId, key])

  if (state.key !== key && !state.board) return <p className="gr-empty">{t('groups.board.loading')}</p>
  if (state.error) return <p className="gr-empty">{t('groups.board.error')}</p>
  const rows = state.board?.rows || []
  const others = rows.filter((r) => !r.me)
  return (
    <div className="gr-board">
      <p className="gr-board-week">
        {t('groups.board.week', { from: date(state.board.week_start, 'short'), to: date(state.board.week_end, 'short') })}
      </p>
      <ol className="gr-board-list">
        {rows.map((row, i) => (
          <li key={i} className={`gr-row${row.me ? ' is-me' : ''}${row.hidden ? ' is-hidden' : ''}`}>
            <span className="gr-rank" aria-label={t('groups.board.rank', { n: row.rank })}>
              {num(row.rank)}
            </span>
            <span className="gr-who">
              <strong><bdi>{row.me ? t('groups.board.you') : row.name || t('groups.board.learner')}</bdi></strong>
              <span className="gr-word">
                {row.me && row.hidden ? t('groups.board.hiddenMe') : boardWord(row, t)}
              </span>
            </span>
            <span className="gr-steps">
              <strong>{num(row.steps)}</strong> {t('groups.board.steps', { count: row.steps })}
            </span>
          </li>
        ))}
      </ol>
      {others.length === 0 ? <p className="gr-empty">{t('groups.board.alone')}</p> : null}
    </div>
  )
}

/** "Have an invite code?": joins that group, or moves to it when already in a group of its course. */
export function CodeForm({ courseId = null, inGroup = false, onDone }) {
  const { t } = useT()
  const navigate = useNavigate()
  const { getCourseById } = useCatalog()
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState(null)

  const submit = async (event) => {
    event.preventDefault()
    if (!code.trim()) return
    setBusy(true)
    setMessage(null)
    try {
      let group
      if (inGroup) {
        try {
          group = await moveGroup({ code })
        } catch (error) {
          // a code for another course's group: join that one instead
          if (/not_a_member/.test(String(error?.message))) group = await joinGroup({ code })
          else throw error
        }
      } else {
        group = await joinGroup({ code })
      }
      setCode('')
      const course = getCourseById(group.course_id)
      if (course && group.course_id !== courseId) navigate(`/courses/${course.slug}/group`)
      else onDone?.(group)
    } catch (error) {
      setMessage(groupError(error, t))
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className="gr-code" onSubmit={submit}>
      <label htmlFor="gr-code-input">{inGroup ? t('groups.code.labelMove') : t('groups.code.label')}</label>
      <div className="gr-code-row">
        <input
          id="gr-code-input"
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase().slice(0, 12))}
          placeholder={t('groups.code.placeholder')}
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck="false"
          dir="ltr"
        />
        <button type="submit" className="sp-action" disabled={busy || !code.trim()}>
          {busy ? t('groups.code.busy') : t('groups.code.button')}
        </button>
      </div>
      <small>{t('groups.code.hint')}</small>
      {message ? (
        <p className="gr-msg is-error" role="alert">
          {message}
        </p>
      ) : null}
    </form>
  )
}

/**
 * On the course map: the student's group (this week's milestone, days
 * left) with a link to the group page; without a group, one quiet line to
 * the group page (open groups or an invite code).
 */
export function GroupStrip({ course }) {
  const { user } = useAuth()
  const groups = useMyGroups(user?.id)
  const { t, lang } = useT()
  if (!user || groups.status !== 'ready') return null
  const group = groups.forCourse(course.id)
  if (!group) {
    return (
      <Link to={`/courses/${course.slug}/group`} className="gr-strip is-empty">
        <Users size={17} aria-hidden="true" className="gr-strip-ic" />
        <span className="gr-strip-main">
          <strong>{t('groups.strip.none')}</strong>
          <span>{t('groups.strip.noneText')}</span>
        </span>
        <span className="arw" aria-hidden="true">
          &rarr;
        </span>
      </Link>
    )
  }
  return (
    <Link to={`/courses/${course.slug}/group`} className="gr-strip">
      <Flag size={17} aria-hidden="true" className="gr-strip-ic" />
      <span className="gr-strip-main">
        <span className="gr-strip-k">{groupName(group, lang)}</span>
        <MilestoneNow group={group} compact />
      </span>
      <span className="gr-strip-go">
        {t('groups.strip.open')} <span className="arw" aria-hidden="true">&rarr;</span>
      </span>
    </Link>
  )
}
