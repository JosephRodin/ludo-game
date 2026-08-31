'use client'

import { useRef, useState } from 'react'
import { parseVideoEmbed, youtubeBackgroundParams } from '@/lib/video'

interface HeroVideoWithSoundProps {
  label: string
  src: string
}

export default function HeroVideoWithSound({ label, src }: HeroVideoWithSoundProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const iframeRef = useRef<HTMLIFrameElement>(null)
  const [muted, setMuted] = useState(true)

  const embed = parseVideoEmbed(src)

  const toggleSound = () => {
    const next = !muted
    setMuted(next)

    if (videoRef.current) {
      videoRef.current.muted = next
    }

    const frameWindow = iframeRef.current?.contentWindow
    if (frameWindow) {
      if (embed.type === 'youtube') {
        frameWindow.postMessage(
          JSON.stringify({ event: 'command', func: next ? 'mute' : 'unMute', args: [] }),
          '*'
        )
      } else if (embed.type === 'vimeo') {
        frameWindow.postMessage(JSON.stringify({ method: 'setMuted', value: next }), '*')
      }
    }
  }

  const soundButton = (
    <button
      type="button"
      onClick={toggleSound}
      className="hero-sound-toggle"
      aria-label={muted ? 'Unmute background video' : 'Mute background video'}
      aria-pressed={!muted}
    >
      {muted ? (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 9v6h4l5 5V4L8 9H4Z" />
          <line x1="16.5" y1="9.5" x2="22" y2="15" />
          <line x1="22" y1="9.5" x2="16.5" y2="15" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 9v6h4l5 5V4L8 9H4Z" />
          <path d="M16 8.5a5 5 0 0 1 0 7" />
          <path d="M18.5 6a9 9 0 0 1 0 12" />
        </svg>
      )}
    </button>
  )

  if (embed.type === 'mp4') {
    return (
      <>
        <div style={{ position: 'absolute', inset: 0, zIndex: -3 }}>
          <video
            ref={videoRef}
            src={embed.embedUrl}
            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
            autoPlay
            muted={muted}
            loop
            playsInline
            aria-label={label}
          />
        </div>
        {soundButton}
      </>
    )
  }

  if (embed.type === 'youtube' || embed.type === 'vimeo') {
    const videoId = embed.embedUrl.split('/').pop() ?? ''
    const origin = typeof window !== 'undefined' ? window.location.origin : ''
    const bgSrc =
      embed.type === 'youtube'
        ? `${youtubeBackgroundParams(embed.embedUrl, videoId)}&enablejsapi=1&origin=${origin}`
        : `${embed.embedUrl}?autoplay=1&muted=1&loop=1&background=1`
    return (
      <>
        <div style={{ position: 'absolute', inset: 0, zIndex: -3, overflow: 'hidden' }}>
          <iframe
            ref={iframeRef}
            src={bgSrc}
            title={label}
            allow="autoplay; fullscreen"
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              width: '177.78vh',
              height: '56.25vw',
              minWidth: '100%',
              minHeight: '100%',
              transform: 'translate(-50%, -50%)',
              border: 'none',
              pointerEvents: 'none',
            }}
          />
        </div>
        {soundButton}
      </>
    )
  }

  return null
}
