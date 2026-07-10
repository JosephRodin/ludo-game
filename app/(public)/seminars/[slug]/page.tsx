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
      {/* Detail hero */}
      <section className="section detail-hero">
        <div className="section-inner">
          <div className="detail-shell">
            <div className="reveal">
              <Link href="/seminars" className="back-link">
                ← Back to Seminars
              </Link>
              {seminar.level && (
                <p className="eyebrow">
                  {seminar.category === 'trager' ? 'Trager® Certification Track' : 'Workshop'} · {seminar.level}
                </p>
              )}
              <h1>{seminar.title}</h1>
              <div className="detail-meta">
                {dates.length > 0 && (
                  <div>
                    <span>Dates</span>
                    <strong>{dates.map((d) => `${d.label}: ${d.start}–${d.end}`).join(' · ')}</strong>
                  </div>
                )}
                <div>
                  <span>Location</span>
                  <strong>{seminar.location}</strong>
                </div>
                <div>
                  <span>Lead Instructor</span>
                  <strong>{seminar.instructor?.name ?? 'TBD'}</strong>
                </div>
                {seminar.priceFrom != null && (
                  <div>
                    <span>Pricing From</span>
                    <strong>
                      {formatCurrency(seminar.priceFrom)} – {formatCurrency(seminar.priceTo ?? 0)}
                    </strong>
                  </div>
                )}
              </div>
            </div>
            <div className="detail-hero-media reveal">
              <PhotoSlot
                label={`${seminar.title} hero — bodywork or movement session`}
                src={seminar.coverImageUrl ?? '/images/site/trager-bodywork.jpg'}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Gallery strip */}
      <div className="section-inner">
        <div className="gallery-strip reveal">
          <PhotoSlot label={`${seminar.title} — workshop session`} src="/images/site/gallery-trager-session-2.jpg" />
          <PhotoSlot label="Hands-on Trager® technique" src="/images/site/about-origin-trager-session.jpg" />
          <PhotoSlot label="Movement workshop participants" src="/images/site/gallery-trager-session-1.jpg" />
        </div>
      </div>

      {/* Course video */}
      {videoEmbed && videoEmbed.type !== 'unknown' && (
        <section className="section" style={{ paddingBottom: 0 }}>
          <div className="section-inner">
            <h2 style={{ marginBottom: '20px', fontSize: 'clamp(26px, 3.4vw, 36px)' }}>Course Video</h2>
            <div style={{ position: 'relative', paddingTop: '56.25%', background: '#000', borderRadius: '22px', overflow: 'hidden' }}>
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
        </section>
      )}

      {/* Body */}
      <section className="section">
        <div className="section-inner">
          <div className="detail-content">
            {/* Main content */}
            <div className="article-card reveal">
              {seminar.aboutCourse && (
                <>
                  <h2>About This Course</h2>
                  {seminar.aboutCourse.split('\n\n').map((para, i) => (
                    <p key={i}>{para}</p>
                  ))}
                  <div className="divider" />
                </>
              )}

              {seminar.schedule && (
                <>
                  <h2>Course Schedule</h2>
                  <ul className="detail-list">
                    {seminar.schedule
                      .split('\n')
                      .filter(Boolean)
                      .map((item, i) => (
                        <li key={i}>{item}</li>
                      ))}
                  </ul>
                  <div className="divider" />
                </>
              )}

              {seminar.whatToBring && (
                <>
                  <h2>What to Bring</h2>
                  <ul className="detail-list">
                    {seminar.whatToBring
                      .split('\n')
                      .filter(Boolean)
                      .map((item, i) => (
                        <li key={i}>{item}</li>
                      ))}
                  </ul>
                </>
              )}

              {seminar.whatToWear && (
                <>
                  <h2>What to Wear</h2>
                  <ul className="detail-list">
                    {seminar.whatToWear
                      .split('\n')
                      .filter(Boolean)
                      .map((item, i) => (
                        <li key={i}>{item}</li>
                      ))}
                  </ul>
                </>
              )}

              {seminar.cancellationPolicy && (
                <>
                  <div className="divider" />
                  <h2>Cancellation Policy</h2>
                  <p>{seminar.cancellationPolicy}</p>
                </>
              )}

              {seminar.ceInfo && (
                <div className="ce-box">
                  <h4>Continuing Education Credits</h4>
                  <p style={{ margin: 0 }}>{seminar.ceInfo}</p>
                </div>
              )}
            </div>

            {/* Sidebar register card */}
            <div className="register-card reveal">
              <h3>Register</h3>
              <p style={{ fontSize: '12px', marginBottom: '4px' }}>Select your ticket type below</p>

              {seminar.ticketOptions.length > 0 ? (
                <div>
                  {seminar.ticketOptions.map((ticket, i) => (
                    <div key={ticket.id} className={`ticket-card${i === 0 ? ' selected' : ''}`}>
                      <strong>{ticket.name}</strong>
                      {ticket.description && <span>{ticket.description}</span>}
                      <b>{formatCurrency(ticket.price)}</b>
                      {ticket.seatsAvailable != null && ticket.seatsAvailable <= 5 && (
                        <span style={{ color: '#B08050' }}>⚠ {ticket.seatsAvailable} seats remaining</span>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p style={{ fontSize: '13px', marginTop: '12px' }}>Contact us for pricing information.</p>
              )}

              {seminar.ticketOptions.length > 0 && (
                <div className="from-price">
                  <span>From</span>
                  <strong>{formatCurrency(seminar.priceFrom ?? seminar.ticketOptions[0].price)}</strong>
                </div>
              )}

              <Link href={`/seminars/${seminar.slug}/register`} className="btn" style={{ width: '100%', marginTop: '8px' }}>
                Register Now →
              </Link>
              <p style={{ fontSize: '11px', textAlign: 'center', marginTop: '12px' }}>
                Secure checkout · Refunds available per cancellation policy
              </p>

              <div className="instructor-mini">
                <div className="instructor-mini-photo">
                  {seminar.instructor?.photoUrl ? (
                    <img src={seminar.instructor.photoUrl} alt={seminar.instructor.name} />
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
                  <div style={{ fontSize: '14px', fontWeight: 700, color: '#3D4852' }}>
                    {seminar.instructor?.name ?? 'TBD'}
                  </div>
                  <div style={{ fontSize: '12px' }}>{seminar.instructor?.credentials ?? 'Trager® Instructor'}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
