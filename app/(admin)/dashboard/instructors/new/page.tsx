import type { Metadata } from 'next'
import Link from 'next/link'
import InstructorForm from '@/components/dashboard/InstructorForm'

export const metadata: Metadata = { title: 'Add Instructor — Admin' }

export default function NewInstructorPage() {
  return (
    <div>
      {/* Breadcrumb */}
      <nav style={{ fontSize: '12px', color: '#53616B', marginBottom: '20px', letterSpacing: '0.04em' }}>
        <Link href="/dashboard/instructors" style={{ color: '#1E5F5F', textDecoration: 'none' }}>
          Instructors
        </Link>
        <span style={{ margin: '0 8px' }}>›</span>
        Add New Instructor
      </nav>

      <div className="dash-page-head">
        <h1>Add New Instructor</h1>
      </div>

      <InstructorForm />
    </div>
  )
}
