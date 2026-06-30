import type { Metadata } from 'next'
import prisma from '@/lib/prisma'

export const metadata: Metadata = { title: 'Appointments — Admin' }

export default async function AppointmentsPage() {
  const appointments = await prisma.appointmentRequest.findMany({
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
          Appointment Requests
        </h1>
        <p style={{ fontSize: '13px', color: '#53616B' }}>
          {appointments.length} request{appointments.length !== 1 ? 's' : ''} total
        </p>
      </div>

      <div style={{ background: '#FDFAF6', border: '1px solid #C8BDA5', overflow: 'hidden' }}>
        {appointments.length === 0 ? (
          <div style={{ padding: '60px 32px', textAlign: 'center', color: '#53616B' }}>
            <p style={{ fontFamily: '"Cormorant Garamond", serif', fontSize: '20px' }}>
              No appointment requests yet.
            </p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '900px' }}>
              <thead>
                <tr style={{ background: '#f8f7f5', borderBottom: '2px solid #C8BDA5' }}>
                  {['Name', 'Email', 'Phone', 'Service Requested', 'Preferred Time', 'Notes', 'Submitted'].map((h) => (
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
                {appointments.map((appt, i) => {
                  const date = new Date(appt.createdAt).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })
                  return (
                    <tr
                      key={appt.id}
                      style={{ borderBottom: i < appointments.length - 1 ? '1px solid #e8e4dd' : 'none' }}
                    >
                      <td style={{ padding: '14px 20px', fontWeight: 500, fontSize: '14px', color: '#1E1E1E', whiteSpace: 'nowrap' }}>
                        {appt.name}
                      </td>
                      <td style={{ padding: '14px 20px', fontSize: '13px' }}>
                        <a href={`mailto:${appt.email}`} style={{ color: '#1E5F5F', textDecoration: 'none' }}>
                          {appt.email}
                        </a>
                      </td>
                      <td style={{ padding: '14px 20px', fontSize: '13px', color: '#53616B', whiteSpace: 'nowrap' }}>
                        {appt.phone}
                      </td>
                      <td style={{ padding: '14px 20px', fontSize: '13px', color: '#1E1E1E' }}>
                        {appt.serviceRequested}
                      </td>
                      <td style={{ padding: '14px 20px', fontSize: '13px', color: '#53616B' }}>
                        {appt.preferredTime ?? '—'}
                      </td>
                      <td style={{ padding: '14px 20px', fontSize: '13px', color: '#53616B', maxWidth: '240px' }}>
                        {appt.notes ? (
                          <div
                            style={{
                              display: '-webkit-box',
                              WebkitLineClamp: 2,
                              WebkitBoxOrient: 'vertical',
                              overflow: 'hidden',
                            }}
                          >
                            {appt.notes}
                          </div>
                        ) : (
                          '—'
                        )}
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
