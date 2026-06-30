import type { Metadata } from 'next'
import Link from 'next/link'
import prisma from '@/lib/prisma'
import { parseDates } from '@/lib/utils'

export const metadata: Metadata = { title: 'Seminars — Admin' }

async function getSeminars() {
  return prisma.seminar.findMany({
    orderBy: { createdAt: 'desc' },
    include: { _count: { select: { registrations: true } } },
  })
}

const statusColors: Record<string, { bg: string; text: string }> = {
  published: { bg: '#D8EBD9', text: '#2e7d32' },
  draft: { bg: '#fff3cd', text: '#856404' },
  past: { bg: '#e9ecef', text: '#495057' },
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

      <div
        style={{
          background: '#FDFAF6',
          border: '1px solid #C8BDA5',
          overflow: 'hidden',
        }}
      >
        {seminars.length === 0 ? (
          <div style={{ padding: '60px 32px', textAlign: 'center', color: '#53616B' }}>
            <p style={{ fontFamily: '"Cormorant Garamond", serif', fontSize: '20px', marginBottom: '16px' }}>
              No seminars yet.
            </p>
            <Link href="/dashboard/seminars/new" className="btn-teal">
              Add Your First Seminar
            </Link>
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#f8f7f5', borderBottom: '2px solid #C8BDA5' }}>
                {['Title', 'Dates', 'Location', 'Instructor', 'Status', 'Registrations', 'Actions'].map((h) => (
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
                    }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {seminars.map((seminar, i) => {
                const dates = parseDates(seminar.datesJson)
                const dateDisplay = dates[0]?.start ?? '—'
                const colors = statusColors[seminar.status] ?? statusColors.draft
                return (
                  <tr
                    key={seminar.id}
                    style={{
                      borderBottom: i < seminars.length - 1 ? '1px solid #e8e4dd' : 'none',
                    }}
                  >
                    <td style={{ padding: '16px 20px' }}>
                      <div
                        style={{
                          fontFamily: '"Cormorant Garamond", serif',
                          fontSize: '16px',
                          fontWeight: 500,
                          color: '#1E1E1E',
                          marginBottom: '2px',
                        }}
                      >
                        {seminar.title}
                      </div>
                      {seminar.level && (
                        <div style={{ fontSize: '11px', color: '#53616B' }}>{seminar.level}</div>
                      )}
                    </td>
                    <td style={{ padding: '16px 20px', fontSize: '13px', color: '#53616B', whiteSpace: 'nowrap' }}>
                      {dateDisplay}
                    </td>
                    <td style={{ padding: '16px 20px', fontSize: '13px', color: '#53616B', maxWidth: '160px' }}>
                      {seminar.location}
                    </td>
                    <td style={{ padding: '16px 20px', fontSize: '13px', color: '#53616B', whiteSpace: 'nowrap' }}>
                      {seminar.instructor}
                    </td>
                    <td style={{ padding: '16px 20px' }}>
                      <span
                        style={{
                          background: colors.bg,
                          color: colors.text,
                          padding: '3px 10px',
                          fontSize: '11px',
                          letterSpacing: '0.06em',
                          textTransform: 'uppercase',
                          borderRadius: '2px',
                        }}
                      >
                        {seminar.status}
                      </span>
                    </td>
                    <td
                      style={{
                        padding: '16px 20px',
                        fontSize: '13px',
                        color: '#1E5F5F',
                        fontWeight: 500,
                        textAlign: 'center',
                      }}
                    >
                      <Link
                        href={`/dashboard/seminars/${seminar.id}/registrants`}
                        style={{ color: '#1E5F5F', textDecoration: 'none', fontWeight: 600, fontSize: '15px' }}
                      >
                        {seminar._count.registrations}
                      </Link>
                    </td>
                    <td style={{ padding: '16px 20px' }}>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <Link
                          href={`/dashboard/seminars/${seminar.id}/edit`}
                          style={{
                            fontSize: '11px',
                            letterSpacing: '0.06em',
                            textTransform: 'uppercase',
                            color: '#1E5F5F',
                            textDecoration: 'none',
                            border: '1px solid #1E5F5F',
                            padding: '4px 12px',
                          }}
                        >
                          Edit
                        </Link>
                        <Link
                          href={`/dashboard/seminars/${seminar.id}/registrants`}
                          style={{
                            fontSize: '11px',
                            letterSpacing: '0.06em',
                            textTransform: 'uppercase',
                            color: '#53616B',
                            textDecoration: 'none',
                            border: '1px solid #C8BDA5',
                            padding: '4px 12px',
                          }}
                        >
                          Registrants
                        </Link>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
