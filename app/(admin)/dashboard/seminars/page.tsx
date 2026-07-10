import type { Metadata } from 'next'
import Link from 'next/link'
import prisma from '@/lib/prisma'
import SeminarList from '@/components/dashboard/SeminarList'

export const metadata: Metadata = { title: 'Seminars — Admin' }

async function getSeminars() {
  return prisma.seminar.findMany({
    orderBy: { createdAt: 'desc' },
    include: { _count: { select: { registrations: true } }, instructor: true },
  })
}

export default async function SeminarsPage() {
  const seminars = await getSeminars()

  return (
    <div style={{ padding: '40px 32px' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '32px',
        }}
      >
        <div>
          <h1
            style={{
              fontFamily: '"Cormorant Garamond", serif',
              fontSize: '32px',
              fontWeight: 400,
              color: '#1E1E1E',
              marginBottom: '4px',
            }}
          >
            Seminars
          </h1>
          <p style={{ fontSize: '13px', color: '#53616B' }}>
            {seminars.length} seminar{seminars.length !== 1 ? 's' : ''} total
          </p>
        </div>
        <Link
          href="/dashboard/seminars/new"
          className="btn-teal"
          style={{ padding: '10px 24px', fontSize: '12px' }}
        >
          + Add Seminar
        </Link>
      </div>

      <SeminarList seminars={seminars} />
    </div>
  )
}
