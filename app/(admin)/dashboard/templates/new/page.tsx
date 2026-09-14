import type { Metadata } from 'next'
import Link from 'next/link'
import SeminarTemplateForm from '@/components/dashboard/SeminarTemplateForm'

export const metadata: Metadata = { title: 'Add Template | Admin' }

export default function NewSeminarTemplatePage() {
  return (
    <div>
      <nav style={{ fontSize: '12px', color: '#53616B', marginBottom: '20px', letterSpacing: '0.04em' }}>
        <Link href="/dashboard/templates" style={{ color: '#1E5F5F', textDecoration: 'none' }}>
          Class Templates
        </Link>
        <span style={{ margin: '0 8px' }}>›</span>
        Add New Template
      </nav>

      <div className="dash-page-head">
        <h1>Add New Template</h1>
      </div>

      <SeminarTemplateForm />
    </div>
  )
}
