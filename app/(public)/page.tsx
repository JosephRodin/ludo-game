import type { Metadata } from 'next'
import Link from 'next/link'
import prisma from '@/lib/prisma'
import { parseDates, formatCurrency } from '@/lib/utils'
import PhotoSlot from '@/components/ui/PhotoSlot'

export const metadata: Metadata = {
  title: 'Joseph Rodin — LMHC, LMT | Living in Mindfulness',
  description:
    'Integrative psychotherapy, somatic manual therapy, and professional seminar training in Seattle, WA.',
  alternates: { canonical: '/' },
  openGraph: {
    title: 'Joseph Rodin — LMHC, LMT | Living in Mindfulness',
    description:
      'Integrative psychotherapy, somatic manual therapy, and professional seminar training in Seattle, WA.',
    url: '/',
    type: 'website',
    images: [{ url: '/og-image.jpg', width: 1200, height: 630, alt: 'Joseph Rodin — LMHC, LMT' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Joseph Rodin — LMHC, LMT | Living in Mindfulness',
    description:
      'Integrative psychotherapy, somatic manual therapy, and professional seminar training in Seattle, WA.',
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
  const [seminars, siteSettings, testimonials] = await Promise.all([
    getUpcomingSeminars(),
    prisma.siteSettings.upsert({ where: { id: 'singleton' }, update: {}, create: { id: 'singleton' } }),
    prisma.testimonial.findMany({ where: { active: true }, orderBy: { sortOrder: 'asc' } }),
  ])

  return (
    <>
      {/* Hero */}
      <section
        style={{
          height: '100vh',
          minHeight: '640px',
          background: '#F1E7D6',
          display: 'flex',
          alignItems: 'center',
          padding: '0 10vw',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Background video (falls back to a photo if no hero video is configured) */}
        <div style={{ position: 'absolute', inset: 0, zIndex: 0 }}>
          {siteSettings.heroVideoUrl ? (
            <PhotoSlot
              label="Hero background video — Joseph teaching"
              src={siteSettings.heroVideoUrl}
              isVideo
            />
          ) : (
            <PhotoSlot
              label="Hero lifestyle image — Joseph teaching or a bodywork setting"
              src="/images/site/trager-bodywork.jpg"
            />
          )}
        </div>
        {/* Overlay */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            zIndex: 1,
            background:
              'linear-gradient(100deg, rgba(241,231,214,0.95) 38%, rgba(241,231,214,0.6) 70%, rgba(241,231,214,0.2) 100%)',
          }}
        />
        {/* Radial accent */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            zIndex: 1,
            background:
              'radial-gradient(ellipse at 72% 50%, rgba(41,122,120,0.18) 0%, transparent 65%)',
          }}
        />

        <div style={{ position: 'relative', zIndex: 2, maxWidth: '640px' }}>
          <p
            style={{
              fontSize: '11px',
              letterSpacing: '0.2em',
              textTransform: 'uppercase',
              color: '#435744',
              marginBottom: '24px',
            }}
          >
            Seattle, Washington · Psychotherapy · Seminars · Manual Therapy
          </p>
          <h1
            style={{
              fontFamily: '"Cormorant Garamond", serif',
              fontSize: 'clamp(52px, 6vw, 88px)',
              fontWeight: 300,
              lineHeight: 1.05,
              color: '#1E1E1E',
              marginBottom: '28px',
            }}
          >
            Living in
            <br />
            <em style={{ fontStyle: 'italic', color: '#1E5F5F' }}>Mindfulness.</em>
          </h1>
          <p
            style={{
              fontSize: '16px',
              color: '#53616B',
              lineHeight: 1.75,
              maxWidth: '440px',
              marginBottom: '44px',
            }}
          >
            Joseph Rodin offers integrative psychotherapy, somatic manual therapy, and
            professional training seminars — grounded in the belief that healing happens when
            mind and body work in harmony.
          </p>
          <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
            <Link
              href="/seminars"
              style={{
                background: '#1E5F5F',
                color: '#FDFAF6',
                border: 'none',
                padding: '14px 32px',
                fontFamily: 'Montserrat, sans-serif',
                fontSize: '12px',
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                cursor: 'pointer',
                textDecoration: 'none',
                display: 'inline-block',
              }}
            >
              Explore Seminars
            </Link>
            <Link
              href="/about"
              style={{
                background: 'transparent',
                color: '#1E5F5F',
                border: '1px solid rgba(61,72,82,0.35)',
                padding: '14px 32px',
                fontFamily: 'Montserrat, sans-serif',
                fontSize: '12px',
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                cursor: 'pointer',
                textDecoration: 'none',
                display: 'inline-block',
              }}
            >
              Work With Joseph
            </Link>
          </div>
        </div>

        {/* Scroll indicator */}
        <div
          style={{
            position: 'absolute',
            bottom: '40px',
            left: '50%',
            transform: 'translateX(-50%)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '8px',
            color: 'rgba(61,72,82,0.45)',
            fontSize: '10px',
            letterSpacing: '0.15em',
            textTransform: 'uppercase',
            zIndex: 2,
          }}
        >
          <div
            style={{
              width: '1px',
              height: '40px',
              background: 'linear-gradient(to bottom, rgba(61,72,82,0.4), transparent)',
            }}
          />
          <span>Scroll</span>
        </div>
      </section>

      {/* Three Paths */}
      <section style={{ padding: '100px 10vw', background: '#F5EDE0' }}>
        <p className="section-label">Three Paths to Practice</p>
        <h2
          style={{
            fontFamily: '"Cormorant Garamond", serif',
            fontSize: 'clamp(36px, 4vw, 52px)',
            fontWeight: 400,
            lineHeight: 1.15,
            color: '#1E1E1E',
            marginBottom: '12px',
          }}
        >
          Where would you like
          <br />
          to <em style={{ fontStyle: 'italic', color: '#5a755c' }}>begin</em>?
        </h2>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '2px',
            marginTop: '56px',
          }}
          className="paths-grid"
        >
          <PathCard
            number="01"
            icon="🧠"
            title="Psychotherapy"
            description="Individual and group therapy grounded in somatic awareness, trauma-informed care, and relational depth. Available in-person in Seattle and via telehealth."
            linkLabel="Learn More"
            href="/psychotherapy"
          />
          <PathCard
            number="02"
            icon="📚"
            title="Seminars"
            description="Professional training in Trager® work, somatic movement, and neuromuscular bodywork for massage therapists, physical therapists, and movement educators."
            linkLabel="Browse Courses"
            href="/seminars"
          />
          <PathCard
            number="03"
            icon="🤲"
            title="Manual Therapy"
            description="Structural Manual Therapy (SMT) sessions combining skilled touch with movement re-education to address chronic pain, tension, and structural imbalance."
            linkLabel="Book a Session"
            href="/manual-therapy"
          />
        </div>
      </section>

      {/* Upcoming Seminars Preview */}
      <section
        style={{
          background: '#F1E7D6',
          padding: '100px 10vw',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            marginBottom: '56px',
            flexWrap: 'wrap',
            gap: '24px',
          }}
        >
          <div>
            <p
              style={{
                fontSize: '10px',
                letterSpacing: '0.2em',
                textTransform: 'uppercase',
                color: '#435744',
                marginBottom: '16px',
              }}
            >
              Upcoming Seminars
            </p>
            <h2
              style={{
                fontFamily: '"Cormorant Garamond", serif',
                fontSize: 'clamp(36px, 4vw, 52px)',
                fontWeight: 400,
                lineHeight: 1.15,
                color: '#1E1E1E',
                marginBottom: '12px',
              }}
            >
              Bodywork in
              <br />
              <em style={{ fontStyle: 'italic', color: '#1E5F5F' }}>Motion.</em>
            </h2>
            <p style={{ fontSize: '15px', color: '#53616B', maxWidth: '520px', lineHeight: 1.75 }}>
              Professional development for hands-on and movement practitioners. CE credits
              available.
            </p>
          </div>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr 1fr',
            gap: '24px',
          }}
          className="seminar-preview-grid"
        >
          {seminars.map((seminar) => {
            const dates = parseDates(seminar.datesJson)
            const dateDisplay = dates[0]
              ? `${dates[0].start}${dates.length > 1 ? ` & ${dates[dates.length - 1].end}` : ''}`
              : ''
            return (
              <div
                key={seminar.id}
                style={{
                  background: '#FDFAF6',
                  border: '1px solid #C8BDA5',
                  overflow: 'hidden',
                }}
              >
                <div style={{ height: '180px', position: 'relative' }}>
                  <PhotoSlot
                    label={`${seminar.title} workshop`}
                    style={{ position: 'absolute', inset: 0 }}
                    src={seminar.coverImageUrl ?? undefined}
                  />
                </div>
                <div style={{ padding: '24px 28px 28px' }}>
                  <p
                    style={{
                      fontSize: '11px',
                      letterSpacing: '0.12em',
                      textTransform: 'uppercase',
                      color: '#5a755c',
                      marginBottom: '14px',
                    }}
                  >
                    {dateDisplay}
                  </p>
                  <h3
                    style={{
                      fontFamily: '"Cormorant Garamond", serif',
                      fontSize: '22px',
                      fontWeight: 400,
                      color: '#1E1E1E',
                      marginBottom: '10px',
                      lineHeight: 1.3,
                    }}
                  >
                    {seminar.title}
                  </h3>
                  <p style={{ fontSize: '12px', color: '#53616B', marginBottom: '16px' }}>
                    📍 {seminar.location}
                  </p>
                  <p style={{ fontSize: '13px', color: '#53616B', marginBottom: '20px' }}>
                    From{' '}
                    <strong style={{ color: '#1E5F5F' }}>
                      {formatCurrency(seminar.priceFrom ?? 0)}
                    </strong>{' '}
                    · Up to {formatCurrency(seminar.priceTo ?? 0)}
                  </p>
                  <Link
                    href={`/seminars/${seminar.slug}`}
                    style={{
                      fontSize: '11px',
                      letterSpacing: '0.1em',
                      textTransform: 'uppercase',
                      color: '#1E5F5F',
                      background: 'none',
                      border: '1px solid #C8BDA5',
                      padding: '9px 18px',
                      cursor: 'pointer',
                      textDecoration: 'none',
                      display: 'inline-block',
                      fontFamily: 'Montserrat, sans-serif',
                    }}
                  >
                    View Details →
                  </Link>
                </div>
              </div>
            )
          })}
        </div>

        <div style={{ textAlign: 'center', marginTop: '48px' }}>
          <Link
            href="/seminars"
            style={{
              background: '#FDFAF6',
              color: '#1E5F5F',
              border: 'none',
              padding: '14px 32px',
              fontFamily: 'Montserrat, sans-serif',
              fontSize: '12px',
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              cursor: 'pointer',
              textDecoration: 'none',
              display: 'inline-block',
            }}
          >
            View All Upcoming Seminars →
          </Link>
        </div>
      </section>

      {/* About Strip */}
      <div
        style={{ display: 'grid', gridTemplateColumns: '1fr 1fr' }}
        className="about-strip-grid"
      >
        <div
          style={{
            background: '#F5EDE0',
            minHeight: '420px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          <PhotoSlot
            label="Joseph Rodin, LMHC LMT — practitioner at work"
            style={{ position: 'absolute', inset: 0, height: '100%' }}
            src="/images/site/joseph-headshot.jpeg"
          />
          <div
            style={{
              position: 'absolute',
              bottom: '32px',
              left: '32px',
              background: '#FDFAF6',
              padding: '16px 20px',
              zIndex: 1,
            }}
          >
            <div
              style={{
                fontFamily: '"Cormorant Garamond", serif',
                fontSize: '18px',
                fontWeight: 500,
                color: '#1E1E1E',
              }}
            >
              Joseph Rodin
            </div>
            <div style={{ fontSize: '11px', color: '#53616B' }}>
              LMHC · LMT · Trager® Instructor
            </div>
          </div>
        </div>
        <div
          style={{
            background: '#FDFAF6',
            padding: '72px 56px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
          }}
          className="about-content"
        >
          <p className="section-label">About Joseph</p>
          <h2
            style={{
              fontFamily: '"Cormorant Garamond", serif',
              fontSize: '38px',
              fontWeight: 400,
              lineHeight: 1.2,
              color: '#1E1E1E',
              marginBottom: '24px',
            }}
          >
            Integrative practice rooted in more than three decades of embodied experience.
          </h2>
          <p
            style={{
              fontSize: '15px',
              color: '#53616B',
              lineHeight: 1.8,
              marginBottom: '16px',
            }}
          >
            Founded on the principle that true healing happens when mind and body work in
            harmony, Joseph's practice draws on decades of somatic experience, psychotherapy,
            and bodywork education.
          </p>
          <p style={{ fontSize: '15px', color: '#53616B', lineHeight: 1.8, marginBottom: '28px' }}>
            He has trained hundreds of practitioners through his seminars and continues to work
            one-on-one with clients in both his therapy and manual therapy practices.
          </p>
          <Link href="/about" className="btn-teal" style={{ width: 'fit-content' }}>
            Learn Joseph's Story
          </Link>
        </div>
      </div>

      {/* Brand quote divider */}
      <div
        style={{
          textAlign: 'center',
          padding: '32px 10vw',
          fontFamily: '"Cormorant Garamond", serif',
          fontSize: '19px',
          fontStyle: 'italic',
          color: '#53616B',
          borderTop: '1px solid #C8BDA5',
          borderBottom: '1px solid #C8BDA5',
          background: '#FDFAF6',
        }}
      >
        "Healing happens when we bring mindful attention to the wisdom of the body."
      </div>

      {/* Testimonials */}
      <section style={{ background: '#EAE0C8', padding: '100px 10vw' }}>
        <p className="section-label">Student Voices</p>
        <h2
          style={{
            fontFamily: '"Cormorant Garamond", serif',
            fontSize: 'clamp(36px, 4vw, 52px)',
            fontWeight: 400,
            lineHeight: 1.15,
            color: '#1E1E1E',
            marginBottom: '12px',
          }}
        >
          What practitioners
          <br />
          <em style={{ fontStyle: 'italic', color: '#5a755c' }}>say</em>.
        </h2>
        {testimonials.length > 0 && (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr 1fr',
              gap: '24px',
              marginTop: '56px',
            }}
            className="testi-grid"
          >
            {testimonials.map((t) => (
              <TestiCard key={t.id} quote={t.quote} author={t.name} role={t.title ?? ''} />
            ))}
          </div>
        )}
      </section>

      <style>{`
        @media (max-width: 1024px) {
          .paths-grid { grid-template-columns: 1fr 1fr !important; }
          .seminar-preview-grid { grid-template-columns: 1fr 1fr !important; }
          .testi-grid { grid-template-columns: 1fr 1fr !important; }
          .about-strip-grid { grid-template-columns: 1fr !important; }
          .about-content { padding: 48px 36px !important; }
        }
        @media (max-width: 768px) {
          .paths-grid { grid-template-columns: 1fr !important; gap: 12px !important; margin-top: 36px !important; }
          .seminar-preview-grid { grid-template-columns: 1fr !important; gap: 16px !important; }
          .testi-grid { grid-template-columns: 1fr !important; gap: 16px !important; }
          .about-content { padding: 40px 24px !important; }
        }
      `}</style>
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
}: {
  number: string
  icon: string
  title: string
  description: string
  linkLabel: string
  href: string
}) {
  return (
    <Link
      href={href}
      style={{
        background: '#FDFAF6',
        padding: '48px 36px',
        position: 'relative',
        border: '1px solid #C8BDA5',
        textDecoration: 'none',
        display: 'block',
        transition: 'transform 0.25s',
      }}
    >
      <span
        style={{
          fontFamily: '"Cormorant Garamond", serif',
          fontSize: '64px',
          fontWeight: 300,
          color: '#C8BDA5',
          lineHeight: 1,
          position: 'absolute',
          top: '24px',
          right: '28px',
        }}
      >
        {number}
      </span>
      <div
        style={{
          width: '40px',
          height: '40px',
          background: '#D8EBD9',
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: '24px',
          fontSize: '18px',
        }}
      >
        {icon}
      </div>
      <h3
        style={{
          fontFamily: '"Cormorant Garamond", serif',
          fontSize: '26px',
          fontWeight: 500,
          color: '#1E1E1E',
          marginBottom: '14px',
        }}
      >
        {title}
      </h3>
      <p style={{ fontSize: '14px', color: '#53616B', lineHeight: 1.7, marginBottom: '28px' }}>
        {description}
      </p>
      <span
        style={{
          fontSize: '11px',
          letterSpacing: '0.12em',
          textTransform: 'uppercase',
          color: '#1E5F5F',
          borderBottom: '1px solid #1E5F5F',
          paddingBottom: '2px',
        }}
      >
        {linkLabel}
      </span>
    </Link>
  )
}

function TestiCard({
  quote,
  author,
  role,
}: {
  quote: string
  author: string
  role: string
}) {
  return (
    <div
      style={{
        background: '#FDFAF6',
        padding: '36px 28px',
        border: '1px solid #C8BDA5',
      }}
    >
      <p
        style={{
          fontFamily: '"Cormorant Garamond", serif',
          fontSize: '18px',
          fontStyle: 'italic',
          fontWeight: 300,
          color: '#3D4852',
          lineHeight: 1.7,
          marginBottom: '24px',
        }}
      >
        "{quote}"
      </p>
      <div style={{ fontSize: '12px', color: '#53616B', letterSpacing: '0.05em' }}>
        <strong
          style={{ color: '#3D4852', display: 'block', fontSize: '13px', marginBottom: '2px' }}
        >
          {author}
        </strong>
        {role}
      </div>
    </div>
  )
}
