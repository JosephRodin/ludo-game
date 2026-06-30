interface PhotoSlotProps {
  label: string
  style?: React.CSSProperties
  className?: string
  isVideo?: boolean
}

export default function PhotoSlot({ label, style, className, isVideo = false }: PhotoSlotProps) {
  const icon = isVideo ? '▶' : '⬚'
  const prefix = isVideo ? 'Video' : 'Photo'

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
