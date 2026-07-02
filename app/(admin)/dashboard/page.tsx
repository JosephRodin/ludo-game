import type { Metadata } from 'next'
import Link from 'next/link'
import prisma from '@/lib/prisma'
import { isSeminarUpcoming } from '@/lib/utils'

export const metadata: Metadata = { title: 'Dashboard — Admin' }

async function getStats() {
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)

  const [
    seminars,
    registrationCount,
    revenueResult,
    contactCount,
    contactNew,
    appointmentCount,
    appointmentNew,
  ] = await Promise.all([
    prisma.seminar.findMany({ select: { datesJson: true } }),
    prisma.registration.count(),
    prisma.registration.aggregate({ _sum: { totalAmount: true } }),
    prisma.contactSubmission.count(),
    prisma.contactSubmission.count({ where: { createdAt: { gte: sevenDaysAgo } } }),
    prisma.appointmentRequest.count(),
    prisma.appointmentRequest.count({ where: { createdAt: { gte: sevenDaysAgo } } }),
  ])

  const upcomingSeminarCount = seminars.filter((s) => isSeminarUpcoming(s.datesJson)).length
  const pastSeminarCount = seminars.length - upcomingSeminarCount

  return {
    seminarCount: seminars.length,
    upcomingSeminarCount,
    pastSeminarCount,
    registrationCount,
    revenue: revenueResult._sum.totalAmount ?? 0,
    contactCount,
    contactNew,
    appointmentCount,
    appointmentNew,
  }
}

function formatCurrency(amount: number) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount)
}

export default async function DashboardPage() {
  const stats = await getStats()

  const cards: {
    label: string
    href: string
    count: number
    unit: string
    sub: string | null
    subHighlight: boolean
  }[] = [
    {
      label: 'Seminars',
      href: '/dashboard/seminars',
      count: stats.seminarCount,
      unit: stats.seminarCount === 1 ? 'seminar' : 'seminars',
      sub: `${stats.upcomingSeminarCount} upcoming · ${stats.pastSeminarCount} past`,
      subHighlight: false,
    },
    {
      label: 'Registrations',
      href: '/dashboard/seminars',
      count: stats.registrationCount,
      unit: stats.registrationCount === 1 ? 'registration' : 'registrations',
      sub: stats.registrationCount > 0 ? `${formatCurrency(stats.revenue)} collected` : null,
      subHighlight: false,
    },
    {
      label: 'Contact Submissions',
      href: '/dashboard/contacts',
      count: stats.contactCount,
      unit: stats.contactCount === 1 ? 'submission' : 'submissions',
      sub:
        stats.contactNew > 0
          ? `${stats.contactNew} new in last 7 days`
          : 'None new in last 7 days',
      subHighlight: stats.contactNew > 0,
    },
    {
      label: 'Appointment Requests',
      href: '/dashboard/appointments',
      count: stats.appointmentCount,
      unit: stats.appointmentCount === 1 ? 'request' : 'requests',
      sub:
        stats.appointmentNew > 0
          ? `${stats.appointmentNew} new in last 7 days`
          : 'None new in last 7 days',
      subHighlight: stats.appointmentNew > 0,
    },
  ]

  return (
    <div style={{ padding: '40px 32px' }}>
      <style>{`
        .stat-card { transition: border-color 0.15s, box-shadow 0.15s; }
        .stat-card:hover { border-color: #1E5F5F !important; box-shadow: 0 2px 12px rgba(30,95,95,0.08); }
      `}</style>

      <div style={{ marginBottom: '40px' }}>
        <h1
          style={{
            fontFamily: '"Cormorant Garamond", serif',
            fontSize: '32px',
            fontWeight: 400,
            color: '#1E1E1E',
            marginBottom: '4px',
          }}
        >
          Dashboard
        </h1>
        <p style={{ fontSize: '13px', color: '#53616B' }}>Overview of your site activity</p>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
          gap: '20px',
        }}
      >
        {cards.map((card) => (
          <Link key={card.label} href={card.href} style={{ textDecoration: 'none', display: 'block' }}>
            <div
              className="stat-card"
              style={{
                background: '#FDFAF6',
                border: '1px solid #C8BDA5',
                padding: '28px 28px 24px',
              }}
            >
              <div
                style={{
                  fontSize: '11px',
                  letterSpacing: '0.1em',
                  textTransform: 'uppercase',
                  color: '#53616B',
                  marginBottom: '16px',
                  fontWeight: 500,
                }}
              >
                {card.label}
              </div>
              <div
                style={{
                  fontFamily: 'Inter, system-ui, sans-serif',
                  fontVariantNumeric: 'tabular-nums',
                  fontSize: '52px',
                  fontWeight: 400,
                  color: '#1E5F5F',
                  lineHeight: 1,
                  marginBottom: '8px',
                }}
              >
                {card.count}
              </div>
              <div style={{ fontSize: '13px', color: '#53616B' }}>
                {card.unit}
              </div>
              {card.sub && (
                <div
                  style={{
                    fontSize: '12px',
                    color: card.subHighlight ? '#1E5F5F' : '#8a9299',
                    fontWeight: card.subHighlight ? 500 : 400,
                    marginTop: '12px',
                    paddingTop: '12px',
                    borderTop: '1px solid #e8e4dd',
                  }}
                >
                  {card.sub}
                </div>
              )}
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
