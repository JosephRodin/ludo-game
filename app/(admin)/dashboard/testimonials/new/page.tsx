import type { Metadata } from 'next'
import Link from 'next/link'
import TestimonialForm from '@/components/dashboard/TestimonialForm'

export const metadata: Metadata = { title: 'Add Testimonial | Admin' }

export default function NewTestimonialPage() {
  return (
    <div>
      {/* Breadcrumb */}
      <nav style={{ fontSize: '12px', color: '#53616B', marginBottom: '20px', letterSpacing: '0.04em' }}>
        <Link href="/dashboard/testimonials" style={{ color: '#1E5F5F', textDecoration: 'none' }}>
          Testimonials
        </Link>
        <span style={{ margin: '0 8px' }}>›</span>
        Add New Testimonial
      </nav>

      <div className="dash-page-head">
        <h1>Add New Testimonial</h1>
      </div>

      <TestimonialForm />
    </div>
  )
}
