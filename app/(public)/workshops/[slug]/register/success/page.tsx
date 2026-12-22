import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import prisma from '@/lib/prisma'
import { markPaidFromSession } from '@/lib/stripe'
import { parseDates, formatDate, formatMoney, confirmationFromRegistrationId } from '@/lib/utils'

export const metadata: Metadata = {
  title: 'Registration Complete',
  robots: { index: false, follow: false },
}

// Always read the live payment state.
export const dynamic = 'force-dynamic'

interface Props {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ session_id?: string }>
}

export default async function RegistrationSuccessPage({ params, searchParams }: Props) {
  const { slug } = await params
  const { session_id: sessionId } = await searchParams
  if (!sessionId) redirect(`/workshops/${slug}/register`)

  // Confirms payment with Stripe and records it. Idempotent, so it is safe
  // that the webhook may have done the same thing already.
  let result: Awaited<ReturnType<typeof markPaidFromSession>> = null
  try {
    result = await markPaidFromSession(sessionId)
  } catch {
    notFound()
  }
  if (!result) notFound()

  const registration = await prisma.registration.findUnique({
    where: { id: result.registrationId },
    include: { seminar: true, ticketOption: true },
  })
  if (!registration || registration.seminar.slug !== slug) notFound()

  const dates = parseDates(registration.seminar.datesJson)
  const dateDisplay = dates[0]
    ? `${formatDate(dates[0].start)}${dates.length > 1 ? ` & ${formatDate(dates[dates.length - 1].end)}` : ''}`
    : ''
  const paid = registration.paymentStatus === 'paid'

  const rows: [string, string][] = [
    ['Workshop', registration.seminar.title],
    ['Dates', dateDisplay],
    ['Location', registration.seminar.location],
    ['Ticket', registration.ticketOption.name],
    ['Quantity', String(registration.quantity)],
    ...(registration.couponCode
      ? ([
          ['Coupon', registration.couponCode],
          ['Discount', `−${formatMoney(registration.discountAmount)}`],
        ] as [string, string][])
      : []),
    ['Amount', formatMoney(registration.paymentAmount ?? registration.totalAmount)],
    ['Confirmation #', confirmationFromRegistrationId(registration.id)],
  ]

  return (
    <div className="reg-shell">
      <div className="reg-header">
        <div className="reg-header-inner">
          <h1 style={{ marginBottom: '8px' }}>{paid ? 'Registration Complete' : 'Payment Pending'}</h1>
          <p>
            {registration.seminar.title} · {dateDisplay} · {registration.seminar.location}
          </p>
        </div>
      </div>
      <div className="therapy-form-card reg-confirm-box">
        <div style={{ fontSize: '48px', marginBottom: '20px' }}>{paid ? '✅' : '⏳'}</div>
        <h2 style={{ marginBottom: '12px' }}>{paid ? "You're Registered!" : 'Waiting for your payment'}</h2>
        <p style={{ marginBottom: '28px' }}>
          {paid
            ? `Thank you for registering for ${registration.seminar.title}. A confirmation has been recorded with all course details.`
            : "We haven't received confirmation from your bank yet. This page will show your registration once the payment clears. You can refresh it in a minute."}
        </p>
        <div style={{ borderTop: '1px solid rgba(30,95,95,.14)', paddingTop: '18px', textAlign: 'left' }}>
          {rows.map(([label, value]) => (
            <div key={label} className="reg-confirm-row">
              <span style={{ color: '#53616B' }}>{label}</span>
              <span style={{ color: '#3D4852', fontWeight: 700 }}>{value}</span>
            </div>
          ))}
        </div>
        <Link href="/workshops" className="btn" style={{ marginTop: '26px', width: '100%' }}>
          Browse More Courses
        </Link>
      </div>
    </div>
  )
}
