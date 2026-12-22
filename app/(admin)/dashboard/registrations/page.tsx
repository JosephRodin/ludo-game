import type { Metadata } from 'next'
import prisma from '@/lib/prisma'
import RegistrationList from '@/components/dashboard/RegistrationList'

export const metadata: Metadata = { title: 'Registrations | Admin' }

export default async function RegistrationsPage() {
  const registrations = await prisma.registration.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      seminar: {
        select: { id: true, title: true, datesJson: true, instructor: { select: { name: true } } },
      },
      ticketOption: true,
      guests: true,
    },
  })

  return (
    <div>
      <div className="dash-page-head">
        <h1>Registrations</h1>
        <p>{registrations.length} registration{registrations.length !== 1 ? 's' : ''} across all workshops</p>
      </div>

      <RegistrationList registrations={registrations} />
    </div>
  )
}
