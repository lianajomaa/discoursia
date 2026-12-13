/**
 * ADMIN CHARTS — small inline SVG charts, no chart library.
 * Every chart draws itself in once it scrolls into view (instantly with
 * reduced motion) and keeps its numbers in text, so nothing relies on
 * colour alone.
 */

import { useEffect, useRef, useState } from 'react'
import { useInView } from '../../lib/useInView'
import { useT } from '../../i18n/index.jsx'

/*
 * In Arabic, time runs right to left: the line chart and sparkline work out
 * every x position as usual, then mirror it (x' = width - x) just before
 * drawing. Bars and the donut are mirrored by the stylesheet.
 */

/* Measures a box's width so charts draw at real pixels (text stays readable). */
function useWidth(fallback) {
  const ref = useRef(null)
  const [width, setWidth] = useState(fallback)
  useEffect(() => {
    const node = ref.current
    if (!node || !('ResizeObserver' in window)) return undefined
    const observer = new ResizeObserver(([entry]) => setWidth(Math.max(120, Math.round(entry.contentRect.width))))
    observer.observe(node)
    return () => observer.disconnect()
  }, [])
  return [ref, width]
}

/* ---------------- sparkline (tile trend) ---------------- */
export function Sparkline({ values = [], label }) {
  const [ref, seen] = useInView(0.2)
  const [box, w] = useWidth(160)
  const { isAr } = useT()
  const h = 34
  const max = Math.max(1, ...values)
  const step = values.length > 1 ? w / (values.length - 1) : w
  const pts = values.map((v, i) => [isAr ? w - i * step : i * step, h - 3 - (v / max) * (h - 6)])
  const line = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ')
  const firstX = pts[0]?.[0] ?? 0
  const lastX = pts[pts.length - 1]?.[0] ?? w
  return (
    <div ref={box} className="an-spark-box">
    <svg ref={ref} className={`an-spark${seen ? ' is-in' : ''}`} width={w} height={h} viewBox={`0 0 ${w} ${h}`} role="img" aria-label={label}>
      {values.length > 1 ? (
        <>
          <path className="an-spark-fill" d={`${line} L${lastX.toFixed(1)},${h} L${firstX.toFixed(1)},${h} Z`} />
          <path className="an-spark-line" d={line} pathLength="1" />
        </>
      ) : null}
    </svg>
    </div>
  )
}

/* ---------------- line chart with soft fill ---------------- */
export function LineChart({ points, formatLabel, formatTip, emptyText, tableCaption, labels }) {
  const [ref, seen] = useInView(0.25)
  const [hover, setHover] = useState(null)
  const [box, W] = useWidth(640)
  const { isAr, num } = useT()
  const total = points.reduce((n, p) => n + p.value, 0)
  const H = W > 560 ? 330 : 240
  // in Arabic the mirroring below moves this padding: the axis numbers sit on the right
  const pad = { top: 16, right: 12, bottom: 30, left: 32 }
  const innerW = W - pad.left - pad.right
  const innerH = H - pad.top - pad.bottom
  const top = Math.max(4, Math.ceil(Math.max(...points.map((p) => p.value), 0) / 4) * 4)
  // x: position in reading order from the left (used for the tooltip); X: where it is drawn
  const x = (i) => pad.left + (points.length > 1 ? (i * innerW) / (points.length - 1) : innerW / 2)
  const mirror = (px) => (isAr ? W - px : px)
  const X = (i) => mirror(x(i))
  const y = (v) => pad.top + innerH - (v / top) * innerH
  const line = points.map((p, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)},${y(p.value).toFixed(1)}`).join(' ')
  const area = `${line} L${X(points.length - 1)},${pad.top + innerH} L${X(0)},${pad.top + innerH} Z`
  const ticks = [0, top / 4, top / 2, (3 * top) / 4, top]

  return (
    <div className="an-chart" ref={box}>
      <svg
        ref={ref}
        width={W}
        height={H}
        viewBox={`0 0 ${W} ${H}`}
        className={`an-line${seen ? ' is-in' : ''}`}
        role="img"
        aria-label={labels.aria}
        onMouseLeave={() => setHover(null)}
      >
        {ticks.map((t) => (
          <g key={t}>
            <line className="an-grid" x1={mirror(pad.left)} x2={mirror(W - pad.right)} y1={y(t)} y2={y(t)} />
            <text
              className="an-axis"
              x={isAr ? W - pad.left + 8 : pad.left - 8}
              y={y(t) + 4}
              textAnchor={isAr ? 'start' : 'end'}
            >
              {t}
            </text>
          </g>
        ))}
        {points.map((p, i) =>
          i % (W < 520 ? 3 : 2) === 0 || i === points.length - 1 ? (
            <text key={p.key} className="an-axis" x={X(i)} y={H - 8} textAnchor="middle">
              {formatLabel(p)}
            </text>
          ) : null
        )}
        <path className="an-area" d={area} />
        <path className="an-path" d={line} pathLength="1" />
        {hover !== null ? (
          <line className="an-cross" x1={X(hover)} x2={X(hover)} y1={pad.top} y2={pad.top + innerH} />
        ) : null}
        {points.map((p, i) => (
          <circle key={p.key} className={`an-dot${hover === i ? ' is-on' : ''}`} cx={X(i)} cy={y(p.value)} r={hover === i ? 5 : 3} />
        ))}
        {points.map((p, i) => (
          <rect
            key={p.key}
            className="an-hit"
            x={X(i) - innerW / points.length / 2}
            y={pad.top}
            width={innerW / points.length}
            height={innerH}
            onMouseEnter={() => setHover(i)}
          />
        ))}
      </svg>
      {hover !== null ? (
        // insetInlineStart counts from the right in Arabic, where the drawn point
        // sits W - X = x from the right: so the un-mirrored x is correct in both
        // languages (the stylesheet shifts the tip by +50% in right-to-left).
        <div
          className="an-tip"
          style={{ insetInlineStart: `${(x(hover) / W) * 100}%`, top: `${(y(points[hover].value) / H) * 100}%` }}
          role="status"
        >
          {formatTip(points[hover])}
        </div>
      ) : null}
      {total === 0 ? <p className="an-chart-empty"><span>{emptyText}</span></p> : null}
      <table className="sr-only">
        <caption>{tableCaption}</caption>
        <tbody>
          {points.map((p) => (
            <tr key={p.key}>
              <th scope="row">{formatLabel(p)}</th>
              <td>{num(p.value)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/* ---------------- donut ---------------- */
export function Donut({ slices, totalLabel, emptyText, formatPercent }) {
  const [ref, seen] = useInView(0.3)
  const { num } = useT()
  const total = slices.reduce((n, s) => n + s.value, 0)
  const r = 70
  const c = 2 * Math.PI * r
  const gap = total > 0 && slices.filter((s) => s.value > 0).length > 1 ? 3 : 0
  let offset = 0
  return (
    <div className="an-donut" ref={ref}>
      <div className="an-donut-fig">
        <svg viewBox="0 0 180 180" className={seen ? 'is-in' : ''} aria-hidden="true">
          <circle className="an-donut-track" cx="90" cy="90" r={r} />
          {total > 0
            ? slices.map((s) => {
                if (!s.value) return null
                const len = (s.value / total) * c
                const el = (
                  <circle
                    key={s.key}
                    className="an-donut-seg"
                    cx="90"
                    cy="90"
                    r={r}
                    stroke={s.color}
                    strokeDasharray={`${Math.max(0, len - gap)} ${c}`}
                    strokeDashoffset={-offset}
                  />
                )
                offset += len
                return el
              })
            : null}
        </svg>
        <div className="an-donut-mid">
          <strong>{num(total)}</strong>
          <span>{totalLabel}</span>
        </div>
      </div>
      {total > 0 ? (
        <ul className="an-legend">
          {slices.map((s) => (
            <li key={s.key}>
              <span className="sw" style={{ background: s.color }} aria-hidden="true" />
              <span className="nm">{s.label}</span>
              <span className="ct">
                {num(s.value)} <em>{formatPercent(total ? Math.round((s.value / total) * 100) : 0)}</em>
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="an-chart-empty is-static">{emptyText}</p>
      )}
    </div>
  )
}

/* ---------------- horizontal bars ---------------- */
export function Bars({ rows, max, emptyText }) {
  const [ref, seen] = useInView(0.25)
  const { num } = useT()
  const top = max ?? Math.max(1, ...rows.map((r) => r.value))
  if (!rows.length) return <p className="an-chart-empty is-static">{emptyText}</p>
  return (
    <ul className={`an-bars${seen ? ' is-in' : ''}`} ref={ref}>
      {rows.map((row, i) => (
        <li key={row.key} style={{ '--d': `${i * 70}ms` }}>
          <div className="an-bar-head">
            <span className="nm">{row.label}</span>
            <span className="ct">
              {num(row.value)}
              {row.note ? <em>{row.note}</em> : null}
            </span>
          </div>
          <div className="an-bar-track" aria-hidden="true">
            <span style={{ '--w': `${top ? (row.value / top) * 100 : 0}%` }} />
          </div>
          {row.sub ? <p className="an-bar-sub">{row.sub}</p> : null}
        </li>
      ))}
    </ul>
  )
}
