import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import prisma from '@/lib/prisma'
import { parseDates, formatCurrency, formatDate } from '@/lib/utils'
import { parseVideoEmbed } from '@/lib/video'
import PhotoSlot from '@/components/ui/PhotoSlot'
import SeminarTicketPicker from '@/components/ui/SeminarTicketPicker'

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
  if (!seminar) return { title: 'Workshop Not Found' }
  const description = seminar.aboutCourse?.slice(0, 160) ?? undefined
  return {
    title: seminar.title,
    description,
    alternates: { canonical: `/workshops/${slug}` },
    openGraph: {
      title: `${seminar.title} | Joseph Rodin`,
      description,
      url: `/workshops/${slug}`,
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

  let galleryImages: string[] = []
  try {
    const parsed = JSON.parse(seminar.galleryImagesJson || '[]')
    if (Array.isArray(parsed)) galleryImages = parsed.filter(Boolean)
  } catch {
    galleryImages = []
  }
  if (galleryImages.length === 0 && seminar.coverImageUrl) {
    galleryImages = [seminar.coverImageUrl]
  }
  const galleryCountClass = galleryImages.length === 1 ? ' count-1' : galleryImages.length === 2 ? ' count-2' : ''

  return (
    <>
      {/* Detail hero */}
      <section className="section detail-hero">
        <div className="section-inner">
          <div className="detail-shell reveal">
            <Link href="/workshops" className="back-link">
              ← Back to Workshops
            </Link>
            {seminar.level && (
              <p className="eyebrow">
                {seminar.category === 'trager' ? 'Trager® Certification Track' : 'Workshop'} · {seminar.level}
              </p>
            )}
            <h1>{seminar.title}</h1>
          </div>
          <div className="detail-meta reveal">
            {dates.length > 0 && (
              <div>
                <span>Dates</span>
                <strong>{dates.map((d) => `${d.label}: ${formatDate(d.start)}–${formatDate(d.end)}`).join(' · ')}</strong>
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
      </section>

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
            <div className="detail-main">
              {galleryImages.length > 0 && (
                <div className={`gallery-strip reveal${galleryCountClass}`}>
                  {galleryImages.map((src, i) => (
                    <PhotoSlot key={i} label={`${seminar.title}, photo ${i + 1}`} src={src} />
                  ))}
                </div>
              )}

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

              {(seminar.whatToBring || seminar.whatToWear) && (
                <div className="two-col-lists">
                  {seminar.whatToBring && (
                    <div>
                      <h4>What to Bring</h4>
                      <ul className="detail-list">
                        {seminar.whatToBring
                          .split('\n')
                          .filter(Boolean)
                          .map((item, i) => (
                            <li key={i}>{item}</li>
                          ))}
                      </ul>
                    </div>
                  )}

                  {seminar.whatToWear && (
                    <div>
                      <h4>What to Wear</h4>
                      <ul className="detail-list">
                        {seminar.whatToWear
                          .split('\n')
                          .filter(Boolean)
                          .map((item, i) => (
                            <li key={i}>{item}</li>
                          ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}

              {seminar.cancellationPolicy && (
                <div className="policy-box">
                  <h4>Cancellation Policy</h4>
                  <p style={{ margin: 0 }}>{seminar.cancellationPolicy}</p>
                </div>
              )}

              {seminar.ceInfo && (
                <div className="ce-box">
                  <h4>Continuing Education Credits</h4>
                  <p style={{ margin: 0 }}>{seminar.ceInfo}</p>
                </div>
              )}

              {seminar.instructor && (
                <>
                  <div className="divider" />
                  <h2>Your Instructor</h2>
                  <div className="instructor-grid">
                    <div className="instructor-card">
                      <div className="instructor-card-photo">
                        {seminar.instructor.photoUrl ? (
                          <img src={seminar.instructor.photoUrl} alt={seminar.instructor.name} />
                        ) : (
                          seminar.instructor.name
                            .split(' ')
                            .map((w) => w[0])
                            .join('')
                            .slice(0, 2)
                            .toUpperCase()
                        )}
                      </div>
                      <div>
                        <strong>{seminar.instructor.name}</strong>
                        <span>{seminar.instructor.credentials ?? 'Trager® Instructor'}</span>
                      </div>
                    </div>
                  </div>
                </>
              )}
              </div>
            </div>

            {/* Sidebar register card */}
            <SeminarTicketPicker
              slug={seminar.slug}
              ticketOptions={seminar.ticketOptions}
              fallbackPrice={seminar.priceFrom ?? 0}
            />
          </div>
        </div>
      </section>
    </>
  )
}
