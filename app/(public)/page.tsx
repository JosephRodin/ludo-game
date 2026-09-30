import type { Metadata } from 'next'
import Link from 'next/link'
import prisma from '@/lib/prisma'
import { parseDates, formatCurrency, formatDate } from '@/lib/utils'
import PhotoSlot from '@/components/ui/PhotoSlot'
import VideoTestimonialCard from '@/components/ui/VideoTestimonialCard'

export const dynamic = 'force-dynamic'

type StudentVideo = {
  src: string
  label: string
}

// Poster JPGs are small enough to live in git (public/videos/testimonials/posters/,
// one per video, named the same — see scripts/generate-video-posters.mjs) even
// though the source videos themselves are hosted elsewhere (see below).
function posterFor(src: string): string {
  const filename = src.split('/').pop() ?? ''
  return `/videos/testimonials/posters/${filename.replace(/\.mp4$/i, '.jpg')}`
}

// The source videos are too large for git (32MB-160MB each) so they're hosted
// on Vercel Blob instead — see public/videos/testimonials/README.md.
const BLOB_BASE = 'https://dpebvqfyr2z1tfoz.public.blob.vercel-storage.com/testimonials'

// Second set of student testimonials — split out from the Workshops page's video
// row so neither page has to carry all 7 videos in one section.
const HOME_STUDENT_VIDEOS: StudentVideo[] = [
  { src: `${BLOB_BASE}/testimonial-04.mp4`, label: 'Value of the Format?' },
  { src: `${BLOB_BASE}/testimonial-05.mp4`, label: 'Beyond Career Longevity' },
  { src: `${BLOB_BASE}/testimonial-06.mp4`, label: 'Is the Training Supportive?' },
]

export const metadata: Metadata = {
  title: 'Joseph Rodin, LMHC, LMT | Living in Mindfulness',
  description:
    'Integrative psychotherapy, somatic manual therapy, and professional workshop training in Seattle, WA.',
  alternates: { canonical: '/' },
  openGraph: {
    title: 'Joseph Rodin, LMHC, LMT | Living in Mindfulness',
    description:
      'Integrative psychotherapy, somatic manual therapy, and professional workshop training in Seattle, WA.',
    url: '/',
    type: 'website',
    images: [{ url: '/og-image.jpg', width: 1200, height: 630, alt: 'Joseph Rodin, LMHC, LMT' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Joseph Rodin, LMHC, LMT | Living in Mindfulness',
    description:
      'Integrative psychotherapy, somatic manual therapy, and professional workshop training in Seattle, WA.',
    images: ['/og-image.jpg'],
  },
}

async function getUpcomingSeminars() {
  return prisma.seminar.findMany({
    where: { status: 'published' },
    take: 3,
    orderBy: { createdAt: 'asc' },
    include: { ticketOptions: { orderBy: { sortOrder: 'asc' } } },
  })
}

export default async function HomePage() {
  const [seminars, testimonials] = await Promise.all([
    getUpcomingSeminars(),
    prisma.testimonial.findMany({ where: { active: true }, orderBy: { sortOrder: 'asc' } }),
  ])

  // Small print reads best short — show the 3 shortest quotes rather than the
  // first 3 by sortOrder, so nothing gets cut off or crowds the line.
  const shortTestimonials = [...testimonials].sort((a, b) => a.quote.length - b.quote.length).slice(0, 3)

  return (
    <>
      {/* Hero */}
      <section
        className="hero-ocean home-ocean-hero"
        style={{ backgroundImage: "url('/images/site/hero-home-portrait.png')" }}
        aria-label="Joseph Rodin introduction"
      >
        <div className="hero-ocean-content reveal">
          <div className="ocean-kicker">Heal the mind. Move the body. Teach the art.</div>
          <h1 className="ocean-title" aria-label="Joseph Rodin">
            <AnimatedTitle text="JOSEPH RODIN" />
          </h1>
          <p className="seminar-ocean-lead">
            Joseph Rodin offers integrative psychotherapy, somatic manual therapy, and
            professional training workshops for practitioners across the Pacific Northwest and
            beyond.
          </p>
          <div className="hero-actions" style={{ justifyContent: 'center', marginTop: 30 }}>
            <Link href="/workshops" className="btn">
              Explore Workshops
            </Link>
            <Link href="/contact" className="btn secondary">
              Work with Joseph
            </Link>
          </div>
          <nav className="ocean-service-nav" aria-label="Primary services">
            <Link href="/workshops">Workshops</Link>
            <span aria-hidden="true">·</span>
            <Link href="/psychotherapy">Psychotherapy</Link>
            <span aria-hidden="true">·</span>
            <Link href="/manual-therapy">Manual Therapy</Link>
          </nav>
        </div>
        <div className="ocean-wave-line one" aria-hidden="true" />
        <div className="ocean-wave-line two" aria-hidden="true" />
        <a className="hero-scroll-cue" href="#practice-paths" aria-label="Scroll to services">
          <span />
        </a>
      </section>

      {/* Three Paths */}
      <section className="section pathways-dark-band" id="practice-paths">
        <div className="section-inner">
          <div className="section-head reveal">
            <div className="head-copy">
              <p className="eyebrow">Three Pathways</p>
              <h2>Where would you like to begin?</h2>
            </div>
          </div>
          <div className="card-grid">
            <PathCard
              number="01"
              title="Psychotherapy"
              description="Individual and group therapy grounded in somatic awareness, trauma-informed care, and relational depth. Available in-person in Seattle and via telehealth."
              linkLabel="Learn More"
              href="/psychotherapy"
              image="/images/site/path-psychotherapy.jpg"
              icon={
                <svg className="animated-icon" viewBox="0 0 48 48" aria-hidden="true">
                  <path d="M24 39c-8-5-14-11-14-19a8 8 0 0 1 14-5 8 8 0 0 1 14 5c0 8-6 14-14 19Z" />
                  <path d="M18 24h4l2-5 4 10 2-5h4" />
                </svg>
              }
            />
            <PathCard
              number="02"
              title="Workshops"
              description="Professional training in Trager® work, somatic movement, and neuromuscular bodywork for massage therapists, physical therapists, and movement educators."
              linkLabel="Browse Courses"
              href="/workshops"
              image="/images/site/seminar-group-class-2.jpeg"
              icon={
                <svg className="animated-icon" viewBox="0 0 48 48" aria-hidden="true">
                  <path d="M10 34c4-7 10-10 14-10s10 3 14 10" />
                  <path d="M17 18a7 7 0 1 0 14 0 7 7 0 0 0-14 0Z" />
                  <path d="M8 39h32" />
                </svg>
              }
            />
            <PathCard
              number="03"
              title="Manual Therapy"
              description="Structural Manual Therapy (SMT) sessions combining skilled touch with movement re-education to address chronic pain, tension, and structural imbalance."
              linkLabel="Book a Session"
              href="/manual-therapy"
              image="/images/site/path-manual-therapy.jpg"
              icon={
                <svg className="animated-icon" viewBox="0 0 48 48" aria-hidden="true">
                  <path d="M14 30V15a3 3 0 0 1 6 0v10" />
                  <path d="M20 26V13a3 3 0 0 1 6 0v13" />
                  <path d="M26 27V16a3 3 0 0 1 6 0v15" />
                  <path d="M14 30c0 8 5 12 12 12 7 0 12-4 12-12v-7a3 3 0 0 0-6 0" />
                </svg>
              }
            />
          </div>
        </div>
      </section>

      {/* Upcoming Workshops Preview */}
      <div className="seminars-preview">
        <section className="section">
          <div className="section-inner">
            <div className="section-head reveal">
              <div className="head-copy">
                <p className="eyebrow">Upcoming Workshops</p>
                <h2>Bodywork in Motion.</h2>
              </div>
              <p>
                Professional development for hands-on and movement practitioners. CE credits
                available.
              </p>
            </div>

            <div className="course-list">
              {seminars.map((seminar) => {
                const dates = parseDates(seminar.datesJson)
                const dateDisplay = dates[0]
                  ? `${formatDate(dates[0].start)}${dates.length > 1 ? ` & ${formatDate(dates[dates.length - 1].end)}` : ''}`
                  : ''
                return (
                  <article key={seminar.id} className="course-card reveal">
                    <div className="course-media">
                      <PhotoSlot
                        label={`${seminar.title} workshop`}
                        src={seminar.coverImageUrl ?? undefined}
                      />
                    </div>
                    <div className="course-body">
                      <div className="meta-row">
                        {dateDisplay && (
                          <span className="meta">
                            <span className="meta-icon" aria-hidden="true">
                              <svg viewBox="0 0 24 24" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                <rect x="3" y="4" width="18" height="18" rx="2" />
                                <path d="M16 2v4M8 2v4M3 10h18" />
                              </svg>
                            </span>
                            {dateDisplay}
                          </span>
                        )}
                        <span className="meta">
                          <span className="meta-icon" aria-hidden="true">
                            <svg viewBox="0 0 24 24" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                              <circle cx="12" cy="10" r="3" />
                            </svg>
                          </span>
                          {seminar.location}
                        </span>
                      </div>
                      <h3>{seminar.title}</h3>
                      <p className="price">
                        From <strong>{formatCurrency(seminar.priceFrom ?? 0)}</strong> · Up to{' '}
                        <strong>{formatCurrency(seminar.priceTo ?? 0)}</strong>
                      </p>
                      <Link href={`/workshops/${seminar.slug}`} className="text-link">
                        View Details <span>→</span>
                      </Link>
                    </div>
                  </article>
                )
              })}
            </div>

            <div style={{ textAlign: 'center', marginTop: '40px' }}>
              <Link href="/workshops" className="btn secondary reveal">
                View All Upcoming Workshops →
              </Link>
            </div>

            {shortTestimonials.length > 0 && (
              <div className="home-quotes-note reveal">
                {shortTestimonials.map((t) => (
                  <p key={t.id}>
                    &quot;{t.quote}&quot; <span>— {t.name}{t.title ? `, ${t.title}` : ''}</span>
                  </p>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Video testimonials — same lighter beige as the Three Pathways band above */}
      <section className="section home-video-testimonials-band">
        <div className="section-inner">
          <div className="section-head reveal">
            <div className="head-copy">
              <p className="eyebrow">More Student Stories</p>
              <h2>Hear from more practitioners who&apos;ve trained with Joseph.</h2>
            </div>
            <p>Real stories from licensed practitioners who&apos;ve completed his workshops.</p>
          </div>
          <div className="video-grid">
            {HOME_STUDENT_VIDEOS.map((v) => (
              <VideoTestimonialCard key={v.src} src={v.src} poster={posterFor(v.src)} label={v.label} />
            ))}
          </div>
        </div>
      </section>

      {/* About band */}
      <section className="section about-teal-band">
        <div className="section-inner">
          <div className="about-band reveal">
            <div className="portrait">
              <PhotoSlot
                label="Joseph Rodin, LMHC LMT, practitioner at work"
                src="/images/site/joseph-headshot.jpeg"
              />
            </div>
            <div className="about-copy">
              <p className="eyebrow">About Joseph</p>
              <h2>Integrative practice rooted in more than three decades of embodied experience.</h2>
              <p>
                Founded on the principle that true healing happens when mind and body work in
                harmony, Joseph's practice draws on decades of somatic experience, psychotherapy,
                and bodywork education.
              </p>
              <p>
                He has trained hundreds of practitioners through his workshops and continues to
                work one-on-one with clients in both his therapy and manual therapy practices.
              </p>
              <Link href="/about" className="btn secondary">
                Learn Joseph's Story
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* CTA band */}
      <section className="section">
        <div className="section-inner">
          <div className="cta-band home-cta-narrow reveal">
            <div>
              <h2>Ready to begin?</h2>
              <p>
                For psychotherapy, manual therapy, or workshop questions, send a message and
                Joseph will be in touch.
              </p>
            </div>
            <Link href="/contact" className="btn secondary">
              Get in Touch
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}

function AnimatedTitle({ text }: { text: string }) {
  let i = 0
  const words = text.split(' ')
  return (
    <>
      {words.map((word, wordIndex) => (
        <span key={wordIndex} style={{ display: 'inline-flex' }}>
          {word.split('').map((ch) => {
            const letterIndex = i++
            return (
              <span key={letterIndex} style={{ '--i': letterIndex } as React.CSSProperties}>
                {ch}
              </span>
            )
          })}
        </span>
      ))}
    </>
  )
}

function PathCard({
  number,
  icon,
  title,
  description,
  linkLabel,
  href,
  image,
}: {
  number: string
  icon: React.ReactNode
  title: string
  description: string
  linkLabel: string
  href: string
  image: string
}) {
  return (
    <Link href={href} className="card reveal" data-tilt>
      <div className="image-top">
        <PhotoSlot label={`${title} practice`} src={image} />
      </div>
      <div className="card-body">
        <div className="card-number">{number}</div>
        <div className="icon-wrap">{icon}</div>
        <h3>{title}</h3>
        <p>{description}</p>
        <span className="text-link">
          {linkLabel} <span>→</span>
        </span>
      </div>
    </Link>
  )
}
