import type { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'
import prisma from '@/lib/prisma'
import { parseDates, formatDate } from '@/lib/utils'
import RegistrationFlow from '@/components/forms/RegistrationFlow'

interface Props {
  params: Promise<{ slug: string }>
}

async function getSeminar(slug: string) {
  return prisma.seminar.findUnique({
    where: { slug },
    include: { ticketOptions: { orderBy: { sortOrder: 'asc' } }, instructor: true },
  })
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const seminar = await getSeminar(slug)
  if (!seminar) return { title: 'Registration' }
  const dates = parseDates(seminar.datesJson)
  const dateStr = dates[0]
    ? ` · ${formatDate(dates[0].start)}${dates.length > 1 ? `–${formatDate(dates[dates.length - 1].end)}` : ''}`
    : ''
  const description = `Register for ${seminar.title}${dateStr} in ${seminar.location}. Professional workshop training with ${seminar.instructor?.name ?? 'Joseph Rodin'}.`
  return {
    title: `Register for ${seminar.title}`,
    description,
    alternates: { canonical: `/workshops/${slug}/register` },
    openGraph: {
      title: `Register for ${seminar.title} | Joseph Rodin`,
      description,
      url: `/workshops/${slug}/register`,
      type: 'website',
      images: [{ url: '/og-image.jpg', width: 1200, height: 630, alt: 'Joseph Rodin, Workshop Registration' }],
    },
    twitter: {
      card: 'summary_large_image',
      title: `Register for ${seminar.title} | Joseph Rodin`,
      description,
      images: ['/og-image.jpg'],
    },
  }
}

export default async function RegisterPage({ params }: Props) {
  const { slug } = await params
  const seminar = await getSeminar(slug)
  if (!seminar) notFound()

  // Organized by someone else: registration and payment happen on their site.
  if (seminar.externalRegistrationUrl) redirect(seminar.externalRegistrationUrl)

  // Serialize for client component
  const seminarData = {
    id: seminar.id,
    title: seminar.title,
    slug: seminar.slug,
    location: seminar.location,
    instructor: seminar.instructor?.name ?? 'Joseph Rodin',
    datesJson: seminar.datesJson,
    ticketOptions: seminar.ticketOptions.map((t) => ({
      id: t.id,
      name: t.name,
      description: t.description ?? '',
      price: t.price,
      seatsAvailable: t.seatsAvailable,
    })),
  }

  return <RegistrationFlow seminar={seminarData} />
}
