import type { Metadata } from 'next'
import prisma from '@/lib/prisma'
import ContactList from '@/components/dashboard/ContactList'

export const metadata: Metadata = { title: 'Contacts — Admin' }

export default async function ContactsPage() {
  const submissions = await prisma.contactSubmission.findMany({
    orderBy: { createdAt: 'desc' },
  })

  return (
    <div>
      <div className="dash-page-head">
        <h1>Contact Submissions</h1>
        <p>{submissions.length} submission{submissions.length !== 1 ? 's' : ''} total</p>
      </div>

      <ContactList submissions={submissions} />
    </div>
  )
}
