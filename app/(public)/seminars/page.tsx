import type { Metadata } from 'next'
import Link from 'next/link'
import prisma from '@/lib/prisma'
import { parseDates, formatCurrency, formatDate, isSeminarUpcoming } from '@/lib/utils'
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
  { key: 'all', label: 'All Seminars' },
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
  const [seminars, instructors, siteSettings] = await Promise.all([
    getSeminars(category),
    prisma.instructor.findMany({ orderBy: { sortOrder: 'asc' } }),
    prisma.siteSettings.upsert({ where: { id: 'singleton' }, update: {}, create: { id: 'singleton' } }),
  ])

  const upcomingSeminars = seminars.filter((s) => isSeminarUpcoming(s.datesJson))
  const pastSeminars = seminars.filter((s) => !isSeminarUpcoming(s.datesJson))

  return (
    <>
      {/* Hero */}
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
          <nav className="ocean-service-nav seminar-anchor-nav" aria-label="Seminar categories">
            {filters.map((f, i) => (
              <span key={f.key} style={{ display: 'contents' }}>
                <Link
                  href={f.key === 'all' ? '/seminars' : `/seminars?category=${f.key}`}
                  className={category === f.key ? 'active' : ''}
                >
                  {f.label}
                </Link>
                {i < filters.length - 1 && <span aria-hidden="true">|</span>}
              </span>
            ))}
          </nav>
        </div>
        <div className="ocean-wave-line one" aria-hidden="true" />
        <div className="ocean-wave-line two" aria-hidden="true" />
        <a className="hero-scroll-cue" href="#seminar-catalog" aria-label="Scroll to seminar catalog">
          <span />
        </a>
      </section>

      {/* Catalog */}
      <section className="section" id="seminar-catalog">
        <div className="section-inner">
          <div className="section-head reveal">
            <div className="head-copy">
              <p className="eyebrow">Upcoming Seminars</p>
              <h2>Open for registration.</h2>
            </div>
            <p>
              Designed for licensed practitioners and movement educators who want grounded,
              hands-on study with clear clinical relevance.
            </p>
          </div>

          {seminars.length === 0 ? (
            <p style={{ fontSize: '15px' }}>No seminars found in this category.</p>
          ) : upcomingSeminars.length === 0 ? (
            <p style={{ fontSize: '15px' }}>
              No upcoming seminars in this category right now. Check back soon.
            </p>
          ) : (
            <>
              <FeaturedSeminar seminar={upcomingSeminars[0]} />
              {upcomingSeminars.length > 1 && (
                <div className="home-course-grid" style={{ marginTop: '24px' }}>
                  {upcomingSeminars.slice(1).map((seminar) => (
                    <CourseCard key={seminar.id} seminar={seminar} />
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {/* Past seminars */}
      {pastSeminars.length > 0 && (
        <div className="section-bg">
          <section className="section">
            <div className="section-inner">
              <div className="section-head reveal">
                <div className="head-copy">
                  <p className="eyebrow">Past Seminars</p>
                  <h2>Recently completed.</h2>
                </div>
              </div>
              <div className="home-course-grid">
                {pastSeminars.map((seminar) => (
                  <CourseCard key={seminar.id} seminar={seminar} />
                ))}
              </div>
            </div>
          </section>
        </div>
      )}

      {/* Instructors */}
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
                Have a question about seminars or certification pathways? Send a message and
                Joseph will be in touch.
              </p>
            </div>
            <Link href="/contact" className="btn secondary">
              Ask About Seminars
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}

function FeaturedSeminar({ seminar }: { seminar: SeminarWithRelations }) {
  const dates = parseDates(seminar.datesJson)
  const dateDisplay = dates.map((d) => `${formatDate(d.start)}${d.end !== d.start ? `–${formatDate(d.end)}` : ''}`).join(' & ')
  return (
    <article className="home-feature-course reveal" data-tilt>
      <div className="home-feature-media">
        <PhotoSlot label={`${seminar.title} seminar`} src={seminar.coverImageUrl ?? undefined} />
        <span className="course-level-pill">{seminar.level || 'Open Registration'}</span>
      </div>
      <div className="home-feature-content">
        <div className="meta-row">
          {dateDisplay && <span className="meta">{dateDisplay}</span>}
          <span className="meta">📍 {seminar.location}</span>
          <span className="meta">👤 {seminar.instructor?.name ?? 'TBD'}</span>
        </div>
        <h3>{seminar.title}</h3>
        {seminar.aboutCourse && <p>{seminar.aboutCourse}</p>}
        <div className="course-actions">
          <p className="price">
            From {formatCurrency(seminar.priceFrom ?? 0)} – {formatCurrency(seminar.priceTo ?? 0)}
          </p>
          <Link href={`/seminars/${seminar.slug}`} className="btn">
            View Details
          </Link>
        </div>
      </div>
    </article>
  )
}

function CourseCard({ seminar }: { seminar: SeminarWithRelations }) {
  const dates = parseDates(seminar.datesJson)
  const dateDisplay = dates.map((d) => `${formatDate(d.start)}${d.end !== d.start ? `–${formatDate(d.end)}` : ''}`).join(' & ')
  return (
    <article className="home-course-card reveal" data-tilt>
      <div className="home-course-image">
        <PhotoSlot label={`${seminar.title} seminar`} src={seminar.coverImageUrl ?? undefined} />
        {seminar.level && <span>{seminar.level}</span>}
      </div>
      <div className="home-course-body">
        <div className="mini-meta">{dateDisplay}</div>
        <h3>{seminar.title}</h3>
        <p className="location">
          📍 {seminar.location} · 👤 {seminar.instructor?.name ?? 'TBD'}
        </p>
        {seminar.aboutCourse && <p>{seminar.aboutCourse}</p>}
        <div className="card-foot">
          <strong>
            From {formatCurrency(seminar.priceFrom ?? 0)} – {formatCurrency(seminar.priceTo ?? 0)}
          </strong>
          <Link href={`/seminars/${seminar.slug}`} className="text-link">
            View Details <span>→</span>
          </Link>
        </div>
      </div>
    </article>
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
