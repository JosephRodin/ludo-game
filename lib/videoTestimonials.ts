import { parseVideoEmbed } from '@/lib/video'

export type VideoLayout = 'grid' | 'carousel'

export function normalizeLayout(value: unknown): VideoLayout {
  return value === 'carousel' ? 'carousel' : 'grid'
}

// Thumbnail for a card: the admin-chosen poster, else YouTube's own thumbnail,
// else null (the card then shows a plain placeholder).
export function videoPoster(videoUrl: string, posterUrl: string | null | undefined): string | null {
  if (posterUrl) return posterUrl
  const embed = parseVideoEmbed(videoUrl)
  if (embed.type === 'youtube') {
    const id = embed.embedUrl.split('/').pop()
    if (id) return `https://img.youtube.com/vi/${id}/hqdefault.jpg`
  }
  return null
}

// Accepts only links we can actually play: a direct video file, YouTube or Vimeo.
export function assertPlayableVideoUrl(raw: unknown): string {
  const value = typeof raw === 'string' ? raw.trim() : ''
  if (!value) throw new Error('A video link is required.')
  let url: URL
  try {
    url = new URL(value)
  } catch {
    throw new Error('Video link must be a full URL starting with https://')
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') {
    throw new Error('Video link must start with https://')
  }
  if (parseVideoEmbed(value).type === 'unknown') {
    throw new Error('Use a YouTube or Vimeo link, or a direct video file link (.mp4).')
  }
  return value
}
