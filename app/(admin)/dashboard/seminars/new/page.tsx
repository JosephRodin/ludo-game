import type { Metadata } from 'next'
import Link from 'next/link'
import prisma from '@/lib/prisma'
import SeminarForm from '@/components/dashboard/SeminarForm'

export const metadata: Metadata = { title: 'Add Workshop | Admin' }

interface Props {
  searchParams: Promise<{ template?: string }>
}

export default async function NewSeminarPage({ searchParams }: Props) {
  const { template } = await searchParams
  const [instructors, templates] = await Promise.all([
    prisma.instructor.findMany({ orderBy: { sortOrder: 'asc' }, select: { id: true, name: true } }),
    prisma.seminarTemplate.findMany({ orderBy: { name: 'asc' } }),
  ])

  return (
    <div>
      {/* Breadcrumb */}
      <nav style={{ fontSize: '12px', color: '#53616B', marginBottom: '20px', letterSpacing: '0.04em' }}>
        <Link href="/dashboard/seminars" style={{ color: '#1E5F5F', textDecoration: 'none' }}>
          Workshops
        </Link>
        <span style={{ margin: '0 8px' }}>›</span>
        Add New Workshop
      </nav>

      <div className="dash-page-head">
        <h1>Add New Workshop</h1>
      </div>

      <SeminarForm instructors={instructors} templates={templates} initialTemplateId={template} />
    </div>
  )
}
