import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import prisma from '@/lib/prisma'
import { parseDates, formatCurrency, formatDate } from '@/lib/utils'
import PaymentStatusSelect from '@/components/dashboard/PaymentStatusSelect'

export const metadata: Metadata = { title: 'Registrants | Admin' }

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
  const dateDisplay = dates[0]?.start ? formatDate(dates[0].start) : ''
  const registrations = seminar.registrations

  const totalRevenue = registrations
    .filter((r) => r.paymentStatus === 'paid')
    .reduce((sum, r) => sum + r.totalAmount, 0)

  // Palette aligned with .dash-badge-success/warning/neutral, passed through to
  // PaymentStatusSelect (which renders its own inline-styled <select>, so we keep
  // supplying colors via its existing `colors` prop rather than a dash-badge class).
  const statusColors: Record<string, { bg: string; color: string }> = {
    paid: { bg: '#D8EBD9', color: '#1E5F5F' },
    unpaid: { bg: '#FBEBC8', color: '#8a6d1d' },
    refunded: { bg: '#ECE7DC', color: '#53616B' },
  }

  return (
    <div>
      {/* Breadcrumb */}
      <nav style={{ fontSize: '12px', color: '#53616B', marginBottom: '20px', letterSpacing: '0.04em' }}>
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
      <div className="dash-page-head">
        <div className="dash-page-head-row">
          <div>
            <h1>{seminar.title}</h1>
            <p>
              {dateDisplay && `${dateDisplay} · `}{seminar.location} · {seminar.instructor?.name ?? 'Unassigned'}
            </p>
          </div>

          {/* Stats */}
          <div style={{ display: 'flex', gap: '16px' }}>
            <div className="dash-stat-card" style={{ padding: '18px 24px', textAlign: 'center' }}>
              <div className="dash-stat-value" style={{ fontSize: '28px' }}>{registrations.length}</div>
              <div className="dash-stat-label" style={{ marginBottom: 0 }}>Registrations</div>
            </div>
            <div className="dash-stat-card" style={{ padding: '18px 24px', textAlign: 'center' }}>
              <div className="dash-stat-value" style={{ fontSize: '28px' }}>{formatCurrency(totalRevenue)}</div>
              <div className="dash-stat-label" style={{ marginBottom: 0 }}>Paid Revenue</div>
            </div>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="dash-card">
        {registrations.length === 0 ? (
          <div className="dash-empty">
            <p className="title">No registrations yet.</p>
            <p>Registrations will appear here once participants sign up.</p>
          </div>
        ) : (
          <div className="dash-table-wrap">
            <table className="dash-table" style={{ minWidth: '900px' }}>
              <thead>
                <tr>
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
                    <th key={h}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {registrations.map((reg) => {
                  const registeredDate = new Date(reg.createdAt).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })
                  const colors = statusColors[reg.paymentStatus] ?? statusColors.unpaid

                  return (
                    <tr key={reg.id}>
                      {/* Name */}
                      <td data-label="Name">
                        <div className="primary-cell" style={{ fontSize: '14px' }}>
                          {reg.firstName} {reg.lastName}
                        </div>
                      </td>
                      {/* Email */}
                      <td data-label="Email">
                        <a href={`mailto:${reg.email}`} className="cell-link">
                          {reg.email}
                        </a>
                      </td>
                      {/* Phone */}
                      <td data-label="Phone" style={{ whiteSpace: 'nowrap' }}>{reg.phone ?? '-'}</td>
                      {/* License */}
                      <td data-label="License">
                        {reg.licenseType ? (
                          <div>
                            <div>{reg.licenseType}</div>
                            {reg.stateLicense && (
                              <div style={{ color: '#8a9299', fontSize: '11px' }}>{reg.stateLicense}</div>
                            )}
                          </div>
                        ) : (
                          '-'
                        )}
                      </td>
                      {/* Ticket */}
                      <td data-label="Ticket" style={{ maxWidth: '180px' }}>{reg.ticketOption.name}</td>
                      {/* Qty */}
                      <td data-label="Qty" style={{ textAlign: 'center' }}>{reg.quantity}</td>
                      {/* Amount */}
                      <td data-label="Amount" style={{ fontWeight: 600, color: '#1E1E1E', whiteSpace: 'nowrap' }}>
                        {formatCurrency(reg.totalAmount)}
                      </td>
                      {/* Payment Status — interactive client component */}
                      <td data-label="Payment Status">
                        <PaymentStatusSelect
                          registrationId={reg.id}
                          current={reg.paymentStatus}
                          colors={colors}
                        />
                      </td>
                      {/* Date */}
                      <td data-label="Registered" style={{ whiteSpace: 'nowrap' }}>{registeredDate}</td>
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
