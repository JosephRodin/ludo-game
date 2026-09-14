import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import prisma from '@/lib/prisma'
import ConditionPageForm from '@/components/dashboard/ConditionPageForm'

export const metadata: Metadata = { title: 'Edit Condition Page | Admin' }

interface Props {
  params: Promise<{ id: string }>
}

export default async function EditConditionPage({ params }: Props) {
  const { id } = await params

  const page = await prisma.conditionPage.findUnique({ where: { id } })
  if (!page) notFound()

  return (
    <div>
      <nav style={{ fontSize: '12px', color: '#53616B', marginBottom: '20px', letterSpacing: '0.04em' }}>
        <Link href="/dashboard/conditions" style={{ color: '#1E5F5F', textDecoration: 'none' }}>
          Condition Pages
        </Link>
        <span style={{ margin: '0 8px' }}>›</span>
        <span style={{ color: '#1E1E1E' }}>{page.name}</span>
        <span style={{ margin: '0 8px' }}>›</span>
        Edit
      </nav>

      <div className="dash-page-head">
        <h1>Edit Condition Page</h1>
      </div>

      <ConditionPageForm
        pageId={page.id}
        initial={{
          name: page.name,
          slug: page.slug,
          description: page.description,
          imageUrl: page.imageUrl,
          sortOrder: page.sortOrder,
          section1Title: page.section1Title,
          section1Body: page.section1Body,
          section2Title: page.section2Title,
          section2Body: page.section2Body,
          section3Title: page.section3Title,
          section3Body: page.section3Body,
          section4Title: page.section4Title,
          section4Body: page.section4Body,
        }}
      />
    </div>
  )
}
