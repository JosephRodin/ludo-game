'use client'

import { useEffect, useRef, useState } from 'react'
import { parseVideoEmbed } from '@/lib/video'

interface VideoTestimonialCardProps {
  src: string
  poster: string | null
  label: string
}

// Shared across every mounted VideoTestimonialCard on the page (both rows),
// so starting one pauses whichever other testimonial is currently playing —
// works for both the custom play button and native controls (rewind bar,
// on-screen play/pause), since those fire the same 'play'/'pause' DOM events.
const mountedVideos = new Set<HTMLVideoElement>()

function pauseOtherVideos(current: HTMLVideoElement) {
  mountedVideos.forEach((video) => {
    if (video !== current && !video.paused) video.pause()
  })
}

export default function VideoTestimonialCard({ src, poster, label }: VideoTestimonialCardProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const embed = parseVideoEmbed(src)
  const isEmbed = embed.type === 'youtube' || embed.type === 'vimeo'
  const [isPlaying, setIsPlaying] = useState(false)
  // The <video> element itself isn't mounted until the user presses play.
  // Safari renders an opaque "media failed to load" glyph inside the video's
  // own box on error — on top of any poster image or custom play button
  // placed behind/beside it — so eagerly mounting a <video src> that hasn't
  // loaded yet is what was hiding the thumbnail. Showing a plain <img> poster
  // up front and only creating the <video> on click sidesteps that entirely.
  const [activated, setActivated] = useState(false)

  useEffect(() => {
    const el = videoRef.current
    if (!el) return
    mountedVideos.add(el)
    return () => {
      mountedVideos.delete(el)
    }
  }, [activated])

  const handlePlayClick = () => {
    if (activated) {
      videoRef.current?.play()
    } else {
      setActivated(true)
    }
  }

  return (
    <div className="video-card">
      <div className="video-thumb">
        {activated && isEmbed ? (
          <iframe
            className="testimonial-embed"
            src={`${embed.embedUrl}?autoplay=1`}
            title={label}
            allow="autoplay; fullscreen; picture-in-picture"
            allowFullScreen
          />
        ) : activated ? (
          <video
            ref={videoRef}
            className="testimonial-video"
            src={src}
            poster={poster ?? undefined}
            controls
            autoPlay
            playsInline
            preload="metadata"
            aria-label={label}
            onPlay={(e) => {
              setIsPlaying(true)
              pauseOtherVideos(e.currentTarget)
            }}
            onPause={() => setIsPlaying(false)}
          />
        ) : poster ? (
          <img className="video-poster-fallback" src={poster} alt="" aria-hidden="true" />
        ) : (
          <div className="video-poster-empty" aria-hidden="true" />
        )}
        {!isPlaying && !(activated && isEmbed) && (
          <button
            type="button"
            className="play-btn"
            aria-label={`Play video: ${label}`}
            onClick={handlePlayClick}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="#1E5F5F" aria-hidden="true">
              <path d="M8 5v14l11-7z" />
            </svg>
          </button>
        )}
      </div>
      <div className="video-body">
        <h3 className="video-title">{label}</h3>
      </div>
    </div>
  )
}
