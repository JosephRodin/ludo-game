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
