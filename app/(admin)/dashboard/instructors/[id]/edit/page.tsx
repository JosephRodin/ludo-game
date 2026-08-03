import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import prisma from '@/lib/prisma'
import { parseDates, formatDate } from '@/lib/utils'
import InstructorForm from '@/components/dashboard/InstructorForm'

export const metadata: Metadata = { title: 'Edit Instructor | Admin' }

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
    <div>
      {/* Breadcrumb */}
      <nav style={{ fontSize: '12px', color: '#53616B', marginBottom: '20px', letterSpacing: '0.04em' }}>
        <Link href="/dashboard/instructors" style={{ color: '#1E5F5F', textDecoration: 'none' }}>
          Instructors
        </Link>
        <span style={{ margin: '0 8px' }}>›</span>
        {instructor.name}
      </nav>

      <div className="dash-page-head">
        <h1>Edit Instructor</h1>
      </div>

      <InstructorForm instructorId={instructor.id} initial={instructor} />

      <h3 className="dash-form-section-title">Workshop History ({instructor.seminars.length})</h3>

      <div className="dash-card">
        {instructor.seminars.length === 0 ? (
          <div className="dash-empty">
            <p className="title">No workshops assigned yet.</p>
          </div>
        ) : (
          <div className="dash-table-wrap">
            <table className="dash-table">
              <thead>
                <tr>
                  {['Title', 'Date', 'Registrations', 'Status'].map((h) => (
                    <th key={h}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {instructor.seminars.map((s) => {
                  const dates = parseDates(s.datesJson)
                  return (
                    <tr key={s.id}>
                      <td data-label="Title">
                        <Link href={`/dashboard/seminars/${s.id}/edit`} className="cell-link">
                          {s.title}
                        </Link>
                      </td>
                      <td data-label="Date" style={{ whiteSpace: 'nowrap' }}>{dates[0]?.start ? formatDate(dates[0].start) : '-'}</td>
                      <td data-label="Registrations">
                        {s._count.registrations} registration{s._count.registrations === 1 ? '' : 's'}
                      </td>
                      <td data-label="Status">
                        <span className="dash-badge dash-badge-info">{s.status}</span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
