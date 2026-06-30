import type { Metadata } from 'next'
import prisma from '@/lib/prisma'

export const metadata: Metadata = { title: 'Contacts — Admin' }

export default async function ContactsPage() {
  const submissions = await prisma.contactSubmission.findMany({
    orderBy: { createdAt: 'desc' },
  })

  return (
    <div style={{ padding: '40px 32px' }}>
      <div style={{ marginBottom: '32px' }}>
        <h1
          style={{
            fontFamily: '"Cormorant Garamond", serif',
            fontSize: '32px',
            fontWeight: 400,
            color: '#1E1E1E',
            marginBottom: '4px',
          }}
        >
          Contact Submissions
        </h1>
        <p style={{ fontSize: '13px', color: '#53616B' }}>
          {submissions.length} submission{submissions.length !== 1 ? 's' : ''} total
        </p>
      </div>

      <div style={{ background: '#FDFAF6', border: '1px solid #C8BDA5', overflow: 'hidden' }}>
        {submissions.length === 0 ? (
          <div style={{ padding: '60px 32px', textAlign: 'center', color: '#53616B' }}>
            <p style={{ fontFamily: '"Cormorant Garamond", serif', fontSize: '20px' }}>
              No contact submissions yet.
            </p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '800px' }}>
              <thead>
                <tr style={{ background: '#f8f7f5', borderBottom: '2px solid #C8BDA5' }}>
                  {['Name', 'Email', 'Phone', 'Reason', 'Message', 'Submitted'].map((h) => (
                    <th
                      key={h}
                      style={{
                        padding: '12px 20px',
                        textAlign: 'left',
                        fontSize: '11px',
                        letterSpacing: '0.08em',
                        textTransform: 'uppercase',
                        color: '#53616B',
                        fontWeight: 500,
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {submissions.map((sub, i) => {
                  const date = new Date(sub.createdAt).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })
                  return (
                    <tr
                      key={sub.id}
                      style={{ borderBottom: i < submissions.length - 1 ? '1px solid #e8e4dd' : 'none' }}
                    >
                      <td style={{ padding: '14px 20px', fontWeight: 500, fontSize: '14px', color: '#1E1E1E', whiteSpace: 'nowrap' }}>
                        {sub.name}
                      </td>
                      <td style={{ padding: '14px 20px', fontSize: '13px' }}>
                        <a href={`mailto:${sub.email}`} style={{ color: '#1E5F5F', textDecoration: 'none' }}>
                          {sub.email}
                        </a>
                      </td>
                      <td style={{ padding: '14px 20px', fontSize: '13px', color: '#53616B', whiteSpace: 'nowrap' }}>
                        {sub.phone ?? '—'}
                      </td>
                      <td style={{ padding: '14px 20px', fontSize: '13px', color: '#53616B' }}>
                        {sub.reason ?? '—'}
                      </td>
                      <td style={{ padding: '14px 20px', fontSize: '13px', color: '#53616B', maxWidth: '320px' }}>
                        <div
                          style={{
                            display: '-webkit-box',
                            WebkitLineClamp: 3,
                            WebkitBoxOrient: 'vertical',
                            overflow: 'hidden',
                          }}
                        >
                          {sub.message}
                        </div>
                      </td>
                      <td style={{ padding: '14px 20px', fontSize: '12px', color: '#53616B', whiteSpace: 'nowrap' }}>
                        {date}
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
