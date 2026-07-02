import type { Metadata } from 'next'
import prisma from '@/lib/prisma'
import AppointmentList from '@/components/dashboard/AppointmentList'

export const metadata: Metadata = { title: 'Appointments — Admin' }

export default async function AppointmentsPage() {
  const appointments = await prisma.appointmentRequest.findMany({
    orderBy: { createdAt: 'desc' },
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
          Appointment Requests
        </h1>
        <p style={{ fontSize: '13px', color: '#53616B' }}>
          {appointments.length} request{appointments.length !== 1 ? 's' : ''} total
        </p>
      </div>

      <AppointmentList appointments={appointments} />
    </div>
  )
}
