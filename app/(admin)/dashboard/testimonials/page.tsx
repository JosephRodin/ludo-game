import type { Metadata } from 'next'
import Link from 'next/link'
import prisma from '@/lib/prisma'
import TestimonialActiveToggle from '@/components/dashboard/TestimonialActiveToggle'

export const metadata: Metadata = { title: 'Testimonials — Admin' }

export default async function TestimonialsPage() {
  const testimonials = await prisma.testimonial.findMany({ orderBy: { sortOrder: 'asc' } })

  return (
    <div style={{ padding: '40px 32px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px', flexWrap: 'wrap', gap: '16px' }}>
        <h1 style={{ fontFamily: '"Cormorant Garamond", serif', fontSize: '32px', fontWeight: 400, color: '#1E1E1E' }}>
          Testimonials
        </h1>
        <Link href="/dashboard/testimonials/new" className="btn-teal">
          + Add Testimonial
        </Link>
      </div>

      <div style={{ background: '#FDFAF6', border: '1px solid #C8BDA5', overflow: 'hidden' }}>
        {testimonials.length === 0 ? (
          <div style={{ padding: '60px 32px', textAlign: 'center', color: '#53616B' }}>
            <p style={{ fontFamily: '"Cormorant Garamond", serif', fontSize: '20px' }}>No testimonials yet.</p>
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#f8f7f5', borderBottom: '2px solid #C8BDA5' }}>
                {['Quote', 'Name', 'Title', 'Status', 'Actions'].map((h) => (
                  <th key={h} style={{ padding: '12px 20px', textAlign: 'left', fontSize: '11px', letterSpacing: '0.08em', textTransform: 'uppercase', color: '#53616B', fontWeight: 500 }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {testimonials.map((t, i) => (
                <tr key={t.id} style={{ borderBottom: i < testimonials.length - 1 ? '1px solid #e8e4dd' : 'none' }}>
                  <td
                    style={{
                      padding: '16px 20px',
                      fontSize: '13px',
                      color: '#53616B',
                      maxWidth: '360px',
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                    }}
                  >
                    "{t.quote}"
                  </td>
                  <td style={{ padding: '16px 20px', fontFamily: '"Cormorant Garamond", serif', fontSize: '15px', fontWeight: 500, color: '#1E1E1E', whiteSpace: 'nowrap' }}>
                    {t.name}
                  </td>
                  <td style={{ padding: '16px 20px', fontSize: '13px', color: '#53616B' }}>{t.title ?? '—'}</td>
                  <td style={{ padding: '16px 20px' }}>
                    <TestimonialActiveToggle testimonialId={t.id} current={t.active} />
                  </td>
                  <td style={{ padding: '16px 20px' }}>
                    <Link
                      href={`/dashboard/testimonials/${t.id}/edit`}
                      style={{ fontSize: '11px', letterSpacing: '0.06em', textTransform: 'uppercase', color: '#1E5F5F', textDecoration: 'none', border: '1px solid #1E5F5F', padding: '4px 12px' }}
                    >
                      Edit
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
