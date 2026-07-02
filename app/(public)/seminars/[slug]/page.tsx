import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import prisma from '@/lib/prisma'
import { parseDates, formatCurrency } from '@/lib/utils'
import { parseVideoEmbed } from '@/lib/video'
import PhotoSlot from '@/components/ui/PhotoSlot'

interface Props {
  params: Promise<{ slug: string }>
}

async function getSeminar(slug: string) {
  return prisma.seminar.findUnique({
    where: { slug },
    include: { ticketOptions: { orderBy: { sortOrder: 'asc' } }, instructor: true },
  })
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const seminar = await getSeminar(slug)
  if (!seminar) return { title: 'Seminar Not Found' }
  const description = seminar.aboutCourse?.slice(0, 160) ?? undefined
  return {
    title: seminar.title,
    description,
    alternates: { canonical: `/seminars/${slug}` },
    openGraph: {
      title: `${seminar.title} | Joseph Rodin`,
      description,
      url: `/seminars/${slug}`,
      type: 'website',
      images: [{ url: '/og-image.jpg', width: 1200, height: 630, alt: seminar.title }],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${seminar.title} | Joseph Rodin`,
      description,
      images: ['/og-image.jpg'],
    },
  }
}

export default async function SeminarDetailPage({ params }: Props) {
  const { slug } = await params
  const seminar = await getSeminar(slug)
  if (!seminar) notFound()

  const dates = parseDates(seminar.datesJson)
  const videoEmbed = seminar.videoUrl ? parseVideoEmbed(seminar.videoUrl) : null

  return (
    <>
      {/* Detail Hero */}
      <section
        style={{
          background: '#F1E7D6',
          padding: '140px 10vw 64px',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <div style={{ position: 'absolute', inset: 0, opacity: 0.3 }}>
          <PhotoSlot
            label={`${seminar.title} hero — bodywork or movement session`}
            style={{ width: '100%', height: '100%' }}
            src={seminar.coverImageUrl ?? '/images/site/trager-bodywork.jpg'}
          />
        </div>
        <div style={{ position: 'relative', zIndex: 1 }}>
          <Link
            href="/seminars"
            style={{
              fontSize: '11px',
              color: '#5a755c',
              letterSpacing: '0.08em',
              display: 'block',
              marginBottom: '28px',
              textDecoration: 'none',
            }}
          >
            ← Back to Seminars
          </Link>
          {seminar.level && (
            <p
              style={{
                fontSize: '10px',
                letterSpacing: '0.2em',
                textTransform: 'uppercase',
                color: '#435744',
                marginBottom: '16px',
              }}
            >
              {seminar.category === 'trager' ? 'Trager® Certification Track' : 'Workshop'} · {seminar.level}
            </p>
          )}
          <h1
            style={{
              fontFamily: '"Cormorant Garamond", serif',
              fontSize: 'clamp(40px, 5vw, 66px)',
              fontWeight: 300,
              color: '#1E1E1E',
              lineHeight: 1.1,
              marginBottom: '32px',
            }}
          >
            {seminar.title}
          </h1>
          <div style={{ display: 'flex', gap: '40px', flexWrap: 'wrap' }}>
            {dates.length > 0 && (
              <MetaItem
                label="Dates"
                value={dates.map((d) => `${d.label}: ${d.start}–${d.end}`).join(' · ')}
              />
            )}
            <MetaItem label="Location" value={seminar.location} />
            <MetaItem label="Lead Instructor" value={seminar.instructor?.name ?? 'TBD'} />
            {seminar.priceFrom != null && (
              <MetaItem
                label="Pricing From"
                value={`${formatCurrency(seminar.priceFrom)} – ${formatCurrency(seminar.priceTo ?? 0)}`}
              />
            )}
          </div>
        </div>
      </section>

      {/* Gallery strip */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '2fr 1fr 1fr',
          gridTemplateRows: '220px',
          gap: '4px',
        }}
        className="gallery-strip"
      >
        <PhotoSlot label={`${seminar.title} — workshop session`} src="/images/site/trager-bodywork.jpg" />
        <PhotoSlot label="Hands-on manual therapy technique" src="/images/site/2057.jpeg" />
        <PhotoSlot label="Movement workshop participants" />
      </div>

      {/* Course video */}
      {videoEmbed && videoEmbed.type !== 'unknown' && (
        <div style={{ padding: '56px 10vw 0', background: '#F5EDE0' }}>
          <h2
            style={{
              fontFamily: '"Cormorant Garamond", serif',
              fontSize: '28px',
              fontWeight: 400,
              color: '#1E1E1E',
              marginBottom: '20px',
            }}
          >
            Course Video
          </h2>
          <div style={{ position: 'relative', paddingTop: '56.25%', background: '#000' }}>
            {videoEmbed.type === 'mp4' ? (
              <video
                src={videoEmbed.embedUrl}
                controls
                style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
              />
            ) : (
              <iframe
                src={videoEmbed.embedUrl}
                title={`${seminar.title} video`}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 'none' }}
              />
            )}
          </div>
        </div>
      )}

      {/* Body */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 360px',
          gap: '48px',
          padding: '72px 10vw',
          alignItems: 'start',
          background: '#F5EDE0',
        }}
        className="detail-body-grid"
      >
        {/* Main content */}
        <div>
          {seminar.aboutCourse && (
            <>
              <h2
                style={{
                  fontFamily: '"Cormorant Garamond", serif',
                  fontSize: '28px',
                  fontWeight: 400,
                  color: '#1E1E1E',
                  marginBottom: '18px',
                }}
              >
                About This Course
              </h2>
              {seminar.aboutCourse.split('\n\n').map((para, i) => (
                <p
                  key={i}
                  style={{
                    fontSize: '15px',
                    color: '#53616B',
                    lineHeight: 1.8,
                    marginBottom: '16px',
                  }}
                >
                  {para}
                </p>
              ))}
              <div style={{ height: '1px', background: '#C8BDA5', margin: '36px 0' }} />
            </>
          )}

          {seminar.schedule && (
            <>
              <h2
                style={{
                  fontFamily: '"Cormorant Garamond", serif',
                  fontSize: '28px',
                  fontWeight: 400,
                  color: '#1E1E1E',
                  marginBottom: '18px',
                }}
              >
                Course Schedule
              </h2>
              <ul className="detail-list">
                {seminar.schedule.split('\n').filter(Boolean).map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
              <div style={{ height: '1px', background: '#C8BDA5', margin: '36px 0' }} />
            </>
          )}

          {seminar.whatToBring && (
            <>
              <h2
                style={{
                  fontFamily: '"Cormorant Garamond", serif',
                  fontSize: '28px',
                  fontWeight: 400,
                  color: '#1E1E1E',
                  marginBottom: '18px',
                }}
              >
                What to Bring
              </h2>
              <ul className="detail-list">
                {seminar.whatToBring.split('\n').filter(Boolean).map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </>
          )}

          {seminar.whatToWear && (
            <>
              <h2
                style={{
                  fontFamily: '"Cormorant Garamond", serif',
                  fontSize: '28px',
                  fontWeight: 400,
                  color: '#1E1E1E',
                  marginBottom: '18px',
                  marginTop: '40px',
                }}
              >
                What to Wear
              </h2>
              <ul className="detail-list">
                {seminar.whatToWear.split('\n').filter(Boolean).map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </>
          )}

          {seminar.cancellationPolicy && (
            <>
              <div style={{ height: '1px', background: '#C8BDA5', margin: '36px 0' }} />
              <h2
                style={{
                  fontFamily: '"Cormorant Garamond", serif',
                  fontSize: '28px',
                  fontWeight: 400,
                  color: '#1E1E1E',
                  marginBottom: '18px',
                }}
              >
                Cancellation Policy
              </h2>
              <p style={{ fontSize: '15px', color: '#53616B', lineHeight: 1.8 }}>
                {seminar.cancellationPolicy}
              </p>
            </>
          )}

          {seminar.ceInfo && (
            <div
              style={{
                background: '#D8EBD9',
                border: '1px solid #A8C9AB',
                padding: '24px 28px',
                marginTop: '16px',
              }}
            >
              <h4 style={{ fontSize: '13px', fontWeight: 500, color: '#1E5F5F', marginBottom: '8px' }}>
                Continuing Education Credits
              </h4>
              <p style={{ fontSize: '13px', color: '#53616B', margin: 0 }}>{seminar.ceInfo}</p>
            </div>
          )}
        </div>

        {/* Sidebar register card */}
        <div style={{ position: 'sticky', top: '100px' }} className="detail-sidebar">
          <div
            style={{
              background: '#FDFAF6',
              border: '1px solid #C8BDA5',
              padding: '32px 28px',
            }}
          >
            <div
              style={{
                fontFamily: '"Cormorant Garamond", serif',
                fontSize: '22px',
                fontWeight: 500,
                color: '#1E1E1E',
                marginBottom: '4px',
              }}
            >
              Register
            </div>
            <p style={{ fontSize: '12px', color: '#53616B', marginBottom: '24px' }}>
              Select your ticket type below
            </p>

            {/* Ticket display */}
            {seminar.ticketOptions.length > 0 ? (
              <div style={{ marginBottom: '24px' }}>
                {seminar.ticketOptions.map((ticket, i) => (
                  <div
                    key={ticket.id}
                    style={{
                      border: `1px solid ${i === 0 ? '#1E5F5F' : '#C8BDA5'}`,
                      padding: '16px 18px',
                      marginBottom: '8px',
                      background: i === 0 ? '#D8EBD9' : 'transparent',
                    }}
                  >
                    <div style={{ fontSize: '14px', fontWeight: 500, color: '#3D4852', marginBottom: '2px' }}>
                      {ticket.name}
                    </div>
                    {ticket.description && (
                      <div style={{ fontSize: '12px', color: '#53616B' }}>{ticket.description}</div>
                    )}
                    <div style={{ fontSize: '16px', fontWeight: 500, color: '#1E5F5F', marginTop: '6px' }}>
                      {formatCurrency(ticket.price)}
                    </div>
                    {ticket.seatsAvailable != null && ticket.seatsAvailable <= 5 && (
                      <div style={{ fontSize: '11px', color: '#B08050', marginTop: '4px' }}>
                        ⚠ {ticket.seatsAvailable} seats remaining
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ fontSize: '13px', color: '#53616B', marginBottom: '24px' }}>
                Contact us for pricing information.
              </p>
            )}

            {seminar.ticketOptions.length > 0 && (
              <div
                style={{
                  borderTop: '1px solid #C8BDA5',
                  paddingTop: '16px',
                  marginBottom: '20px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <span style={{ fontSize: '13px', color: '#53616B' }}>From</span>
                <strong
                  style={{
                    fontFamily: '"Cormorant Garamond", serif',
                    fontSize: '24px',
                    color: '#1E1E1E',
                  }}
                >
                  {formatCurrency(seminar.priceFrom ?? seminar.ticketOptions[0].price)}
                </strong>
              </div>
            )}

            <Link
              href={`/seminars/${seminar.slug}/register`}
              className="btn-teal"
              style={{ width: '100%', display: 'block', textAlign: 'center', marginBottom: '12px' }}
            >
              Register Now →
            </Link>
            <p style={{ fontSize: '11px', color: '#53616B', textAlign: 'center' }}>
              Secure checkout · Refunds available per cancellation policy
            </p>

            {/* Instructor mini */}
            <div style={{ borderTop: '1px solid #C8BDA5', paddingTop: '24px', marginTop: '24px' }}>
              <h4
                style={{
                  fontSize: '11px',
                  letterSpacing: '0.12em',
                  textTransform: 'uppercase',
                  color: '#53616B',
                  marginBottom: '14px',
                }}
              >
                Lead Instructor
              </h4>
              <div style={{ display: 'flex', gap: '14px', alignItems: 'center' }}>
                <div
                  style={{
                    width: '44px',
                    height: '44px',
                    borderRadius: '50%',
                    background: seminar.instructor?.photoUrl
                      ? 'transparent'
                      : 'linear-gradient(135deg, #1E5F5F 0%, #143a3a 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    overflow: 'hidden',
                    fontFamily: '"Cormorant Garamond", serif',
                    fontSize: '16px',
                    fontWeight: 600,
                    color: 'rgba(255,255,255,0.85)',
                    flexShrink: 0,
                  }}
                >
                  {seminar.instructor?.photoUrl ? (
                    <img
                      src={seminar.instructor.photoUrl}
                      alt={seminar.instructor.name}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  ) : (
                    (seminar.instructor?.name ?? 'TBD')
                      .split(' ')
                      .map((w) => w[0])
                      .join('')
                      .slice(0, 2)
                      .toUpperCase()
                  )}
                </div>
                <div>
                  <div style={{ fontSize: '14px', fontWeight: 500, color: '#3D4852' }}>
                    {seminar.instructor?.name ?? 'TBD'}
                  </div>
                  <div style={{ fontSize: '12px', color: '#53616B' }}>
                    {seminar.instructor?.credentials ?? 'Trager® Instructor'}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @media (max-width: 1024px) {
          .detail-body-grid { grid-template-columns: 1fr !important; padding: 48px 6vw !important; }
          .detail-sidebar { position: static !important; }
          .gallery-strip { grid-template-columns: 1fr 1fr !important; grid-template-rows: 160px !important; }
        }
        @media (max-width: 768px) {
          .gallery-strip { grid-template-columns: 1fr 1fr !important; grid-template-rows: 120px 120px !important; }
          .detail-body-grid { padding: 40px 5vw !important; gap: 32px !important; }
        }
      `}</style>
    </>
  )
}

function MetaItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p
        style={{
          fontSize: '10px',
          letterSpacing: '0.15em',
          textTransform: 'uppercase',
          color: '#5a755c',
          marginBottom: '4px',
        }}
      >
        {label}
      </p>
      <p style={{ fontSize: '15px', color: '#3D4852' }}>{value}</p>
    </div>
  )
}
