import type { Metadata } from 'next'
import prisma from '@/lib/prisma'
import RegistrationList from '@/components/dashboard/RegistrationList'

export const metadata: Metadata = { title: 'Registrations — Admin' }

export default async function RegistrationsPage() {
  const registrations = await prisma.registration.findMany({
    orderBy: { createdAt: 'desc' },
    include: { seminar: { select: { id: true, title: true } }, ticketOption: true },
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
          Registrations
        </h1>
        <p style={{ fontSize: '13px', color: '#53616B' }}>
          {registrations.length} registration{registrations.length !== 1 ? 's' : ''} across all seminars
        </p>
      </div>

      <RegistrationList registrations={registrations} />
    </div>
  )
}
