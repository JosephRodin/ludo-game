import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import prisma from '@/lib/prisma'
import { parseDates } from '@/lib/utils'
import InstructorForm from '@/components/dashboard/InstructorForm'

export const metadata: Metadata = { title: 'Edit Instructor — Admin' }

interface Props {
  params: Promise<{ id: string }>
}

export default async function EditInstructorPage({ params }: Props) {
  const { id } = await params
  const instructor = await prisma.instructor.findUnique({
    where: { id },
    include: {
      seminars: { orderBy: { createdAt: 'desc' }, include: { _count: { select: { registrations: true } } } },
    },
  })
  if (!instructor) notFound()

  return (
    <div style={{ padding: '40px 32px' }}>
      <nav style={{ fontSize: '12px', color: '#53616B', marginBottom: '24px', letterSpacing: '0.04em' }}>
        <Link href="/dashboard/instructors" style={{ color: '#1E5F5F', textDecoration: 'none' }}>
          Instructors
        </Link>
        <span style={{ margin: '0 8px' }}>›</span>
        {instructor.name}
      </nav>

      <h1 style={{ fontFamily: '"Cormorant Garamond", serif', fontSize: '32px', fontWeight: 400, color: '#1E1E1E', marginBottom: '32px' }}>
        Edit Instructor
      </h1>

      <InstructorForm instructorId={instructor.id} initial={instructor} />

      <div style={{ marginTop: '40px', maxWidth: '640px' }}>
        <h3 style={{ fontFamily: '"Cormorant Garamond", serif', fontSize: '20px', fontWeight: 500, color: '#1E1E1E', marginBottom: '16px' }}>
          Seminar History ({instructor.seminars.length})
        </h3>
        {instructor.seminars.length === 0 ? (
          <p style={{ fontSize: '13px', color: '#53616B' }}>No seminars assigned yet.</p>
        ) : (
          <div style={{ background: '#FDFAF6', border: '1px solid #C8BDA5' }}>
            {instructor.seminars.map((s, i) => {
              const dates = parseDates(s.datesJson)
              return (
                <Link
                  key={s.id}
                  href={`/dashboard/seminars/${s.id}/edit`}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '14px 20px',
                    borderBottom: i < instructor.seminars.length - 1 ? '1px solid #e8e4dd' : 'none',
                    textDecoration: 'none',
                  }}
                >
                  <div>
                    <div style={{ fontSize: '14px', color: '#1E1E1E', fontWeight: 500 }}>{s.title}</div>
                    <div style={{ fontSize: '12px', color: '#53616B' }}>
                      {dates[0]?.start ?? '—'} · {s._count.registrations} registration{s._count.registrations === 1 ? '' : 's'}
                    </div>
                  </div>
                  <span style={{ fontSize: '11px', letterSpacing: '0.06em', textTransform: 'uppercase', color: '#1E5F5F' }}>
                    {s.status}
                  </span>
                </Link>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
