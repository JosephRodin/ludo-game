export type VideoEmbed =
  | { type: 'youtube'; embedUrl: string }
  | { type: 'vimeo'; embedUrl: string }
  | { type: 'mp4'; embedUrl: string }
  | { type: 'unknown' }

export function parseVideoEmbed(url: string | null | undefined): VideoEmbed {
  if (!url) return { type: 'unknown' }
  const trimmed = url.trim()

  const youtubeMatch = trimmed.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{6,})/
  )
  if (youtubeMatch) {
    return { type: 'youtube', embedUrl: `https://www.youtube.com/embed/${youtubeMatch[1]}` }
  }

  const vimeoMatch = trimmed.match(/vimeo\.com\/(?:video\/)?(\d+)/)
  if (vimeoMatch) {
    return { type: 'vimeo', embedUrl: `https://player.vimeo.com/video/${vimeoMatch[1]}` }
  }

  if (/\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(trimmed) || trimmed.includes('blob.vercel-storage.com')) {
    return { type: 'mp4', embedUrl: trimmed }
  }

  return { type: 'unknown' }
}

export function youtubeBackgroundParams(embedUrl: string, videoId: string) {
  return `${embedUrl}?autoplay=1&mute=1&loop=1&playlist=${videoId}&controls=0&showinfo=0&modestbranding=1&playsinline=1`
}
