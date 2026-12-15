/**
 * COURSE GROUP  —  /courses/:slug/group  (part 12; signed-in students)
 *
 * In a group: the group, this week's milestone and the days left, the one
 * Continue button (the exact step to resume), the milestones week by week,
 * this week's board (first name + initial, steps, a gentle rank) with
 * "Show me on the board", then quiet ways to move to a later group (open
 * groups or an invite code) or leave. Progress belongs to the student, not
 * the group, so moving or leaving never loses work.
 * Not in a group: what a group is, the open groups to join (the soonest is
 * the main button), and "Have an invite code?".
 * Every state links back to the course map and My learning (no dead end).
 * Reached from the course map strip, My learning's "This week" and /groups.
 */

import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { EyeOff, Users } from 'lucide-react'
import PageHead from '../components/academy/PageHead'
import { CodeForm, GroupBoard, MilestoneList, MilestoneNow } from '../components/groups/GroupParts'
import { useCatalog } from '../context/CatalogContext'
import { useProgress } from '../context/ProgressContext'
import { groupError, groupName, joinGroup, leaveGroup, loadCourseGroup, moveGroup, setBoardHidden } from '../lib/groups'
import { resumeTarget } from '../lib/lessonTools'
import { useT } from '../i18n/index.jsx'

function OpenGroupCard({ group, main, inGroup, busy, onPick }) {
  const { t, lang, date, num } = useT()
  const first = group.milestones?.slice(0, 3) || []
  return (
    <li className="gr-card">
      <div className="gr-card-main">
        <h3>{groupName(group, lang)}</h3>
        <p className="gr-card-meta">
          {group.started
            ? t('groups.card.started', { date: date(group.starts_on, 'long'), n: num(group.week) })
            : t('groups.card.starts', { date: date(group.starts_on, 'long') })}
          {group.weeks ? <> · {t('groups.card.weeks', { count: group.weeks, n: num(group.weeks) })}</> : null}
        </p>
        {first.length ? (
          <ul className="gr-card-ms">
            {first.map((m) => (
              <li key={m.week}>
                <span>{t('groups.now.week', { n: num(m.week) })}</span> {lang === 'ar' && m.title_ar?.trim() ? m.title_ar : m.title}
              </li>
            ))}
            {group.milestones.length > first.length ? (
              <li className="gr-card-more">{t('groups.card.more', { count: group.milestones.length - first.length })}</li>
            ) : null}
          </ul>
        ) : null}
      </div>
      <button
        type="button"
        className={main ? 'btn btn--solid btn--sm' : 'sp-action'}
        disabled={busy}
        onClick={() => onPick(group)}
      >
        {inGroup ? t('groups.move.button') : t('groups.join.button')}
      </button>
    </li>
  )
}

function GroupPage() {
  const { slug } = useParams()
  const { getCourse } = useCatalog()
  const course = getCourse(slug)
  const progress = useProgress()
  const { t, lang, date } = useT()
  const [state, setState] = useState({ key: null, status: 'loading', data: null })
  const [version, setVersion] = useState(0)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState(null) // { ok, text }
  const [asking, setAsking] = useState(null) // { kind: 'move' | 'leave', group }
  const key = `${course?.id}:${version}`

  useEffect(() => {
    if (!course?.id) return undefined
    let active = true
    loadCourseGroup(course.id)
      .then((data) => active && setState({ key, status: 'ready', data }))
      .catch((error) => active && setState({ key, status: error?.missing ? 'missing' : 'error', data: null }))
    return () => {
      active = false
    }
  }, [course?.id, key])

  if (!course) {
    return (
      <>
        <PageHead tight eyebrow={t('groups.eyebrow')} title={t('groups.notFound')} />
        <section className="band band--paper">
          <div className="wrap gr-wrap">
            <Link to="/courses" className="btn btn--solid">
              {t('site.cta.browseCourses')}
            </Link>
          </div>
        </section>
      </>
    )
  }

  const reload = () => setVersion((n) => n + 1)
  const loaded = state.key === key || state.data
  const mine = state.data?.mine || null
  const open = state.data?.open || []
  const later = open.filter((g) => g.later)
  const target = resumeTarget(course, progress)

  const act = async (fn, okText) => {
    setBusy(true)
    setMessage(null)
    try {
      await fn()
      setMessage(okText ? { ok: true, text: okText } : null)
      setAsking(null)
      reload()
    } catch (error) {
      setMessage({ ok: false, text: groupError(error, t) })
    } finally {
      setBusy(false)
    }
  }

  const join = (group) =>
    act(() => joinGroup({ groupId: group.id }), t('groups.join.done', { name: groupName(group, lang) }))
  const move = (group) =>
    act(() => moveGroup({ groupId: group.id }), t('groups.move.done', { name: groupName(group, lang) }))
  const leave = () => act(() => leaveGroup(course.id), t('groups.leave.done'))
  const toggleHidden = (hidden) => act(() => setBoardHidden(mine.id, hidden), hidden ? t('groups.hide.hidden') : t('groups.hide.shown'))

  const backLinks = (
    <p className="gr-back">
      <Link to={`/courses/${course.slug}#course-map`} className="pt-head-link">
        {t('groups.back.course')} <span className="arw" aria-hidden="true">&rarr;</span>
      </Link>
      <Link to="/dashboard" className="pt-head-link">
        {t('groups.back.learning')} <span className="arw" aria-hidden="true">&rarr;</span>
      </Link>
    </p>
  )

  let body
  if (!loaded || state.status === 'loading') {
    body = (
      <div className="gr-state">
        <div className="spinner" aria-hidden="true" />
        {t('groups.loading')}
      </div>
    )
  } else if (state.status === 'missing' || state.status === 'error') {
    body = (
      <div className="gr-panel">
        <p>{state.status === 'missing' ? t('groups.missing') : t('groups.err.load')}</p>
        {state.status === 'error' ? (
          <button type="button" className="sp-action" onClick={reload}>
            {t('common.tryAgain')}
          </button>
        ) : null}
      </div>
    )
  } else if (mine) {
    body = (
      <>
        <section className="gr-panel gr-mine" aria-labelledby="gr-mine-h">
          <p className="gr-k">
            <Users size={15} aria-hidden="true" /> {t('groups.mine.k')}
          </p>
          <h2 id="gr-mine-h">{groupName(mine, lang)}</h2>
          <p className="gr-sub">
            {t('groups.mine.started', { date: date(mine.starts_on, 'long') })}
            {mine.status === 'closed' ? <> · {t('groups.mine.closed')}</> : null}
          </p>
          <MilestoneNow group={mine} />
          {target ? (
            <Link to={target.to} className="btn btn--solid gr-main">
              {t('groups.mine.continue')} <span className="arw" aria-hidden="true">&rarr;</span>
            </Link>
          ) : null}
        </section>

        <div className="gr-cols">
          <section className="gr-panel" aria-labelledby="gr-board-h">
            <h2 id="gr-board-h" className="gr-h2">{t('groups.board.h2')}</h2>
            <p className="gr-note">{t('groups.board.privacy')}</p>
            <GroupBoard groupId={mine.id} hidden={mine.hidden} version={version} />
            <label className="gr-hide">
              <input type="checkbox" checked={!mine.hidden} disabled={busy} onChange={(e) => toggleHidden(!e.target.checked)} />
              <span>
                <strong>{t('groups.hide.label')}</strong>
                <small>{mine.hidden ? t('groups.hide.offNote') : t('groups.hide.onNote')}</small>
              </span>
              {mine.hidden ? <EyeOff size={15} aria-hidden="true" className="gr-hide-ic" /> : null}
            </label>
          </section>

          <section className="gr-panel" aria-labelledby="gr-ms-h">
            <h2 id="gr-ms-h" className="gr-h2">{t('groups.ms.h2')}</h2>
            <MilestoneList group={mine} />
          </section>
        </div>

        <section className="gr-panel gr-change" aria-labelledby="gr-change-h">
          <h2 id="gr-change-h" className="gr-h2">{t('groups.change.h2')}</h2>
          <p className="gr-note">{t('groups.change.lead')}</p>
          {later.length ? (
            <ul className="gr-cards">
              {later.map((g) => (
                <OpenGroupCard key={g.id} group={g} inGroup busy={busy} onPick={(group) => setAsking({ kind: 'move', group })} />
              ))}
            </ul>
          ) : (
            <p className="gr-empty">{t('groups.change.none')}</p>
          )}
          {asking?.kind === 'move' ? (
            <div className="sp-confirm" role="alertdialog" aria-label={t('groups.move.ask', { name: groupName(asking.group, lang) })}>
              <span>{t('groups.move.ask', { name: groupName(asking.group, lang) })}</span>
              <button type="button" className="btn btn--ghost btn--sm sp-confirm-yes" disabled={busy} onClick={() => move(asking.group)}>
                {t('groups.move.yes')}
              </button>
              <button type="button" className="sp-action" onClick={() => setAsking(null)}>
                {t('common.cancel')}
              </button>
            </div>
          ) : null}
          <CodeForm courseId={course.id} inGroup onDone={(g) => {
            setMessage({ ok: true, text: t('groups.move.done', { name: groupName(g, lang) }) })
            reload()
          }} />
          <div className="gr-leave">
            {asking?.kind === 'leave' ? (
              <div className="sp-confirm" role="alertdialog" aria-label={t('groups.leave.ask')}>
                <span>{t('groups.leave.ask')}</span>
                <button type="button" className="btn btn--ghost btn--sm sp-confirm-yes" disabled={busy} onClick={leave}>
                  {t('groups.leave.yes')}
                </button>
                <button type="button" className="sp-action" onClick={() => setAsking(null)}>
                  {t('common.cancel')}
                </button>
              </div>
            ) : (
              <button type="button" className="gr-textbtn" onClick={() => setAsking({ kind: 'leave' })}>
                {t('groups.leave.button')}
              </button>
            )}
          </div>
        </section>
      </>
    )
  } else {
    body = (
      <>
        <section className="gr-panel" aria-labelledby="gr-pick-h">
          <h2 id="gr-pick-h" className="gr-h2">{t('groups.pick.h2')}</h2>
          <p className="gr-note">{t('groups.pick.lead')}</p>
          {open.length ? (
            <ul className="gr-cards">
              {open.map((g, i) => (
                <OpenGroupCard key={g.id} group={g} main={i === 0} busy={busy} onPick={join} />
              ))}
            </ul>
          ) : (
            <p className="gr-empty">{t('groups.pick.none')}</p>
          )}
        </section>
        <section className="gr-panel" aria-labelledby="gr-code-h">
          <h2 id="gr-code-h" className="gr-h2">{t('groups.code.h2')}</h2>
          <CodeForm courseId={course.id} onDone={(g) => {
            setMessage({ ok: true, text: t('groups.join.done', { name: groupName(g, lang) }) })
            reload()
          }} />
        </section>
        {!open.length ? (
          <div className="gr-panel gr-alone">
            <p>{t('groups.pick.alone')}</p>
            {target ? (
              <Link to={target.to} className="btn btn--solid btn--sm">
                {t('groups.mine.continue')} <span className="arw" aria-hidden="true">&rarr;</span>
              </Link>
            ) : null}
          </div>
        ) : null}
      </>
    )
  }

  return (
    <>
      <PageHead tight eyebrow={t('groups.eyebrow')} title={course.title} lead={mine ? t('groups.lead.member') : t('groups.lead.none')} />
      <section className="band band--paper gr-page">
        <div className="wrap gr-wrap">
          {message ? (
            <p className={`gr-msg${message.ok ? '' : ' is-error'}`} role={message.ok ? 'status' : 'alert'}>
              {message.text}
            </p>
          ) : null}
          {body}
          {backLinks}
        </div>
      </section>
    </>
  )
}

export default GroupPage
