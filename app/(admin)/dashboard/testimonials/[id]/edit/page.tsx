import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import prisma from '@/lib/prisma'
import TestimonialForm from '@/components/dashboard/TestimonialForm'

export const metadata: Metadata = { title: 'Edit Testimonial — Admin' }

interface Props {
  params: Promise<{ id: string }>
}

export default async function EditTestimonialPage({ params }: Props) {
  const { id } = await params
  const testimonial = await prisma.testimonial.findUnique({ where: { id } })
  if (!testimonial) notFound()

  return (
    <div style={{ padding: '40px 32px' }}>
      <nav style={{ fontSize: '12px', color: '#53616B', marginBottom: '24px', letterSpacing: '0.04em' }}>
        <Link href="/dashboard/testimonials" style={{ color: '#1E5F5F', textDecoration: 'none' }}>
          Testimonials
        </Link>
        <span style={{ margin: '0 8px' }}>›</span>
        {testimonial.name}
      </nav>

      <h1 style={{ fontFamily: '"Cormorant Garamond", serif', fontSize: '32px', fontWeight: 400, color: '#1E1E1E', marginBottom: '32px' }}>
        Edit Testimonial
      </h1>

      <TestimonialForm testimonialId={testimonial.id} initial={testimonial} />
    </div>
  )
}
