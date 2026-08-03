import type { Metadata } from 'next'
import Link from 'next/link'
import prisma from '@/lib/prisma'
import { isSeminarUpcoming } from '@/lib/utils'

export const metadata: Metadata = { title: 'Dashboard | Admin' }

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
      label: 'Workshops',
      href: '/dashboard/seminars',
      count: stats.seminarCount,
      unit: stats.seminarCount === 1 ? 'workshop' : 'workshops',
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
    <div>
      <div className="dash-page-head">
        <h1>Dashboard</h1>
        <p>Overview of your site activity</p>
      </div>

      <div className="dash-stat-grid">
        {cards.map((card) => (
          <Link key={card.label} href={card.href} className="dash-stat-card">
            <div className="dash-stat-label">{card.label}</div>
            <div className="dash-stat-value">{card.count}</div>
            <div className="dash-stat-unit">{card.unit}</div>
            {card.sub && (
              <div className={`dash-stat-sub${card.subHighlight ? ' highlight' : ''}`}>{card.sub}</div>
            )}
          </Link>
        ))}
      </div>
    </div>
  )
}
