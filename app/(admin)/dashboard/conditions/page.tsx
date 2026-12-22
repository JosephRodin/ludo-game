import type { Metadata } from 'next'
import Link from 'next/link'
import prisma from '@/lib/prisma'
import ConditionPageList from '@/components/dashboard/ConditionPageList'

export const metadata: Metadata = { title: 'Condition Pages | Admin' }

export default async function ConditionPagesPage() {
  const pages = await prisma.conditionPage.findMany({ orderBy: { sortOrder: 'asc' } })

  return (
    <div>
      <div className="dash-page-head">
        <div className="dash-page-head-row">
          <div>
            <h1>Condition Pages</h1>
            <p>
              The &ldquo;Conditions Treated&rdquo; cards on the Manual Therapy page, each with its
              own unlisted detail page.
            </p>
          </div>
          <Link href="/dashboard/conditions/new" className="dash-btn dash-btn-primary">
            + Add Condition Page
          </Link>
        </div>
      </div>

      <ConditionPageList pages={pages} />
    </div>
  )
}
