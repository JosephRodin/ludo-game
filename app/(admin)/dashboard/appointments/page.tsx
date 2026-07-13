import type { Metadata } from 'next'
import prisma from '@/lib/prisma'
import AppointmentList from '@/components/dashboard/AppointmentList'

export const metadata: Metadata = { title: 'Appointments | Admin' }

export default async function AppointmentsPage() {
  const appointments = await prisma.appointmentRequest.findMany({
    orderBy: { createdAt: 'desc' },
  })

  return (
    <div>
      <div className="dash-page-head">
        <h1>Appointment Requests</h1>
        <p>{appointments.length} request{appointments.length !== 1 ? 's' : ''} total</p>
      </div>

      <AppointmentList appointments={appointments} />
    </div>
  )
}
