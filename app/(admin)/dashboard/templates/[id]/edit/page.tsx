import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import prisma from '@/lib/prisma'
import SeminarTemplateForm from '@/components/dashboard/SeminarTemplateForm'

export const metadata: Metadata = { title: 'Edit Template | Admin' }

interface Props {
  params: Promise<{ id: string }>
}

export default async function EditSeminarTemplatePage({ params }: Props) {
  const { id } = await params

  const template = await prisma.seminarTemplate.findUnique({ where: { id } })
  if (!template) notFound()

  return (
    <div>
      <nav style={{ fontSize: '12px', color: '#53616B', marginBottom: '20px', letterSpacing: '0.04em' }}>
        <Link href="/dashboard/templates" style={{ color: '#1E5F5F', textDecoration: 'none' }}>
          Class Templates
        </Link>
        <span style={{ margin: '0 8px' }}>›</span>
        <span style={{ color: '#1E1E1E' }}>{template.name}</span>
        <span style={{ margin: '0 8px' }}>›</span>
        Edit
      </nav>

      <div className="dash-page-head">
        <h1>Edit Template</h1>
      </div>

      <SeminarTemplateForm
        templateId={template.id}
        initial={{
          name: template.name,
          level: template.level,
          category: template.category,
          location: template.location,
          coverImageUrl: template.coverImageUrl,
          videoUrl: template.videoUrl,
          aboutCourse: template.aboutCourse,
          schedule: template.schedule,
          whatToBring: template.whatToBring,
          whatToWear: template.whatToWear,
          cancellationPolicy: template.cancellationPolicy,
          ceInfo: template.ceInfo,
          galleryImagesJson: template.galleryImagesJson,
          ticketOptionsJson: template.ticketOptionsJson,
        }}
      />
    </div>
  )
}
