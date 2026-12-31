import { useEffect } from 'react'

export interface Media {
  kind: 'video' | 'image'
  url: string
}

/** Extract a video id from common YouTube link shapes, or null. */
function youtubeId(url: string): string | null {
  const m = url.match(/(?:youtu\.be\/|[?&]v=|embed\/|shorts\/)([\w-]{11})/)
  if (m) return m[1]
  return /^[\w-]{11}$/.test(url) ? url : null
}

export function YouTubeIcon() {
  return (
    <svg viewBox="0 0 28 20" width="28" height="20" aria-hidden="true">
      <rect width="28" height="20" rx="5" fill="#f00" />
      <path d="M11.2 5.2v9.6l8.4-4.8z" fill="#fff" />
    </svg>
  )
}

export function PictureIcon() {
  return (
    <svg viewBox="0 0 26 20" width="26" height="20" aria-hidden="true">
      <rect
        x="1"
        y="1"
        width="24"
        height="18"
        rx="4"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      />
      <circle cx="8.5" cy="7" r="2" fill="currentColor" />
      <path d="M3.5 17l6-6.5 4 4 3.5-3.5 5.5 6z" fill="currentColor" />
    </svg>
  )
}

interface MediaModalProps {
  media: Media
  onClose: () => void
}

export default function MediaModal({ media, onClose }: MediaModalProps) {
  const id = media.kind === 'video' ? youtubeId(media.url) : null

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  if (media.kind === 'video' && !id) return null

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className={`modal ${media.kind}`}
        role="dialog"
        aria-modal="true"
        aria-label={media.kind === 'video' ? 'Video' : 'Image'}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="modal-close"
          aria-label="Close"
          onClick={onClose}
          autoFocus
        >
          ×
        </button>
        {media.kind === 'video' ? (
          <iframe
            src={`https://www.youtube.com/embed/${id}?autoplay=1&rel=0`}
            title="YouTube video"
            allow="accelerometer; autoplay; encrypted-media; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <img className="modal-img" src={media.url} alt="" />
        )}
      </div>
    </div>
  )
}
