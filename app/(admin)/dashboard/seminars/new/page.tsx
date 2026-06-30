import type { Metadata } from 'next'
import Link from 'next/link'
import SeminarForm from '@/components/dashboard/SeminarForm'

export const metadata: Metadata = { title: 'Add Seminar — Admin' }

export default function NewSeminarPage() {
  return (
    <div style={{ padding: '40px 32px' }}>
      {/* Breadcrumb */}
      <nav style={{ fontSize: '12px', color: '#53616B', marginBottom: '24px', letterSpacing: '0.04em' }}>
        <Link href="/dashboard/seminars" style={{ color: '#1E5F5F', textDecoration: 'none' }}>
          Seminars
        </Link>
        <span style={{ margin: '0 8px' }}>›</span>
        Add New Seminar
      </nav>

      <h1
        style={{
          fontFamily: '"Cormorant Garamond", serif',
          fontSize: '32px',
          fontWeight: 400,
          color: '#1E1E1E',
          marginBottom: '32px',
        }}
      >
        Add New Seminar
      </h1>

      <SeminarForm />
    </div>
  )
}
