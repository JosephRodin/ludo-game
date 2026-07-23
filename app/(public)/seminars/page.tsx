import type { Metadata } from 'next'
import Link from 'next/link'
import prisma from '@/lib/prisma'
import { parseDates, formatCurrency, formatDate, isSeminarUpcoming } from '@/lib/utils'
import PhotoSlot from '@/components/ui/PhotoSlot'
import EmailSignupForm from '@/components/ui/EmailSignupForm'

export const metadata: Metadata = {
  title: 'Workshops & Courses',
  description:
    'Professional training in Trager® work, somatic movement, and neuromuscular bodywork for licensed practitioners across the Pacific Northwest.',
  alternates: { canonical: '/seminars' },
  openGraph: {
    title: 'Workshops & Courses | Joseph Rodin',
    description:
      'Professional training in Trager® work, somatic movement, and neuromuscular bodywork for licensed practitioners across the Pacific Northwest.',
    url: '/seminars',
    type: 'website',
    images: [{ url: '/og-image.jpg', width: 1200, height: 630, alt: 'Joseph Rodin Workshops & Courses' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Workshops & Courses | Joseph Rodin',
    description:
      'Professional training in Trager® work, somatic movement, and neuromuscular bodywork for licensed practitioners across the Pacific Northwest.',
    images: ['/og-image.jpg'],
  },
}

type SeminarWithRelations = {
  id: string
  slug: string
  title: string
  level: string | null
  location: string
  instructor: { name: string } | null
  aboutCourse: string | null
  priceFrom: number | null
  priceTo: number | null
  coverImageUrl: string | null
  datesJson: string
}

type VideoTestimonial = {
  id: string
  quote: string
  name: string
  title: string | null
}

async function getSeminars(category?: string) {
  const where: Record<string, unknown> = { status: 'published' }
  if (category && category !== 'all') {
    where.category = category
  }
  return prisma.seminar.findMany({
    where,
    orderBy: { createdAt: 'asc' },
    include: {
      ticketOptions: { orderBy: { sortOrder: 'asc' } },
      _count: { select: { registrations: true } },
      instructor: true,
    },
  })
}

const filters = [
  { key: 'all', label: 'All Workshops' },
  { key: 'trager', label: 'Trager® Certification' },
  { key: 'somatic', label: 'Somatic / Movement' },
]

export default async function SeminarsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>
}) {
  const params = await searchParams
  const category = params.category ?? 'all'
  const [seminars, instructors, siteSettings, videoTestimonials] = await Promise.all([
    getSeminars(category),
    prisma.instructor.findMany({ orderBy: { sortOrder: 'asc' } }),
    prisma.siteSettings.upsert({ where: { id: 'singleton' }, update: {}, create: { id: 'singleton' } }),
    prisma.testimonial.findMany({ where: { active: true }, orderBy: { sortOrder: 'asc' }, take: 3 }),
  ])

  const upcomingSeminars = seminars.filter((s) => isSeminarUpcoming(s.datesJson))
  const pastSeminars = seminars.filter((s) => !isSeminarUpcoming(s.datesJson))

  return (
    <>
      {/* Hero — do not modify (video background, title, subtitle, description) */}
      <section className="hero-ocean seminars-ocean-hero" aria-label="Seminars and courses introduction">
        <div style={{ position: 'absolute', inset: 0, zIndex: -3 }}>
          {siteSettings.heroVideoUrl ? (
            <PhotoSlot label="Seminar/workshop hero background video" src={siteSettings.heroVideoUrl} isVideo />
          ) : (
            <PhotoSlot
              label="Seminar/workshop hero, group training in progress"
              src="/images/site/trager-bodywork.jpg"
            />
          )}
        </div>
        <div className="hero-ocean-content seminar-ocean-content reveal">
          <div className="ocean-kicker">Professional Training</div>
          <h1 className="seminar-ocean-title" aria-label="Seminars and Courses">
            <span style={{ '--i': 0 } as React.CSSProperties}>Seminars</span>
            <em style={{ '--i': 1 } as React.CSSProperties}>&amp;</em>
            <span style={{ '--i': 2 } as React.CSSProperties}>Courses</span>
          </h1>
          <div className="ocean-credentials">Trager® · Somatic Movement · Neuromuscular Bodywork</div>
          <p className="seminar-ocean-lead">
            Hands-on training in Trager® work, somatic movement, and neuromuscular bodywork for
            licensed practitioners across the Pacific Northwest and beyond.
          </p>
        </div>
        <div className="ocean-wave-line one" aria-hidden="true" />
        <div className="ocean-wave-line two" aria-hidden="true" />
        <a className="hero-scroll-cue" href="#seminar-catalog" aria-label="Scroll to seminar catalog">
          <span />
        </a>
      </section>

      {/* Filter buttons — relocated out of the hero into their own band */}
      <section className="workshop-filter-band" aria-label="Workshop categories">
        <div className="workshop-filter-buttons">
          {filters.map((f) => (
            <Link
              key={f.key}
              href={f.key === 'all' ? '/seminars' : `/seminars?category=${f.key}`}
              className={`workshop-filter-btn${category === f.key ? ' active' : ''}`}
            >
              {f.label}
            </Link>
          ))}
        </div>
      </section>

      {/* Catalog */}
      <section className="section" id="seminar-catalog">
        <div className="section-inner">
          <div className="section-head reveal">
            <div className="head-copy">
              <p className="eyebrow">Upcoming Workshops</p>
              <h2>Open for registration.</h2>
            </div>
            <p>
              Designed for licensed practitioners and movement educators who want grounded,
              hands-on study with clear clinical relevance.
            </p>
          </div>

          {seminars.length === 0 ? (
            <p style={{ fontSize: '15px' }}>No workshops found in this category.</p>
          ) : upcomingSeminars.length === 0 ? (
            <p style={{ fontSize: '15px' }}>
              No upcoming workshops in this category right now. Check back soon.
            </p>
          ) : (
            <div className="workshop-list">
              {upcomingSeminars.map((seminar) => (
                <WorkshopCard key={seminar.id} seminar={seminar} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Past workshops */}
      {pastSeminars.length > 0 && (
        <div className="section-bg">
          <section className="section">
            <div className="section-inner">
              <div className="section-head reveal">
                <div className="head-copy">
                  <p className="eyebrow">Past Workshops</p>
                  <h2>Recently completed.</h2>
                </div>
              </div>
              <div className="workshop-list">
                {pastSeminars.map((seminar) => (
                  <WorkshopCard key={seminar.id} seminar={seminar} />
                ))}
              </div>
            </div>
          </section>
        </div>
      )}

      {/* Instructors — unchanged */}
      <section className="section">
        <div className="section-inner">
          <div className="section-head reveal">
            <div className="head-copy">
              <p className="eyebrow">Our Instructors</p>
              <h2>
                Expert practitioners.
                <br />
                Real-world experience.
              </h2>
            </div>
            <p>Each instructor brings clinical depth, embodied practice, and teaching experience into the room.</p>
          </div>
          <div className="home-instructor-grid">
            {instructors.map((inst) => (
              <InstructorCard key={inst.id} inst={inst} />
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="section-inner">
          <div className="cta-band reveal">
            <div>
              <h2>Ready to choose a course?</h2>
              <p>
                Have a question about workshops or certification pathways? Send a message and
                Joseph will be in touch.
              </p>
            </div>
            <Link href="/contact" className="btn secondary">
              Ask About Workshops
            </Link>
          </div>
        </div>
      </section>

      {/* Video testimonials */}
      <section className="section">
        <div className="section-inner">
          <div className="section-head reveal">
            <div className="head-copy">
              <p className="eyebrow">What Students Are Saying</p>
              <h2>Hear from practitioners.</h2>
            </div>
            <p>Real stories from licensed practitioners who&apos;ve trained with Joseph.</p>
          </div>
          {videoTestimonials.length > 0 && (
            <div className="video-grid">
              {videoTestimonials.map((t) => (
                <VideoTestimonialCard key={t.id} testimonial={t} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Stay in the loop — email signup */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="section-inner">
          <div className="signup-card reveal">
            <div className="signup-text">
              <p className="eyebrow">Stay in the Loop</p>
              <h2>Add me to your list.</h2>
              <p>
                Get notified when new workshops open for registration — no spam, just dates as
                they&apos;re scheduled.
              </p>
            </div>
            <EmailSignupForm />
          </div>
        </div>
      </section>
    </>
  )
}

function WorkshopCard({ seminar }: { seminar: SeminarWithRelations }) {
  const dates = parseDates(seminar.datesJson)
  const dateDisplay = dates.map((d) => `${formatDate(d.start)}${d.end !== d.start ? `–${formatDate(d.end)}` : ''}`).join(' & ')
  return (
    <Link href={`/seminars/${seminar.slug}`} className="w-row reveal">
      <div className="w-thumb">
        <PhotoSlot label={`${seminar.title} workshop`} src={seminar.coverImageUrl ?? undefined} />
        <span className="w-badge">{seminar.level || 'Open'}</span>
      </div>
      <div className="w-body">
        {dateDisplay && <div className="w-date">{dateDisplay}</div>}
        <h3 className="w-title">{seminar.title}</h3>
        <div className="w-meta">
          <span>📍 {seminar.location}</span>
          <span>👤 {seminar.instructor?.name ?? 'TBD'}</span>
        </div>
        {seminar.aboutCourse && <p className="w-excerpt">{seminar.aboutCourse}</p>}
        <div className="w-side">
          <div className="w-price">
            From {formatCurrency(seminar.priceFrom ?? 0)}
            <span>Up to {formatCurrency(seminar.priceTo ?? 0)}</span>
          </div>
          <span className="w-cta">View Details</span>
        </div>
      </div>
    </Link>
  )
}

function VideoTestimonialCard({ testimonial }: { testimonial: VideoTestimonial }) {
  return (
    <div className="video-card">
      <div className="video-thumb">
        <PhotoSlot label={`Video testimonial from ${testimonial.name}`} />
        <div className="play-btn" aria-hidden="true">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="#194C46">
            <path d="M8 5v14l11-7-11-7Z" />
          </svg>
        </div>
        <span className="video-duration">Video</span>
      </div>
      <div className="video-body">
        <h3 className="video-title">&quot;{testimonial.quote}&quot;</h3>
        <div className="video-meta">
          {testimonial.name}
          {testimonial.title ? ` · ${testimonial.title}` : ''}
        </div>
      </div>
    </div>
  )
}

function InstructorCard({
  inst,
}: {
  inst: { id: string; name: string; photoUrl: string | null; credentials: string | null; bio: string | null }
}) {
  const initials = inst.name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
  return (
    <article className="home-instructor-card reveal">
      <div className="instructor-photo">
        {inst.photoUrl ? <PhotoSlot label={inst.name} src={inst.photoUrl} /> : initials}
      </div>
      <div>
        <h3>{inst.name}</h3>
        {inst.credentials && <p className="role">{inst.credentials}</p>}
        {inst.bio && <p>{inst.bio}</p>}
      </div>
    </article>
  )
}
