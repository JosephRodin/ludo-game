import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import prisma from '@/lib/prisma'
import SeminarForm from '@/components/dashboard/SeminarForm'

export const metadata: Metadata = { title: 'Edit Workshop | Admin' }

interface Props {
  params: Promise<{ id: string }>
}

export default async function EditSeminarPage({ params }: Props) {
  const { id } = await params

  const [seminar, instructors, coupons] = await Promise.all([
    prisma.seminar.findUnique({
      where: { id },
      include: { ticketOptions: { orderBy: { sortOrder: 'asc' } } },
    }),
    prisma.instructor.findMany({ orderBy: { sortOrder: 'asc' }, select: { id: true, name: true } }),
    prisma.coupon.findMany({ orderBy: { code: 'asc' } }),
  ])

  if (!seminar) notFound()

  return (
    <div>
      {/* Breadcrumb */}
      <nav style={{ fontSize: '12px', color: '#53616B', marginBottom: '20px', letterSpacing: '0.04em' }}>
        <Link href="/dashboard/seminars" style={{ color: '#1E5F5F', textDecoration: 'none' }}>
          Workshops
        </Link>
        <span style={{ margin: '0 8px' }}>›</span>
        <span style={{ color: '#1E1E1E' }}>{seminar.title}</span>
        <span style={{ margin: '0 8px' }}>›</span>
        Edit
      </nav>

      <div className="dash-page-head">
        <h1>Edit Workshop</h1>
      </div>

      <SeminarForm
        seminarId={seminar.id}
        instructors={instructors}
        coupons={coupons}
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
          galleryImagesJson: seminar.galleryImagesJson,
          datesJson: seminar.datesJson,
          aboutCourse: seminar.aboutCourse ?? '',
          schedule: seminar.schedule ?? '',
          whatToBring: seminar.whatToBring ?? '',
          whatToWear: seminar.whatToWear ?? '',
          cancellationPolicy: seminar.cancellationPolicy ?? '',
          ceInfo: seminar.ceInfo ?? '',
          organizer: seminar.organizer ?? '',
          externalRegistrationUrl: seminar.externalRegistrationUrl ?? '',
          classCategories: seminar.classCategories ?? '',
          customSectionsJson: seminar.customSectionsJson,
          ticketOptions: seminar.ticketOptions,
        }}
      />
    </div>
  )
}
