/**
 * COMING SOON — a calm card for a part of a lesson that exists but has no
 * content yet (a knowledge check without questions, an exercise without its
 * brief, a worksheet without its file, a final assessment without
 * questions). Never a blank tab: it says what is coming and offers a way on.
 * action: { label, onClick } or { label, to } (optional); primary: the
 * button is the page's main one (solid), otherwise it stays quiet.
 */

import { Link } from 'react-router-dom'
import { Clock } from 'lucide-react'

function ComingSoon({ kicker, title, text, action, primary = false }) {
  const btn = primary ? 'btn btn--solid lf-next' : 'btn btn--ghost lf-next'
  return (
    <div className="lcard lf-soon" role="status">
      <span className="lf-soon-ic" aria-hidden="true">
        <Clock size={18} />
      </span>
      {kicker ? <span className="pt-k">{kicker}</span> : null}
      <h2>{title}</h2>
      <p>{text}</p>
      {action ? (
        action.to ? (
          <Link to={action.to} className={btn}>
            <span>{action.label}</span>
            <span className="arw" aria-hidden="true">&rarr;</span>
          </Link>
        ) : (
          <button type="button" className={btn} onClick={action.onClick}>
            <span>{action.label}</span>
            <span className="arw" aria-hidden="true">&rarr;</span>
          </button>
        )
      ) : null}
    </div>
  )
}

export default ComingSoon
