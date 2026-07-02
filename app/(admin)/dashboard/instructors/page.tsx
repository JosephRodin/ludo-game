import type { Metadata } from 'next'
import Link from 'next/link'
import prisma from '@/lib/prisma'

export const metadata: Metadata = { title: 'Instructors — Admin' }

export default async function InstructorsPage() {
  const instructors = await prisma.instructor.findMany({
    orderBy: { sortOrder: 'asc' },
    include: { _count: { select: { seminars: true } } },
  })

  return (
    <div style={{ padding: '40px 32px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px', flexWrap: 'wrap', gap: '16px' }}>
        <h1 style={{ fontFamily: '"Cormorant Garamond", serif', fontSize: '32px', fontWeight: 400, color: '#1E1E1E' }}>
          Instructors
        </h1>
        <Link href="/dashboard/instructors/new" className="btn-teal">
          + Add Instructor
        </Link>
      </div>

      <div style={{ background: '#FDFAF6', border: '1px solid #C8BDA5', overflow: 'hidden' }}>
        {instructors.length === 0 ? (
          <div style={{ padding: '60px 32px', textAlign: 'center', color: '#53616B' }}>
            <p style={{ fontFamily: '"Cormorant Garamond", serif', fontSize: '20px' }}>No instructors yet.</p>
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#f8f7f5', borderBottom: '2px solid #C8BDA5' }}>
                {['', 'Name', 'Credentials', 'Email', 'Seminars', 'Actions'].map((h) => (
                  <th
                    key={h}
                    style={{ padding: '12px 20px', textAlign: 'left', fontSize: '11px', letterSpacing: '0.08em', textTransform: 'uppercase', color: '#53616B', fontWeight: 500 }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {instructors.map((inst, i) => (
                <tr key={inst.id} style={{ borderBottom: i < instructors.length - 1 ? '1px solid #e8e4dd' : 'none' }}>
                  <td style={{ padding: '12px 20px' }}>
                    <div
                      style={{
                        width: '40px',
                        height: '40px',
                        borderRadius: '50%',
                        overflow: 'hidden',
                        background: inst.photoUrl ? 'transparent' : 'linear-gradient(135deg, #1E5F5F 0%, #143a3a 100%)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#fff',
                        fontSize: '13px',
                        fontFamily: '"Cormorant Garamond", serif',
                      }}
                    >
                      {inst.photoUrl ? (
                        <img src={inst.photoUrl} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      ) : (
                        inst.name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase()
                      )}
                    </div>
                  </td>
                  <td style={{ padding: '16px 20px', fontFamily: '"Cormorant Garamond", serif', fontSize: '16px', fontWeight: 500, color: '#1E1E1E' }}>
                    {inst.name}
                  </td>
                  <td style={{ padding: '16px 20px', fontSize: '13px', color: '#53616B' }}>{inst.credentials ?? '—'}</td>
                  <td style={{ padding: '16px 20px', fontSize: '13px', color: '#53616B' }}>{inst.email ?? '—'}</td>
                  <td style={{ padding: '16px 20px', fontSize: '13px', color: '#1E5F5F', fontWeight: 500, textAlign: 'center' }}>
                    {inst._count.seminars}
                  </td>
                  <td style={{ padding: '16px 20px' }}>
                    <Link
                      href={`/dashboard/instructors/${inst.id}/edit`}
                      style={{ fontSize: '11px', letterSpacing: '0.06em', textTransform: 'uppercase', color: '#1E5F5F', textDecoration: 'none', border: '1px solid #1E5F5F', padding: '4px 12px' }}
                    >
                      Edit
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
