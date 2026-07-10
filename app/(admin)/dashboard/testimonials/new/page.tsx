import type { Metadata } from 'next'
import Link from 'next/link'
import TestimonialForm from '@/components/dashboard/TestimonialForm'

export const metadata: Metadata = { title: 'Add Testimonial — Admin' }

export default function NewTestimonialPage() {
  return (
    <div style={{ padding: '40px 32px' }}>
      <nav style={{ fontSize: '12px', color: '#53616B', marginBottom: '24px', letterSpacing: '0.04em' }}>
        <Link href="/dashboard/testimonials" style={{ color: '#1E5F5F', textDecoration: 'none' }}>
          Testimonials
        </Link>
        <span style={{ margin: '0 8px' }}>›</span>
        Add New Testimonial
      </nav>

      <h1 style={{ fontFamily: '"Cormorant Garamond", serif', fontSize: '32px', fontWeight: 400, color: '#1E1E1E', marginBottom: '32px' }}>
        Add New Testimonial
      </h1>

      <TestimonialForm />
    </div>
  )
}
