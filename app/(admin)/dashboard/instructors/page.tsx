import type { Metadata } from 'next'
import Link from 'next/link'
import prisma from '@/lib/prisma'

export const metadata: Metadata = { title: 'Instructors | Admin' }

export default async function InstructorsPage() {
  const instructors = await prisma.instructor.findMany({
    orderBy: { sortOrder: 'asc' },
    include: { _count: { select: { seminars: true } } },
  })

  return (
    <div>
      <div className="dash-page-head">
        <div className="dash-page-head-row">
          <div>
            <h1>Instructors</h1>
            <p>
              {instructors.length} instructor{instructors.length !== 1 ? 's' : ''} total
            </p>
          </div>
          <Link href="/dashboard/instructors/new" className="dash-btn dash-btn-primary">
            + Add Instructor
          </Link>
        </div>
      </div>

      <div className="dash-card">
        {instructors.length === 0 ? (
          <div className="dash-empty">
            <p className="title">No instructors yet.</p>
          </div>
        ) : (
          <div className="dash-table-wrap">
            <table className="dash-table">
              <thead>
                <tr>
                  {['', 'Order', 'Name', 'Credentials', 'Email', 'Workshops', 'Actions'].map((h) => (
                    <th key={h}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {instructors.map((inst) => (
                  <tr key={inst.id}>
                    <td>
                      <div
                        style={{
                          width: '40px',
                          height: '40px',
                          borderRadius: '50%',
                          overflow: 'hidden',
                          background: inst.photoUrl ? 'transparent' : 'linear-gradient(135deg, #1E5F5F, #7A9E7E)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: '#fff',
                          fontSize: '13px',
                          fontFamily: 'var(--font-display), serif',
                        }}
                      >
                        {inst.photoUrl ? (
                          <img src={inst.photoUrl} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        ) : (
                          inst.name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase()
                        )}
                      </div>
                    </td>
                    <td data-label="Order" style={{ textAlign: 'center' }}>{inst.sortOrder}</td>
                    <td data-label="Name">
                      <div className="primary-cell">{inst.name}</div>
                    </td>
                    <td data-label="Credentials">{inst.credentials ?? '-'}</td>
                    <td data-label="Email">{inst.email ?? '-'}</td>
                    <td data-label="Workshops" style={{ textAlign: 'center' }}>{inst._count.seminars}</td>
                    <td data-label="Actions">
                      <Link href={`/dashboard/instructors/${inst.id}/edit`} className="dash-btn dash-btn-outline dash-btn-sm">
                        Edit
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
