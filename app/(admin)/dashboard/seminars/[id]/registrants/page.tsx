import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import prisma from '@/lib/prisma'
import { parseDates, formatCurrency } from '@/lib/utils'
import PaymentStatusSelect from '@/components/dashboard/PaymentStatusSelect'

export const metadata: Metadata = { title: 'Registrants — Admin' }

interface Props {
  params: Promise<{ id: string }>
}

export default async function RegistrantsPage({ params }: Props) {
  const { id } = await params

  const seminar = await prisma.seminar.findUnique({
    where: { id },
    include: {
      registrations: {
        orderBy: { createdAt: 'desc' },
        include: { ticketOption: true },
      },
      instructor: true,
    },
  })

  if (!seminar) notFound()

  const dates = parseDates(seminar.datesJson)
  const dateDisplay = dates[0]?.start ?? ''
  const registrations = seminar.registrations

  const totalRevenue = registrations
    .filter((r) => r.paymentStatus === 'paid')
    .reduce((sum, r) => sum + r.totalAmount, 0)

  const statusColors: Record<string, { bg: string; color: string }> = {
    paid: { bg: '#D8EBD9', color: '#2e7d32' },
    unpaid: { bg: '#fff3cd', color: '#856404' },
    refunded: { bg: '#e9ecef', color: '#495057' },
  }

  return (
    <div style={{ padding: '40px 32px' }}>
      {/* Breadcrumb */}
      <nav style={{ fontSize: '12px', color: '#53616B', marginBottom: '24px', letterSpacing: '0.04em' }}>
        <Link href="/dashboard/seminars" style={{ color: '#1E5F5F', textDecoration: 'none' }}>
          Seminars
        </Link>
        <span style={{ margin: '0 8px' }}>›</span>
        <Link href={`/dashboard/seminars/${id}/edit`} style={{ color: '#1E5F5F', textDecoration: 'none' }}>
          {seminar.title}
        </Link>
        <span style={{ margin: '0 8px' }}>›</span>
        Registrants
      </nav>

      {/* Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          marginBottom: '32px',
          flexWrap: 'wrap',
          gap: '16px',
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
            {seminar.title}
          </h1>
          <p style={{ fontSize: '13px', color: '#53616B' }}>
            {dateDisplay && `${dateDisplay} · `}{seminar.location} · {seminar.instructor?.name ?? 'Unassigned'}
          </p>
        </div>

        {/* Stats */}
        <div style={{ display: 'flex', gap: '20px' }}>
          <div
            style={{
              background: '#FDFAF6',
              border: '1px solid #C8BDA5',
              padding: '16px 24px',
              textAlign: 'center',
            }}
          >
            <div
              style={{
                fontFamily: '"Cormorant Garamond", serif',
                fontSize: '28px',
                color: '#1E5F5F',
                lineHeight: 1,
                marginBottom: '4px',
              }}
            >
              {registrations.length}
            </div>
            <div style={{ fontSize: '11px', letterSpacing: '0.06em', textTransform: 'uppercase', color: '#53616B' }}>
              Registrations
            </div>
          </div>
          <div
            style={{
              background: '#FDFAF6',
              border: '1px solid #C8BDA5',
              padding: '16px 24px',
              textAlign: 'center',
            }}
          >
            <div
              style={{
                fontFamily: '"Cormorant Garamond", serif',
                fontSize: '28px',
                color: '#1E5F5F',
                lineHeight: 1,
                marginBottom: '4px',
              }}
            >
              {formatCurrency(totalRevenue)}
            </div>
            <div style={{ fontSize: '11px', letterSpacing: '0.06em', textTransform: 'uppercase', color: '#53616B' }}>
              Paid Revenue
            </div>
          </div>
        </div>
      </div>

      {/* Table */}
      <div
        style={{
          background: '#FDFAF6',
          border: '1px solid #C8BDA5',
          overflow: 'hidden',
        }}
      >
        {registrations.length === 0 ? (
          <div style={{ padding: '60px 32px', textAlign: 'center', color: '#53616B' }}>
            <p style={{ fontFamily: '"Cormorant Garamond", serif', fontSize: '20px', marginBottom: '8px' }}>
              No registrations yet.
            </p>
            <p style={{ fontSize: '13px' }}>
              Registrations will appear here once participants sign up.
            </p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '900px' }}>
              <thead>
                <tr style={{ background: '#f8f7f5', borderBottom: '2px solid #C8BDA5' }}>
                  {[
                    'Name',
                    'Email',
                    'Phone',
                    'License',
                    'Ticket',
                    'Qty',
                    'Amount',
                    'Payment Status',
                    'Registered',
                  ].map((h) => (
                    <th
                      key={h}
                      style={{
                        padding: '12px 16px',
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
                {registrations.map((reg, i) => {
                  const registeredDate = new Date(reg.createdAt).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })
                  const colors = statusColors[reg.paymentStatus] ?? statusColors.unpaid

                  return (
                    <tr
                      key={reg.id}
                      style={{
                        borderBottom: i < registrations.length - 1 ? '1px solid #e8e4dd' : 'none',
                      }}
                    >
                      {/* Name */}
                      <td style={{ padding: '14px 16px' }}>
                        <div style={{ fontWeight: 500, fontSize: '14px', color: '#1E1E1E' }}>
                          {reg.firstName} {reg.lastName}
                        </div>
                      </td>
                      {/* Email */}
                      <td style={{ padding: '14px 16px', fontSize: '13px', color: '#53616B' }}>
                        <a
                          href={`mailto:${reg.email}`}
                          style={{ color: '#1E5F5F', textDecoration: 'none' }}
                        >
                          {reg.email}
                        </a>
                      </td>
                      {/* Phone */}
                      <td style={{ padding: '14px 16px', fontSize: '13px', color: '#53616B', whiteSpace: 'nowrap' }}>
                        {reg.phone ?? '—'}
                      </td>
                      {/* License */}
                      <td style={{ padding: '14px 16px', fontSize: '12px', color: '#53616B' }}>
                        {reg.licenseType ? (
                          <div>
                            <div>{reg.licenseType}</div>
                            {reg.stateLicense && (
                              <div style={{ color: '#aaa', fontSize: '11px' }}>{reg.stateLicense}</div>
                            )}
                          </div>
                        ) : (
                          '—'
                        )}
                      </td>
                      {/* Ticket */}
                      <td style={{ padding: '14px 16px', fontSize: '13px', color: '#1E1E1E', maxWidth: '180px' }}>
                        {reg.ticketOption.name}
                      </td>
                      {/* Qty */}
                      <td style={{ padding: '14px 16px', fontSize: '13px', color: '#53616B', textAlign: 'center' }}>
                        {reg.quantity}
                      </td>
                      {/* Amount */}
                      <td style={{ padding: '14px 16px', fontSize: '13px', fontWeight: 600, color: '#1E1E1E', whiteSpace: 'nowrap' }}>
                        {formatCurrency(reg.totalAmount)}
                      </td>
                      {/* Payment Status — interactive client component */}
                      <td style={{ padding: '14px 16px' }}>
                        <PaymentStatusSelect
                          registrationId={reg.id}
                          current={reg.paymentStatus}
                          colors={colors}
                        />
                      </td>
                      {/* Date */}
                      <td style={{ padding: '14px 16px', fontSize: '12px', color: '#53616B', whiteSpace: 'nowrap' }}>
                        {registeredDate}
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
