import type { Metadata } from 'next'
import { Fragment } from 'react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import prisma from '@/lib/prisma'
import { parseDates, formatCurrency, formatMoney, formatDate } from '@/lib/utils'
import PaymentStatusSelect from '@/components/dashboard/PaymentStatusSelect'
import ExportRegistrationsButton from '@/components/dashboard/ExportRegistrationsButton'
import GuestRow from '@/components/dashboard/GuestRow'

export const metadata: Metadata = { title: 'Registrants | Admin' }

interface Props {
  params: Promise<{ id: string }>
}

const PAYMENT_STATUS_LABELS: Record<string, string> = {
  unpaid: 'Unpaid',
  paid: 'Paid',
  refunded: 'Refunded',
  failed: 'Failed',
}

function formatShortDate(date: Date | string): string {
  return new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

export default async function RegistrantsPage({ params }: Props) {
  const { id } = await params

  const seminar = await prisma.seminar.findUnique({
    where: { id },
    include: {
      registrations: {
        orderBy: { createdAt: 'desc' },
        include: { ticketOption: true, guests: true },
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
    failed: { bg: '#F6D9D3', color: '#a83a26' },
  }

  // Max additional guests a single registration can have (MAX_QUANTITY - 1 in RegistrationFlow.tsx).
  const MAX_GUEST_COLUMNS = 3

  const exportHeaders = [
    'First Name',
    'Last Name',
    'Email',
    'Cell Phone',
    'Address',
    'City',
    'State',
    'Zip',
    'Workshop',
    'Workshop Date',
    'Instructor',
    'License',
    'Ticket',
    'Qty',
    'Amount',
    'Coupon',
    'Discount',
    'Payment Status',
    'Payment Date',
    'Amount Paid',
    'Payment Method',
    'Registered',
    ...Array.from({ length: MAX_GUEST_COLUMNS }, (_, i) => [
      `Guest ${i + 2} Name`,
      `Guest ${i + 2} Email`,
      `Guest ${i + 2} Phone`,
      `Guest ${i + 2} License`,
    ]).flat(),
  ]

  const exportRows = registrations.map((reg) => [
    reg.firstName,
    reg.lastName,
    reg.email,
    reg.phone ?? '',
    reg.address ?? '',
    reg.city ?? '',
    reg.state ?? '',
    reg.zip ?? '',
    seminar.title,
    dateDisplay,
    seminar.instructor?.name ?? '',
    [reg.licenseType, reg.stateLicense].filter(Boolean).join(' '),
    reg.ticketOption.name,
    reg.quantity,
    formatMoney(reg.totalAmount),
    reg.couponCode ?? '',
    reg.couponCode ? formatMoney(reg.discountAmount) : '',
    PAYMENT_STATUS_LABELS[reg.paymentStatus] ?? reg.paymentStatus,
    reg.paymentDate ? formatShortDate(reg.paymentDate) : '',
    reg.paymentAmount != null ? formatCurrency(reg.paymentAmount) : '',
    reg.paymentMethod ?? '',
    formatShortDate(reg.createdAt),
    ...Array.from({ length: MAX_GUEST_COLUMNS }, (_, i) => {
      const guest = reg.guests[i]
      return [
        guest ? `${guest.firstName} ${guest.lastName}` : '',
        guest?.email ?? '',
        guest?.phone ?? '',
        guest ? [guest.licenseType, guest.stateLicense].filter(Boolean).join(' ') : '',
      ]
    }).flat(),
  ])

  return (
    <div>
      {/* Breadcrumb */}
      <nav style={{ fontSize: '12px', color: '#53616B', marginBottom: '20px', letterSpacing: '0.04em' }}>
        <Link href="/dashboard/seminars" style={{ color: '#1E5F5F', textDecoration: 'none' }}>
          Workshops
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

          {/* Stats + export */}
          <div style={{ display: 'flex', gap: '16px', alignItems: 'center', flexWrap: 'wrap' }}>
            <div className="dash-stat-card" style={{ padding: '18px 24px', textAlign: 'center', minWidth: '160px' }}>
              <div className="dash-stat-value" style={{ fontSize: '28px' }}>{registrations.length}</div>
              <div className="dash-stat-label" style={{ marginBottom: 0 }}>Registrations</div>
            </div>
            <div className="dash-stat-card" style={{ padding: '18px 24px', textAlign: 'center', minWidth: '160px' }}>
              <div className="dash-stat-value" style={{ fontSize: '28px' }}>{formatCurrency(totalRevenue)}</div>
              <div className="dash-stat-label" style={{ marginBottom: 0 }}>Paid Revenue</div>
            </div>
            <ExportRegistrationsButton
              headers={exportHeaders}
              rows={exportRows}
              filenamePrefix={`registrants-${seminar.slug}`}
            />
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
            <table className="dash-table" style={{ minWidth: '1550px' }}>
              <thead>
                <tr>
                  {[
                    'Name',
                    'Email',
                    'Phone',
                    'Address',
                    'License',
                    'Ticket',
                    'Qty',
                    'Amount',
                    'Coupon',
                    'Payment Status',
                    'Payment Date',
                    'Amount Paid',
                    'Method',
                    'Registered',
                    'Actions',
                  ].map((h) => (
                    <th key={h}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {registrations.map((reg) => {
                  const registeredDate = formatShortDate(reg.createdAt)

                  return (
                    <Fragment key={reg.id}>
                      <tr>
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
                        {/* Address */}
                        <td data-label="Address" style={{ whiteSpace: 'nowrap' }}>
                          {reg.address ? (
                            <div>
                              <div>{reg.address}</div>
                              <div style={{ color: '#8a9299', fontSize: '11px' }}>
                                {reg.city}, {reg.state} {reg.zip}
                              </div>
                            </div>
                          ) : (
                            '-'
                          )}
                        </td>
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
                          {formatMoney(reg.totalAmount)}
                        </td>
                        <td data-label="Coupon" style={{ whiteSpace: 'nowrap' }}>
                          {reg.couponCode ? (
                            <>
                              <strong>{reg.couponCode}</strong>
                              <span style={{ color: '#53616B' }}> (−{formatMoney(reg.discountAmount)})</span>
                            </>
                          ) : (
                            <span style={{ color: '#B7BFC4' }}>—</span>
                          )}
                        </td>
                        {/* Payment Status — interactive client component */}
                        <td data-label="Payment Status">
                          <PaymentStatusSelect
                            registrationId={reg.id}
                            current={reg.paymentStatus}
                            colors={statusColors[reg.paymentStatus] ?? statusColors.unpaid}
                          />
                        </td>
                        {/* Payment Date */}
                        <td data-label="Payment Date" style={{ whiteSpace: 'nowrap' }}>
                          {reg.paymentDate ? formatShortDate(reg.paymentDate) : <span style={{ color: '#B7BFC4' }}>—</span>}
                        </td>
                        {/* Amount Paid */}
                        <td data-label="Amount Paid" style={{ whiteSpace: 'nowrap' }}>
                          {reg.paymentAmount != null ? formatCurrency(reg.paymentAmount) : <span style={{ color: '#B7BFC4' }}>—</span>}
                        </td>
                        {/* Method */}
                        <td data-label="Method" style={{ whiteSpace: 'nowrap' }}>
                          {reg.paymentMethod ?? <span style={{ color: '#B7BFC4' }}>—</span>}
                        </td>
                        {/* Date */}
                        <td data-label="Registered" style={{ whiteSpace: 'nowrap' }}>{registeredDate}</td>
                        {/* Actions — nothing for the primary registrant row yet */}
                        <td data-label="Actions"></td>
                      </tr>
                      {reg.guests.map((guest, i) => (
                        <GuestRow key={guest.id} guest={guest} label={`Guest ${i + 2}`} variant="registrants" />
                      ))}
                    </Fragment>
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
