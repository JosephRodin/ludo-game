import type { Metadata } from 'next'
import Link from 'next/link'
import prisma from '@/lib/prisma'
import { parseDates, formatCurrency, formatDate, isSeminarUpcoming } from '@/lib/utils'
import PhotoSlot from '@/components/ui/PhotoSlot'
import HeroVideoWithSound from '@/components/ui/HeroVideoWithSound'
import EmailSignupForm from '@/components/ui/EmailSignupForm'
import VideoTestimonialCard from '@/components/ui/VideoTestimonialCard'

export const metadata: Metadata = {
  title: 'Workshops & Courses',
  description:
    'Professional training in Trager® work, somatic movement, and neuromuscular bodywork for licensed practitioners across the Pacific Northwest.',
  alternates: { canonical: '/workshops' },
  openGraph: {
    title: 'Workshops & Courses | Joseph Rodin',
    description:
      'Professional training in Trager® work, somatic movement, and neuromuscular bodywork for licensed practitioners across the Pacific Northwest.',
    url: '/workshops',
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

const STUDENT_VIDEOS: StudentVideo[] = [
  { src: `${BLOB_BASE}/benefits-of-trager-certification.mp4`, label: 'Benefits of Trager® Certification' },
  { src: `${BLOB_BASE}/how-trager-transformed-my-massage.mp4`, label: 'How Trager® Transformed My Massage' },
  {
    src: `${BLOB_BASE}/what-inspired-me-to-take-trager-certification-training.mp4`,
    label: 'What Inspired Me to Take Trager® Certification Training',
  },
]

// Second row — testimonials from students of the Introduction to Trager 1-day
// classes (currently the only 1-day format offered).
const MORE_STUDENT_VIDEOS: StudentVideo[] = [
  { src: `${BLOB_BASE}/testimonial-04.mp4`, label: 'Value of the Format?' },
  { src: `${BLOB_BASE}/testimonial-05.mp4`, label: 'Beyond Career Longevity' },
  { src: `${BLOB_BASE}/testimonial-06.mp4`, label: 'Is the Training Supportive?' },
  { src: `${BLOB_BASE}/testimonial-07.mp4`, label: 'Student Testimonial' },
]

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
  const [seminars, instructors, siteSettings] = await Promise.all([
    getSeminars(category),
    prisma.instructor.findMany({ orderBy: { sortOrder: 'asc' } }),
    prisma.siteSettings.upsert({ where: { id: 'singleton' }, update: {}, create: { id: 'singleton' } }),
  ])

  const upcomingSeminars = seminars.filter((s) => isSeminarUpcoming(s.datesJson))
  const pastSeminars = seminars.filter((s) => !isSeminarUpcoming(s.datesJson))

  return (
    <>
      {/* Hero (video background, title, subtitle, description) */}
      <section className="hero-ocean seminars-ocean-hero" aria-label="Workshops and courses introduction">
        {siteSettings.heroVideoUrl ? (
          <HeroVideoWithSound label="Workshop hero background video" src={siteSettings.heroVideoUrl} />
        ) : (
          <div style={{ position: 'absolute', inset: 0, zIndex: -3 }}>
            <PhotoSlot
              label="Workshop hero, group training in progress"
              src="/images/site/trager-bodywork.jpg"
            />
          </div>
        )}
        <div className="hero-ocean-content seminar-ocean-content reveal">
          <div className="ocean-kicker">Professional Training</div>
          <h1 className="seminar-ocean-title" aria-label="Workshops and Courses">
            <span style={{ '--i': 0 } as React.CSSProperties}>Workshops</span>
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
        <a className="hero-scroll-cue" href="#seminar-catalog" aria-label="Scroll to workshop catalog">
          <span />
        </a>
      </section>

      {/* Filter buttons — relocated out of the hero into their own band */}
      <section className="workshop-filter-band" aria-label="Workshop categories">
        <div className="workshop-filter-buttons">
          {filters.map((f) => (
            <Link
              key={f.key}
              href={f.key === 'all' ? '/workshops' : `/workshops?category=${f.key}`}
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

      {/* Instructors — darker beige band, matching Home's section-b slot */}
      <section className="section workshops-instructors-band">
        <div className="section-inner">
          <div className="section-head reveal">
            <div className="head-copy">
              <p className="eyebrow">Collaborators</p>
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
                we will be in touch.
              </p>
            </div>
            <Link href="/contact" className="btn secondary">
              Ask About Workshops
            </Link>
          </div>
        </div>
      </section>

      {/* Video testimonials */}
      <section className="section seminar-testimonials-band">
        <div className="section-inner">
          <div className="section-head reveal">
            <div className="head-copy">
              <p className="eyebrow">What Students Are Saying</p>
              <h2>Here&apos;s what students have to say about attending our workshops.</h2>
            </div>
            <p>Real stories from licensed practitioners who&apos;ve trained with Joseph.</p>
          </div>
          <div className="video-grid">
            {STUDENT_VIDEOS.map((v) => (
              <VideoTestimonialCard key={v.src} src={v.src} poster={posterFor(v.src)} label={v.label} />
            ))}
          </div>
          <div className="video-grid video-grid-4">
            {MORE_STUDENT_VIDEOS.map((v) => (
              <VideoTestimonialCard key={v.src} src={v.src} poster={posterFor(v.src)} label={v.label} />
            ))}
          </div>
        </div>
      </section>

      {/* Stay in the loop — email signup */}
      <section className="section">
        <div className="section-inner">
          <div className="signup-card reveal">
            <div className="signup-text">
              <p className="eyebrow">Stay in the Loop</p>
              <h2>Join the workshop newsletter.</h2>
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
    <Link href={`/workshops/${seminar.slug}`} className="w-row reveal">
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
