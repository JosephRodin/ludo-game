import type { Metadata } from 'next'
import Link from 'next/link'
import prisma from '@/lib/prisma'
import TestimonialActiveToggle from '@/components/dashboard/TestimonialActiveToggle'

export const metadata: Metadata = { title: 'Testimonials — Admin' }

export default async function TestimonialsPage() {
  const testimonials = await prisma.testimonial.findMany({ orderBy: { sortOrder: 'asc' } })

  return (
    <div>
      <div className="dash-page-head">
        <div className="dash-page-head-row">
          <div>
            <h1>Testimonials</h1>
            <p>
              {testimonials.length} testimonial{testimonials.length !== 1 ? 's' : ''} total
            </p>
          </div>
          <Link href="/dashboard/testimonials/new" className="dash-btn dash-btn-primary">
            + Add Testimonial
          </Link>
        </div>
      </div>

      <div className="dash-card">
        {testimonials.length === 0 ? (
          <div className="dash-empty">
            <p className="title">No testimonials yet.</p>
          </div>
        ) : (
          <div className="dash-table-wrap">
            <table className="dash-table">
              <thead>
                <tr>
                  {['Quote', 'Name', 'Title', 'Status', 'Actions'].map((h) => (
                    <th key={h}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {testimonials.map((t) => (
                  <tr key={t.id}>
                    <td style={{ maxWidth: '360px' }}>
                      <div className="dash-line-clamp-2">&ldquo;{t.quote}&rdquo;</div>
                    </td>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      <div className="primary-cell">{t.name}</div>
                    </td>
                    <td>{t.title ?? '—'}</td>
                    <td>
                      <TestimonialActiveToggle testimonialId={t.id} current={t.active} />
                    </td>
                    <td>
                      <Link href={`/dashboard/testimonials/${t.id}/edit`} className="dash-btn dash-btn-outline dash-btn-sm">
                        Edit
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
