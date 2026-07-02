import type { Metadata } from 'next'
import prisma from '@/lib/prisma'
import ContactList from '@/components/dashboard/ContactList'

export const metadata: Metadata = { title: 'Contacts — Admin' }

export default async function ContactsPage() {
  const submissions = await prisma.contactSubmission.findMany({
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
          Contact Submissions
        </h1>
        <p style={{ fontSize: '13px', color: '#53616B' }}>
          {submissions.length} submission{submissions.length !== 1 ? 's' : ''} total
        </p>
      </div>

      <ContactList submissions={submissions} />
    </div>
  )
}
