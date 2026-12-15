/**
 * MEET YOUR INSTRUCTOR — the home page (before the closing) and the course
 * page for visitors (part 8).
 *
 * Everything is edited in the admin: Settings > Site settings ("instructor",
 * a public site setting). Until Jana fills it in, the text comes from the
 * dictionary: only what the About page already says, and the rest is shown
 * as a clearly marked placeholder. No invented facts.
 */

import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { useCatalog } from '../../context/CatalogContext'
import Reveal from './Reveal'
import { useT } from '../../i18n/index.jsx'

const DEFAULT_AREAS = ['visitor.instructor.area1', 'visitor.instructor.area2', 'visitor.instructor.area3']

/** The instructor's details in the language on screen, with the placeholders filled in. */
// eslint-disable-next-line react-refresh/only-export-components
export function useInstructor() {
  const { settings } = useCatalog()
  const { t, isAr } = useT()
  const saved = settings?.instructor && typeof settings.instructor === 'object' ? settings.instructor : {}
  const text = (field) => String((isAr && saved[`${field}_ar`]) || saved[field] || '').trim()
  const list = (field) => {
    const clean = (value) => (Array.isArray(value) ? value.map((x) => String(x).trim()).filter(Boolean) : [])
    const ar = isAr ? clean(saved[`${field}_ar`]) : []
    return ar.length ? ar : clean(saved[field])
  }
  const bio = text('bio')
  const areas = list('expertise')
  return {
    name: text('name') || t('visitor.instructor.defaultName'),
    role: text('role') || t('visitor.instructor.defaultRole'),
    bio: bio || t('visitor.instructor.defaultBio'),
    bioPlaceholder: !bio,
    areas: areas.length ? areas : DEFAULT_AREAS.map((key) => t(key)),
    photo: /^https:\/\/\S+$/i.test(String(saved.photo_url || '')) ? saved.photo_url : '',
  }
}

/** Two letters for the empty photo slot: "Jana Saab" -> "JS". */
function initials(name) {
  const parts = String(name).trim().split(/\s+/).filter(Boolean)
  return parts
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase()
}

/** The photo, or a calm placeholder with initials when there is none yet. */
export function InstructorPhoto({ instructor, size = 'lg' }) {
  const { t } = useT()
  if (instructor.photo) {
    return <img className={`ins-photo ins-photo--${size}`} src={instructor.photo} alt={instructor.name} loading="lazy" />
  }
  return (
    <span className={`ins-photo ins-photo--${size} is-empty`} role="img" aria-label={t('visitor.instructor.noPhoto', { name: instructor.name })}>
      <span aria-hidden="true">{initials(instructor.name)}</span>
    </span>
  )
}

/**
 * The section. `heading` is the section head (the home page passes its
 * numbered SectionHead; the course page its own title).
 */
function Instructor({ heading, className = '' }) {
  const { t } = useT()
  const instructor = useInstructor()
  return (
    <div className={`ins ${className}`}>
      {heading}
      <Reveal className="ins-body">
        <InstructorPhoto instructor={instructor} />
        <div className="ins-text">
          <h3 className="ins-name">{instructor.name}</h3>
          <p className="ins-role">{instructor.role}</p>
          <p className="ins-bio">{instructor.bio}</p>
          {instructor.bioPlaceholder ? <p className="ins-soon">{t('visitor.instructor.placeholder')}</p> : null}
          <p className="ins-k">{t('visitor.instructor.areas')}</p>
          <ul className="chips ins-areas">
            {instructor.areas.map((area) => (
              <li key={area}>{area}</li>
            ))}
          </ul>
          <Link className="link ins-more" to="/about">
            {t('visitor.instructor.about')}
            <span className="orb" aria-hidden="true">
              <ArrowRight size={16} />
            </span>
          </Link>
        </div>
      </Reveal>
    </div>
  )
}

export default Instructor
