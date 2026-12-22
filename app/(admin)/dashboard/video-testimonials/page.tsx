import type { Metadata } from 'next'
import prisma from '@/lib/prisma'
import VideoTestimonialManager from '@/components/dashboard/VideoTestimonialManager'
import { normalizeLayout, videoPoster } from '@/lib/videoTestimonials'

export const metadata: Metadata = { title: 'Video Testimonials | Admin' }
export const dynamic = 'force-dynamic'

export default async function VideoTestimonialsPage() {
  const [videos, settings] = await Promise.all([
    prisma.videoTestimonial.findMany({ orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }] }),
    prisma.siteSettings.upsert({ where: { id: 'singleton' }, update: {}, create: { id: 'singleton' } }),
  ])

  return (
    <div style={{ maxWidth: '980px' }}>
      <div className="dash-page-head">
        <h1>Video Testimonials</h1>
        <p>Add, remove and reorder the student videos shown on the Home and Workshops pages</p>
      </div>
      <VideoTestimonialManager
        initialVideos={videos.map((v) => ({
          id: v.id,
          title: v.title,
          videoUrl: v.videoUrl,
          posterUrl: v.posterUrl ?? '',
          thumb: videoPoster(v.videoUrl, v.posterUrl),
          active: v.active,
          showOnHome: v.showOnHome,
          showOnWorkshops: v.showOnWorkshops,
        }))}
        initialHomeLayout={normalizeLayout(settings.homeVideoLayout)}
        initialWorkshopsLayout={normalizeLayout(settings.workshopsVideoLayout)}
      />
    </div>
  )
}
