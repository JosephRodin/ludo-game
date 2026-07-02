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

const heroLinkStyle: React.CSSProperties = {
  color: '#FFFFFF',
  fontSize: '13px',
  letterSpacing: '0.15em',
  textTransform: 'uppercase',
  textDecoration: 'none',
  fontFamily: 'Montserrat, sans-serif',
}

const heroDividerStyle: React.CSSProperties = {
  width: '1px',
  height: '14px',
  background: 'rgba(255,255,255,0.5)',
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

  return (
    <>
      {/* Hero */}
      <section
        style={{
          height: '100vh',
          minHeight: '640px',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Background photo */}
        <img
          src="/images/site/hero-ocean.jpg"
          alt="Calm ocean horizon"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            zIndex: 0,
          }}
        />
        {/* Subtle bottom vignette for text legibility */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            zIndex: 1,
            background: 'linear-gradient(180deg, rgba(0,0,0,0) 55%, rgba(0,0,0,0.32) 100%)',
          }}
        />

        {/* Centered content */}
        <div
          style={{
            position: 'relative',
            zIndex: 2,
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center',
            padding: '0 24px',
          }}
        >
          <h1
            style={{
              fontFamily: '"Poppins", "Montserrat", sans-serif',
              fontSize: 'clamp(48px, 8vw, 96px)',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '-0.01em',
              lineHeight: 0.95,
              color: '#FFFFFF',
              margin: 0,
              textShadow: '0 2px 24px rgba(0,0,0,0.18)',
            }}
          >
            Joseph Rodin
          </h1>
          <p
            style={{
              fontFamily: 'Montserrat, sans-serif',
              fontSize: 'clamp(13px, 1.6vw, 18px)',
              fontWeight: 300,
              letterSpacing: '0.35em',
              color: 'rgba(255,255,255,0.88)',
              textTransform: 'uppercase',
              marginTop: '18px',
              marginBottom: '40px',
            }}
          >
            LMHC · LMT
          </p>
          <nav
            aria-label="Primary services"
            style={{ display: 'flex', alignItems: 'center', gap: '20px', flexWrap: 'wrap', justifyContent: 'center' }}
          >
            <Link href="/psychotherapy" style={heroLinkStyle}>
              Psychotherapy
            </Link>
            <span style={heroDividerStyle} aria-hidden="true" />
            <Link href="/seminars" style={heroLinkStyle}>
              Seminars
            </Link>
            <span style={heroDividerStyle} aria-hidden="true" />
            <Link href="/manual-therapy" style={heroLinkStyle}>
              Manual Therapy
            </Link>
          </nav>
        </div>
      </section>

      {/* Three Paths */}
      <section style={{ padding: '100px 10vw', background: '#F5F0E8' }}>
        <p className="section-label">Three Paths to Practice</p>
        <h2
          style={{
            fontFamily: '"Cormorant Garamond", serif',
            fontSize: 'clamp(36px, 4vw, 52px)',
            fontWeight: 400,
            lineHeight: 1.15,
            color: '#2C6E6A',
            marginBottom: '12px',
          }}
        >
          Where would you like
          <br />
          to <em style={{ fontStyle: 'italic', color: '#2C6E6A' }}>begin</em>?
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
          background: '#F5F0E8',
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
                color: '#2C6E6A',
                marginBottom: '12px',
              }}
            >
              Bodywork in
              <br />
              <em style={{ fontStyle: 'italic', color: '#2C6E6A' }}>Motion.</em>
            </h2>
            <p style={{ fontSize: '15px', color: '#333333', maxWidth: '520px', lineHeight: 1.75 }}>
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
                      color: '#2C6E6A',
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
                      color: '#2C6E6A',
                      marginBottom: '10px',
                      lineHeight: 1.3,
                    }}
                  >
                    {seminar.title}
                  </h3>
                  <p style={{ fontSize: '12px', color: '#333333', marginBottom: '16px' }}>
                    📍 {seminar.location}
                  </p>
                  <p style={{ fontSize: '13px', color: '#333333', marginBottom: '20px' }}>
                    From{' '}
                    <strong style={{ color: '#2C6E6A' }}>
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
                      color: '#2C6E6A',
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
              background: '#2C6E6A',
              color: '#FFFFFF',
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
            background: '#F5F0E8',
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
            <div style={{ fontSize: '11px', color: '#333333' }}>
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
              color: '#2C6E6A',
              marginBottom: '24px',
            }}
          >
            Integrative practice rooted in more than three decades of embodied experience.
          </h2>
          <p
            style={{
              fontSize: '15px',
              color: '#333333',
              lineHeight: 1.8,
              marginBottom: '16px',
            }}
          >
            Founded on the principle that true healing happens when mind and body work in
            harmony, Joseph's practice draws on decades of somatic experience, psychotherapy,
            and bodywork education.
          </p>
          <p style={{ fontSize: '15px', color: '#333333', lineHeight: 1.8, marginBottom: '28px' }}>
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
          color: '#333333',
          borderTop: '1px solid #C8BDA5',
          borderBottom: '1px solid #C8BDA5',
          background: '#FDFAF6',
        }}
      >
        "Healing happens when we bring mindful attention to the wisdom of the body."
      </div>

      {/* Testimonials */}
      <section style={{ background: '#F5F0E8', padding: '100px 10vw' }}>
        <p className="section-label">Student Voices</p>
        <h2
          style={{
            fontFamily: '"Cormorant Garamond", serif',
            fontSize: 'clamp(36px, 4vw, 52px)',
            fontWeight: 400,
            lineHeight: 1.15,
            color: '#2C6E6A',
            marginBottom: '12px',
          }}
        >
          What practitioners
          <br />
          <em style={{ fontStyle: 'italic', color: '#2C6E6A' }}>say</em>.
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
          color: '#2C6E6A',
          marginBottom: '14px',
        }}
      >
        {title}
      </h3>
      <p style={{ fontSize: '14px', color: '#333333', lineHeight: 1.7, marginBottom: '28px' }}>
        {description}
      </p>
      <span
        style={{
          fontSize: '11px',
          letterSpacing: '0.12em',
          textTransform: 'uppercase',
          color: '#2C6E6A',
          borderBottom: '1px solid #2C6E6A',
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
      <div style={{ fontSize: '12px', color: '#333333', letterSpacing: '0.05em' }}>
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
