import type { Metadata } from 'next'
import Link from 'next/link'
import prisma from '@/lib/prisma'
import SeminarList from '@/components/dashboard/SeminarList'

export const metadata: Metadata = { title: 'Seminars | Admin' }

async function getSeminars() {
  return prisma.seminar.findMany({
    orderBy: { createdAt: 'desc' },
    include: { _count: { select: { registrations: true } }, instructor: true },
  })
}

export default async function SeminarsPage() {
  const seminars = await getSeminars()

  return (
    <div>
      <div className="dash-page-head">
        <div className="dash-page-head-row">
          <div>
            <h1>Seminars</h1>
            <p>
              {seminars.length} seminar{seminars.length !== 1 ? 's' : ''} total
            </p>
          </div>
          <Link href="/dashboard/seminars/new" className="dash-btn dash-btn-primary">
            + Add Seminar
          </Link>
        </div>
      </div>

      <SeminarList seminars={seminars} />
    </div>
  )
}
