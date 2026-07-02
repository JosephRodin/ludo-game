import type { Metadata } from 'next'
import Link from 'next/link'
import prisma from '@/lib/prisma'
import { parseDates, formatCurrency } from '@/lib/utils'
import PhotoSlot from '@/components/ui/PhotoSlot'

export const metadata: Metadata = {
  title: 'Seminars & Courses',
  description:
    'Professional training in Trager® work, somatic movement, and neuromuscular bodywork for licensed practitioners across the Pacific Northwest.',
  alternates: { canonical: '/seminars' },
  openGraph: {
    title: 'Seminars & Courses | Joseph Rodin',
    description:
      'Professional training in Trager® work, somatic movement, and neuromuscular bodywork for licensed practitioners across the Pacific Northwest.',
    url: '/seminars',
    type: 'website',
    images: [{ url: '/og-image.jpg', width: 1200, height: 630, alt: 'Joseph Rodin Seminars & Courses' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Seminars & Courses | Joseph Rodin',
    description:
      'Professional training in Trager® work, somatic movement, and neuromuscular bodywork for licensed practitioners across the Pacific Northwest.',
    images: ['/og-image.jpg'],
  },
}

async function getSeminars(category?: string) {
  const where: Record<string, unknown> = { status: { in: ['published', 'past'] } }
  if (category && category !== 'all') {
    if (category === 'past') {
      where.status = 'past'
    } else {
      where.status = 'published'
      where.category = category
    }
  }
  return prisma.seminar.findMany({
    where,
    orderBy: { createdAt: 'asc' },
    include: { ticketOptions: { orderBy: { sortOrder: 'asc' } }, _count: { select: { registrations: true } } },
  })
}

const instructors = [
  {
    initials: 'JR',
    name: 'Joseph Rodin',
    title: 'LMHC · LMT · Trager® Instructor',
    bio: 'Seattle-based psychotherapist and bodywork educator with decades of integrative practice experience, combining manual therapy and somatic movement education.',
    photo: '/images/site/joseph-headshot.jpeg',
  },
  {
    initials: 'ML',
    name: 'Michael Lear',
    title: 'Senior Trager® Practitioner & Instructor',
    bio: 'Internationally-recognized Trager® Practitioner, Tutor and Instructor, and Ashtanga Yoga Instructor with a client base spanning five continents.',
    photo: '/images/site/michael-lear.jpeg',
  },
  {
    initials: 'RT',
    name: 'Roger Tolle',
    title: 'Trager® Practitioner since 1985',
    bio: 'Teaches Trager® extensively throughout the US and Europe. Background in theater and movement, fifteen years as a professional dancer, extensive study with Dr. Milton Trager.',
    photo: null,
  },
]

export default async function SeminarsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>
}) {
  const params = await searchParams
  const category = params.category ?? 'all'
  const seminars = await getSeminars(category)

  const filters = [
    { key: 'all', label: 'All Upcoming' },
    { key: 'trager', label: 'Trager® Certification' },
    { key: 'somatic', label: 'Somatic / Movement' },
    { key: 'past', label: 'Past Courses' },
  ]

  return (
    <>
      {/* Page Hero */}
      <section
        style={{
          background: '#F1E7D6',
          padding: '160px 10vw 80px',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <div style={{ position: 'absolute', inset: 0 }}>
          <PhotoSlot
            label="Seminar/workshop hero — group training in progress"
            src="/images/site/trager-bodywork.jpg"
          />
        </div>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(180deg, rgba(241,231,214,0.8) 50%, rgba(241,231,214,0.94) 100%)',
          }}
        />
        <div style={{ position: 'relative', zIndex: 1 }}>
          <p
            style={{
              fontSize: '10px',
              letterSpacing: '0.25em',
              textTransform: 'uppercase',
              color: '#435744',
              marginBottom: '20px',
            }}
          >
            Professional Training
          </p>
          <h1
            style={{
              fontFamily: '"Cormorant Garamond", serif',
              fontSize: 'clamp(44px, 5vw, 68px)',
              fontWeight: 300,
              color: '#1E1E1E',
              lineHeight: 1.1,
              marginBottom: '20px',
            }}
          >
            Seminars &<br />
            <em style={{ fontStyle: 'italic', color: '#1E5F5F' }}>Courses</em>
          </h1>
          <p style={{ fontSize: '16px', color: '#53616B', maxWidth: '500px', lineHeight: 1.7 }}>
            Hands-on training in Trager® work, somatic movement, and neuromuscular bodywork for
            licensed practitioners across the Pacific Northwest and beyond.
          </p>
        </div>
      </section>

      {/* Filter bar */}
      <div
        style={{
          background: '#FDFAF6',
          borderBottom: '1px solid #C8BDA5',
          padding: '0 10vw',
          display: 'flex',
          alignItems: 'center',
          position: 'sticky',
          top: '68px',
          zIndex: 80,
          overflowX: 'auto',
        }}
      >
        {filters.map((f) => (
          <Link
            key={f.key}
            href={f.key === 'all' ? '/seminars' : `/seminars?category=${f.key}`}
            style={{
              padding: '18px 24px',
              fontSize: '11px',
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              color: category === f.key ? '#1E5F5F' : '#53616B',
              borderBottom: category === f.key ? '2px solid #1E5F5F' : '2px solid transparent',
              textDecoration: 'none',
              whiteSpace: 'nowrap',
              transition: 'all 0.2s',
            }}
          >
            {f.label}
          </Link>
        ))}
      </div>

      {/* Content */}
      <div
        style={{ padding: '60px 10vw 80px', background: '#F5EDE0' }}
      >
        {/* Visual banner strip */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr 1fr',
            gap: '4px',
            marginBottom: '40px',
            height: '200px',
            overflow: 'hidden',
          }}
          className="banner-strip"
        >
          <PhotoSlot label="Workshop room / seminar setting" />
          <PhotoSlot label="Bodywork session in progress" src="/images/site/trager-bodywork.jpg" />
          <PhotoSlot label="Movement practice / participants" src="/images/site/2057.jpeg" />
        </div>

        {/* Seminar grid */}
        {seminars.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 0', color: '#53616B' }}>
            <p style={{ fontFamily: '"Cormorant Garamond", serif', fontSize: '24px' }}>
              No seminars found in this category.
            </p>
          </div>
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '24px',
            }}
            className="seminars-grid"
          >
            {seminars.map((seminar) => {
              const dates = parseDates(seminar.datesJson)
              const dateDisplay = dates.map((d) => `${d.start}${d.end !== d.start ? `–${d.end}` : ''}`).join(' & ')
              return (
                <Link
                  key={seminar.id}
                  href={`/seminars/${seminar.slug}`}
                  style={{
                    background: '#FDFAF6',
                    border: '1px solid #C8BDA5',
                    display: 'grid',
                    gridTemplateColumns: '200px 1fr',
                    overflow: 'hidden',
                    textDecoration: 'none',
                    transition: 'border-color 0.2s, box-shadow 0.2s',
                  }}
                  className="seminar-card"
                >
                  <div
                    style={{
                      position: 'relative',
                      minHeight: '180px',
                      overflow: 'hidden',
                    }}
                  >
                    <PhotoSlot
                      label={`${seminar.title} seminar`}
                      style={{ position: 'absolute', inset: 0, height: '100%' }}
                    />
                    {seminar.level && (
                      <span
                        style={{
                          position: 'absolute',
                          top: '12px',
                          left: '12px',
                          fontSize: '9px',
                          letterSpacing: '0.12em',
                          textTransform: 'uppercase',
                          background: 'rgba(0,0,0,0.5)',
                          color: '#8ABFBF',
                          padding: '4px 8px',
                          zIndex: 1,
                        }}
                      >
                        {seminar.level}
                      </span>
                    )}
                  </div>
                  <div style={{ padding: '28px' }}>
                    <p
                      style={{
                        fontSize: '11px',
                        letterSpacing: '0.1em',
                        color: '#5a755c',
                        textTransform: 'uppercase',
                        marginBottom: '10px',
                      }}
                    >
                      {dateDisplay}
                    </p>
                    <h3
                      style={{
                        fontFamily: '"Cormorant Garamond", serif',
                        fontSize: '22px',
                        fontWeight: 500,
                        color: '#1E1E1E',
                        marginBottom: '8px',
                        lineHeight: 1.3,
                      }}
                    >
                      {seminar.title}
                    </h3>
                    <p style={{ fontSize: '12px', color: '#53616B', marginBottom: '14px' }}>
                      📍 {seminar.location} &nbsp;·&nbsp; 👤 {seminar.instructor}
                    </p>
                    {seminar.aboutCourse && (
                      <p
                        style={{
                          fontSize: '13px',
                          color: '#53616B',
                          lineHeight: 1.65,
                          marginBottom: '18px',
                          display: '-webkit-box',
                          WebkitLineClamp: 3,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden',
                        }}
                      >
                        {seminar.aboutCourse}
                      </p>
                    )}
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                      }}
                    >
                      <div style={{ fontSize: '13px', color: '#3D4852' }}>
                        From{' '}
                        <strong style={{ fontSize: '15px', color: '#1E5F5F' }}>
                          {formatCurrency(seminar.priceFrom ?? 0)}
                        </strong>{' '}
                        – {formatCurrency(seminar.priceTo ?? 0)}
                      </div>
                      <span
                        style={{
                          background: '#1E5F5F',
                          color: '#FDFAF6',
                          border: 'none',
                          padding: '8px 20px',
                          fontFamily: 'Montserrat, sans-serif',
                          fontSize: '11px',
                          letterSpacing: '0.08em',
                          textTransform: 'uppercase',
                        }}
                      >
                        View Details
                      </span>
                    </div>
                  </div>
                </Link>
              )
            })}
          </div>
        )}
      </div>

      {/* Instructors section */}
      <section style={{ background: '#FDFAF6', padding: '80px 10vw' }}>
        <p className="section-label">Our Instructors</p>
        <h2
          style={{
            fontFamily: '"Cormorant Garamond", serif',
            fontSize: 'clamp(36px, 4vw, 52px)',
            fontWeight: 400,
            lineHeight: 1.15,
            color: '#1E1E1E',
            marginBottom: '48px',
          }}
        >
          Expert practitioners.
          <br />
          <em style={{ fontStyle: 'italic', color: '#5a755c' }}>Real-world experience.</em>
        </h2>
        <div
          style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '32px' }}
          className="instructors-grid"
        >
          {instructors.map((inst) => (
            <div
              key={inst.name}
              style={{ border: '1px solid #C8BDA5', padding: '32px 24px' }}
            >
              <div
                style={{
                  width: '72px',
                  height: '72px',
                  borderRadius: '50%',
                  background: inst.photo ? 'transparent' : 'linear-gradient(135deg, #1E5F5F 0%, #143a3a 100%)',
                  marginBottom: '20px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  overflow: 'hidden',
                  fontFamily: '"Cormorant Garamond", serif',
                  fontSize: '24px',
                  fontWeight: 600,
                  color: 'rgba(255,255,255,0.85)',
                  letterSpacing: '0.04em',
                }}
              >
                {inst.photo ? (
                  <img
                    src={inst.photo}
                    alt={inst.name}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                ) : (
                  inst.initials
                )}
              </div>
              <div
                style={{
                  fontFamily: '"Cormorant Garamond", serif',
                  fontSize: '22px',
                  fontWeight: 500,
                  color: '#1E1E1E',
                  marginBottom: '4px',
                }}
              >
                {inst.name}
              </div>
              <div
                style={{
                  fontSize: '11px',
                  letterSpacing: '0.08em',
                  color: '#5a755c',
                  textTransform: 'uppercase',
                  marginBottom: '14px',
                }}
              >
                {inst.title}
              </div>
              <p style={{ fontSize: '13px', color: '#53616B', lineHeight: 1.7 }}>{inst.bio}</p>
            </div>
          ))}
        </div>
      </section>

      <style>{`
        @media (max-width: 1024px) {
          .seminars-grid { grid-template-columns: 1fr !important; }
          .instructors-grid { grid-template-columns: 1fr 1fr !important; }
          .banner-strip { grid-template-columns: 1fr 1fr !important; }
        }
        @media (max-width: 768px) {
          .seminars-grid { grid-template-columns: 1fr !important; gap: 16px !important; }
          .seminar-card { grid-template-columns: 1fr !important; }
          .instructors-grid { grid-template-columns: 1fr !important; gap: 16px !important; }
          .banner-strip { grid-template-columns: 1fr 1fr !important; height: 120px !important; }
        }
      `}</style>
    </>
  )
}
