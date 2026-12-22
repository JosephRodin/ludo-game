import { MetadataRoute } from 'next'
import prisma from '@/lib/prisma'

const BASE = 'https://josephrodin.com'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const seminars = await prisma.seminar.findMany({
    where: { status: { in: ['published', 'past'] } },
    select: { slug: true, updatedAt: true },
  })

  const staticPages: MetadataRoute.Sitemap = [
    { url: `${BASE}/`, lastModified: new Date(), changeFrequency: 'weekly', priority: 1 },
    { url: `${BASE}/workshops`, lastModified: new Date(), changeFrequency: 'weekly', priority: 0.9 },
    { url: `${BASE}/psychotherapy`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.8 },
    { url: `${BASE}/manual-therapy`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.8 },
    { url: `${BASE}/about`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.7 },
    { url: `${BASE}/contact`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.7 },
  ]

  const seminarPages: MetadataRoute.Sitemap = seminars.map((s) => ({
    url: `${BASE}/workshops/${s.slug}`,
    lastModified: s.updatedAt,
    changeFrequency: 'weekly',
    priority: 0.8,
  }))

  return [...staticPages, ...seminarPages]
}
