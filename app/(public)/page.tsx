import type { Metadata } from 'next'
import Link from 'next/link'
import prisma from '@/lib/prisma'
import DateTile from '@/components/ui/DateTile'
import { cardDateText, cardExcerpt, dateBadge, priceRangeText, venueParts } from '@/lib/workshopCard'
import PhotoSlot from '@/components/ui/PhotoSlot'
import HeroPortrait from '@/components/ui/HeroPortrait'
import VideoTestimonialCard from '@/components/ui/VideoTestimonialCard'
import QuoteCarousel from '@/components/ui/QuoteCarousel'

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
    where: {
      status: 'published',
      slug: { in: ['somatic-foundations-seattle-nov-2026', 'power-of-the-pelvis'] },
    },
    take: 2,
    orderBy: { createdAt: 'asc' },
    include: { ticketOptions: { orderBy: { sortOrder: 'asc' } } },
  })
}

export default async function HomePage() {
  const [seminars, testimonials, siteSettings] = await Promise.all([
    getUpcomingSeminars(),
    prisma.testimonial.findMany({ where: { active: true }, orderBy: { sortOrder: 'asc' } }),
    prisma.siteSettings.upsert({ where: { id: 'singleton' }, update: {}, create: { id: 'singleton' } }),
  ])
  const heroImage = siteSettings.heroImageUrl || '/images/site/hero-home-portrait.jpg'

  return (
    <>
      {/* Hero */}
      <section className="hero-ocean home-ocean-hero" aria-label="Joseph Rodin introduction">
        <div className="home-hero-grid">
          <div className="home-hero-copy reveal">
            <div className="ocean-kicker">Heal the mind. Move the body. Teach the art.</div>
            <h1 className="ocean-title" aria-label="Joseph Rodin">
              <AnimatedTitle text="JOSEPH RODIN" />
            </h1>
            <p className="seminar-ocean-lead">
              Joseph Rodin offers integrative psychotherapy, somatic manual therapy, and
              professional training workshops for practitioners across the Pacific Northwest and
              beyond.
            </p>
            <div className="hero-actions">
              <Link href="/workshops" className="btn hero-cta">
                Explore Workshops <span className="hero-cta-arrow" aria-hidden="true">›</span>
              </Link>
              <Link href="/contact" className="btn secondary hero-cta">
                Work with Joseph <span className="hero-cta-arrow" aria-hidden="true">›</span>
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
          <HeroPortrait src={heroImage} alt="Joseph Rodin, LMHC LMT" />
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
                <h2 style={{ fontStyle: 'italic' }}>Bodywork in Motion.</h2>
              </div>
              <p>
                Professional development for hands-on and movement practitioners. CE credits
                available.
              </p>
            </div>

            <div className="course-list">
              {seminars.map((seminar) => {
                const dateDisplay = cardDateText(seminar.datesJson)
                const badge = dateBadge(seminar.datesJson)
                const venue = venueParts(seminar.location)
                const excerpt = cardExcerpt(seminar.aboutCourse)
                return (
                  <article key={seminar.id} className="course-card reveal">
                    <div className="course-media">
                      <PhotoSlot
                        label={`${seminar.title} workshop`}
                        src={seminar.coverImageUrl ?? undefined}
                      />
                    </div>
                    <div className="course-body">
                      <div className="card-date-row">
                        {badge && <DateTile weekday={badge.weekday} day={badge.day} />}
                        {dateDisplay && <span className="card-date">{dateDisplay}</span>}
                      </div>
                      <h3>{seminar.title}</h3>
                      <p className="card-venue">
                        <strong>{venue.name}</strong> {venue.address}
                      </p>
                      {excerpt && (
                        <p className="card-excerpt">
                          {excerpt}{' '}
                          <Link href={`/workshops/${seminar.slug}`} className="card-more">
                            Read more
                          </Link>
                        </p>
                      )}
                      <div className="card-foot">
                        <Link href={`/workshops/${seminar.slug}`} className="card-tickets">
                          Get Tickets
                        </Link>
                        <span className="card-price">{priceRangeText(seminar.priceFrom, seminar.priceTo)}</span>
                      </div>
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

            {testimonials.length > 0 && <QuoteCarousel quotes={testimonials} />}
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
                src="/images/site/joseph-headshot-new.jpg"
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
