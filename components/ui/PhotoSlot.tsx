import { parseVideoEmbed, youtubeBackgroundParams } from '@/lib/video'

interface PhotoSlotProps {
  label: string
  style?: React.CSSProperties
  className?: string
  isVideo?: boolean
  src?: string
}

export default function PhotoSlot({ label, style, className, isVideo = false, src }: PhotoSlotProps) {
  const icon = isVideo ? '▶' : '⬚'
  const prefix = isVideo ? 'Video' : 'Photo'

  if (isVideo && src) {
    const embed = parseVideoEmbed(src)
    if (embed.type === 'mp4') {
      return (
        <video
          src={embed.embedUrl}
          className={className}
          style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', ...style }}
          autoPlay
          muted
          loop
          playsInline
          aria-label={label}
        />
      )
    }
    if (embed.type === 'youtube' || embed.type === 'vimeo') {
      const videoId = embed.embedUrl.split('/').pop() ?? ''
      const bgSrc = embed.type === 'youtube' ? youtubeBackgroundParams(embed.embedUrl, videoId) : `${embed.embedUrl}?autoplay=1&muted=1&loop=1&background=1`
      return (
        <div style={{ width: '100%', height: '100%', overflow: 'hidden', position: 'relative', ...style }} className={className}>
          <iframe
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
      )
    }
  }

  if (src) {
    return (
      <img
        src={src}
        alt={label}
        className={className}
        style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', ...style }}
      />
    )
  }

  return (
    <div
      className={`photo-slot${className ? ` ${className}` : ''}`}
      style={style}
      aria-label={`${prefix} placeholder: ${label}`}
    >
      <span style={{ fontSize: '28px', opacity: 0.4, display: 'block', marginBottom: '4px' }}>
        {icon}
      </span>
      {prefix}: {label}
    </div>
  )
}
