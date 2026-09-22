'use client'

import { useEffect, useRef, useState } from 'react'

interface VideoTestimonialCardProps {
  src: string
  poster: string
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
  const [isPlaying, setIsPlaying] = useState(false)

  useEffect(() => {
    const el = videoRef.current
    if (!el) return
    mountedVideos.add(el)
    return () => {
      mountedVideos.delete(el)
    }
  }, [])

  const handlePlayClick = () => {
    videoRef.current?.play()
  }

  return (
    <div className="video-card">
      <div className="video-thumb">
        {/* Real <img> fallback behind the video, always painted regardless of
            the video element's own state. Safari (unlike Chrome/Firefox)
            leaves the <video> box blank instead of falling back to the
            `poster` attribute when the video source fails to load, so
            without this the thumbnail is invisible in Safari specifically. */}
        <img className="video-poster-fallback" src={poster} alt="" aria-hidden="true" />
        <video
          ref={videoRef}
          className="testimonial-video"
          src={src}
          poster={poster}
          controls
          playsInline
          preload="metadata"
          aria-label={label}
          onPlay={(e) => {
            setIsPlaying(true)
            pauseOtherVideos(e.currentTarget)
          }}
          onPause={() => setIsPlaying(false)}
        />
        {!isPlaying && (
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
