import type { Metadata } from 'next'
import Link from 'next/link'
import InstructorForm from '@/components/dashboard/InstructorForm'

export const metadata: Metadata = { title: 'Add Instructor — Admin' }

export default function NewInstructorPage() {
  return (
    <div style={{ padding: '40px 32px' }}>
      <nav style={{ fontSize: '12px', color: '#53616B', marginBottom: '24px', letterSpacing: '0.04em' }}>
        <Link href="/dashboard/instructors" style={{ color: '#1E5F5F', textDecoration: 'none' }}>
          Instructors
        </Link>
        <span style={{ margin: '0 8px' }}>›</span>
        Add New Instructor
      </nav>

      <h1 style={{ fontFamily: '"Cormorant Garamond", serif', fontSize: '32px', fontWeight: 400, color: '#1E1E1E', marginBottom: '32px' }}>
        Add New Instructor
      </h1>

      <InstructorForm />
    </div>
  )
}
