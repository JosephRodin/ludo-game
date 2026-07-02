import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import prisma from '@/lib/prisma'
import SeminarForm from '@/components/dashboard/SeminarForm'

export const metadata: Metadata = { title: 'Edit Seminar — Admin' }

interface Props {
  params: Promise<{ id: string }>
}

export default async function EditSeminarPage({ params }: Props) {
  const { id } = await params

  const [seminar, instructors] = await Promise.all([
    prisma.seminar.findUnique({
      where: { id },
      include: { ticketOptions: { orderBy: { sortOrder: 'asc' } } },
    }),
    prisma.instructor.findMany({ orderBy: { sortOrder: 'asc' }, select: { id: true, name: true } }),
  ])

  if (!seminar) notFound()

  return (
    <div style={{ padding: '40px 32px' }}>
      {/* Breadcrumb */}
      <nav style={{ fontSize: '12px', color: '#53616B', marginBottom: '24px', letterSpacing: '0.04em' }}>
        <Link href="/dashboard/seminars" style={{ color: '#1E5F5F', textDecoration: 'none' }}>
          Seminars
        </Link>
        <span style={{ margin: '0 8px' }}>›</span>
        <span style={{ color: '#1E1E1E' }}>{seminar.title}</span>
        <span style={{ margin: '0 8px' }}>›</span>
        Edit
      </nav>

      <h1
        style={{
          fontFamily: '"Cormorant Garamond", serif',
          fontSize: '32px',
          fontWeight: 400,
          color: '#1E1E1E',
          marginBottom: '32px',
        }}
      >
        Edit Seminar
      </h1>

      <SeminarForm
        seminarId={seminar.id}
        instructors={instructors}
        initial={{
          title: seminar.title,
          slug: seminar.slug,
          status: seminar.status,
          level: seminar.level ?? '',
          category: seminar.category ?? '',
          location: seminar.location,
          instructorId: seminar.instructorId,
          coverImageUrl: seminar.coverImageUrl,
          videoUrl: seminar.videoUrl,
          datesJson: seminar.datesJson,
          aboutCourse: seminar.aboutCourse ?? '',
          schedule: seminar.schedule ?? '',
          whatToBring: seminar.whatToBring ?? '',
          whatToWear: seminar.whatToWear ?? '',
          cancellationPolicy: seminar.cancellationPolicy ?? '',
          ceInfo: seminar.ceInfo ?? '',
          ticketOptions: seminar.ticketOptions,
        }}
      />
    </div>
  )
}
