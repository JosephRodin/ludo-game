import type { Metadata } from 'next'
import Link from 'next/link'
import prisma from '@/lib/prisma'
import SeminarTemplateList from '@/components/dashboard/SeminarTemplateList'

export const metadata: Metadata = { title: 'Class Templates | Admin' }

export default async function SeminarTemplatesPage() {
  const templates = await prisma.seminarTemplate.findMany({ orderBy: { name: 'asc' } })

  return (
    <div>
      <div className="dash-page-head">
        <div className="dash-page-head-row">
          <div>
            <h1>Class Templates</h1>
            <p>
              Reusable content for classes you run repeatedly — start a new workshop from a template
              instead of re-entering the same details each time.
            </p>
          </div>
          <Link href="/dashboard/templates/new" className="dash-btn dash-btn-primary">
            + New Template
          </Link>
        </div>
      </div>

      <SeminarTemplateList templates={templates} />
    </div>
  )
}
