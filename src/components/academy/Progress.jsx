/**
 * PROGRESS RING and PROGRESS BAR — both draw themselves in the first time
 * they scroll into view (straight away with reduced motion).
 */

import { useInView } from '../../lib/useInView'
import { useT } from '../../i18n/index.jsx'

const clamp = (n) => Math.max(0, Math.min(100, Number(n) || 0))

/**
 * value: 0–100. tone: 'light' on white, 'dark' on navy.
 * children: what sits in the middle (defaults to the percentage).
 */
export function ProgressRing({ value, size = 64, stroke = 5, tone = 'light', label, children }) {
  const { t } = useT()
  const [ref, seen] = useInView(0.4)
  const radius = (size - stroke) / 2
  const length = 2 * Math.PI * radius
  const pct = clamp(value)
  return (
    <span
      ref={ref}
      className={`pring pring--${tone}`}
      style={{ width: size, height: size }}
      role="img"
      aria-label={label || t('portal.ring.complete', { pct: Math.round(pct) })}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <circle className="pring-track" cx={size / 2} cy={size / 2} r={radius} strokeWidth={stroke} fill="none" />
        <circle
          className="pring-fill"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={stroke}
          fill="none"
          strokeDasharray={length}
          strokeDashoffset={seen ? length * (1 - pct / 100) : length}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      <span className="pring-mid" aria-hidden="true">
        {children ?? `${Math.round(pct)}%`}
      </span>
    </span>
  )
}

export function ProgressBar({ value, label, tone = 'light' }) {
  const [ref, seen] = useInView(0.4)
  const pct = clamp(value)
  return (
    <span
      ref={ref}
      className={`pbar pbar--${tone}`}
      role="progressbar"
      aria-valuenow={Math.round(pct)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
    >
      <span style={{ width: seen ? `${pct}%` : 0 }} />
    </span>
  )
}
