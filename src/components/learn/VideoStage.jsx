/**
 * VIDEO STAGE — a 16:9 dark stage with a large play button. The YouTube or
 * Vimeo player (or a video file) loads only when the student presses play,
 * so nothing from those sites loads until then.
 */

import { useState } from 'react'
import { Lock, Play } from 'lucide-react'
import { videoEmbedUrl } from '../../lib/courseHelpers'
import { useT } from '../../i18n/index.jsx'

function withAutoplay(url) {
  return `${url}${url.includes('?') ? '&' : '?'}autoplay=1`
}

function VideoStage({ lesson, locked = false, loading = false }) {
  const { t } = useT()
  const [playing, setPlaying] = useState(false)
  const url = locked || loading ? '' : videoEmbedUrl(lesson.videoUrl)
  const isEmbed = /youtube|youtu\.be|vimeo/i.test(url)

  if (playing && url) {
    return (
      <div className="vstage is-playing">
        {isEmbed ? (
          <iframe
            src={withAutoplay(url)}
            title={t('learn.video.title', { title: lesson.title })}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
          />
        ) : (
          <video controls autoPlay>
            <source src={url} />
            {t('learn.video.unsupported')}
          </video>
        )}
      </div>
    )
  }

  return (
    <div className="vstage">
      <div className="vstage-glow" aria-hidden="true" />
      {locked ? (
        <div className="vstage-msg">
          <span className="vstage-ic" aria-hidden="true">
            <Lock size={22} />
          </span>
          <p>{t('learn.video.locked')}</p>
        </div>
      ) : url ? (
        <button type="button" className="vstage-play" onClick={() => setPlaying(true)}>
          <span className="vstage-btn" aria-hidden="true">
            <Play size={30} fill="currentColor" />
          </span>
          <span className="vstage-label">
            {lesson.durationMinutes
              ? t('learn.video.playWith', { duration: t('common.minutes', { count: lesson.durationMinutes }) })
              : t('learn.video.play')}
          </span>
        </button>
      ) : (
        <div className="vstage-msg">
          <span className="vstage-ic is-soft" aria-hidden="true">
            <Play size={22} />
          </span>
          <p>{loading ? t('learn.video.loading') : t('learn.video.soon')}</p>
          {!loading && lesson.durationMinutes ? (
            <span>{t('learn.video.about', { count: lesson.durationMinutes })}</span>
          ) : null}
        </div>
      )}
    </div>
  )
}

export default VideoStage
