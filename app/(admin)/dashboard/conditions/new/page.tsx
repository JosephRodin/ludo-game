import type { Metadata } from 'next'
import Link from 'next/link'
import ConditionPageForm from '@/components/dashboard/ConditionPageForm'

export const metadata: Metadata = { title: 'Add Condition Page | Admin' }

export default function NewConditionPage() {
  return (
    <div>
      <nav style={{ fontSize: '12px', color: '#53616B', marginBottom: '20px', letterSpacing: '0.04em' }}>
        <Link href="/dashboard/conditions" style={{ color: '#1E5F5F', textDecoration: 'none' }}>
          Condition Pages
        </Link>
        <span style={{ margin: '0 8px' }}>›</span>
        Add New
      </nav>

      <div className="dash-page-head">
        <h1>Add Condition Page</h1>
      </div>

      <ConditionPageForm />
    </div>
  )
}
