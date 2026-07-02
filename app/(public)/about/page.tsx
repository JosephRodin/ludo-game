import type { Metadata } from 'next'
import Link from 'next/link'
import PhotoSlot from '@/components/ui/PhotoSlot'

export const metadata: Metadata = {
  title: 'About Joseph Rodin',
  description:
    'Joseph Rodin, LMHC · LMT · Certified Trager® Practitioner & Instructor — over three decades of integrative practice in Seattle, WA.',
  alternates: { canonical: '/about' },
  openGraph: {
    title: 'About Joseph Rodin | Joseph Rodin',
    description:
      'Joseph Rodin, LMHC · LMT · Certified Trager® Practitioner & Instructor — over three decades of integrative practice in Seattle, WA.',
    url: '/about',
    type: 'website',
    images: [{ url: '/og-image.jpg', width: 1200, height: 630, alt: 'About Joseph Rodin' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'About Joseph Rodin | Joseph Rodin',
    description:
      'Joseph Rodin, LMHC · LMT · Certified Trager® Practitioner & Instructor — over three decades of integrative practice in Seattle, WA.',
    images: ['/og-image.jpg'],
  },
}

export default function AboutPage() {
  return (
    <>
      {/* Page Hero */}
      <section
        style={{
          background: '#F1E7D6',
          padding: '160px 10vw 80px',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <div style={{ position: 'absolute', inset: 0 }}>
          <PhotoSlot
            label="Joseph Rodin portrait or environmental shot for About hero"
            src="/images/site/joseph-headshot.jpeg"
          />
        </div>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'radial-gradient(ellipse at 55% 35%, rgba(41,122,120,0.18) 0%, transparent 68%)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(180deg, rgba(241,231,214,0.72) 60%, rgba(241,231,214,0.92) 100%)',
          }}
        />
        <div style={{ position: 'relative', zIndex: 1 }}>
          <p
            style={{
              fontSize: '10px',
              letterSpacing: '0.25em',
              textTransform: 'uppercase',
              color: '#435744',
              marginBottom: '20px',
            }}
          >
            Living in Mindfulness
          </p>
          <h1
            style={{
              fontFamily: '"Cormorant Garamond", serif',
              fontSize: 'clamp(44px, 5vw, 68px)',
              fontWeight: 300,
              color: '#1E1E1E',
              lineHeight: 1.1,
              marginBottom: '20px',
            }}
          >
            About
            <br />
            <em style={{ fontStyle: 'italic', color: '#1E5F5F' }}>Joseph Rodin</em>
          </h1>
          <p style={{ fontSize: '16px', color: '#53616B', maxWidth: '500px', lineHeight: 1.7 }}>
            LMHC · LMT · Certified Trager® Practitioner & Instructor · Seattle, WA
          </p>
        </div>
      </section>

      {/* Story Section */}
      <div style={{ padding: '80px 10vw', background: '#F5EDE0' }}>
        <div
          style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '80px', alignItems: 'center', marginBottom: '80px' }}
          className="about-story-grid"
        >
          <div>
            <p className="section-label">Our Origin</p>
            <h2
              style={{
                fontFamily: '"Cormorant Garamond", serif',
                fontSize: '40px',
                fontWeight: 400,
                color: '#1E1E1E',
                marginBottom: '24px',
                lineHeight: 1.2,
              }}
            >
              Healing happens when mind and body work in harmony.
            </h2>
            <p style={{ fontSize: '16px', color: '#53616B', lineHeight: 1.85, marginBottom: '18px' }}>
              Joseph Rodin is a Licensed Mental Health Counselor (LMHC) and Licensed Massage
              Therapist (LMT) based in Seattle, Washington. He is a certified Trager®
              practitioner and instructor with more than three decades of integrative practice
              experience.
            </p>
            <p style={{ fontSize: '16px', color: '#53616B', lineHeight: 1.85, marginBottom: '18px' }}>
              His practice was founded on the principle that true healing happens when mind and
              body work in harmony — drawing on decades of experience in somatic practices,
              psychotherapy, and bodywork education, and integrating multiple modalities into one
              cohesive wellness philosophy.
            </p>
            <p style={{ fontSize: '16px', color: '#53616B', lineHeight: 1.85 }}>
              Joseph has trained hundreds of practitioners through his seminars and continues to
              work one-on-one with clients in both his psychotherapy and manual therapy practices.
            </p>
          </div>
          <div
            style={{
              background: '#F5EDE0',
              height: '480px',
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            <PhotoSlot
              label="Joseph Rodin — practitioner at work"
              style={{ position: 'absolute', inset: 0, height: '100%' }}
              src="/images/site/trager-bodywork.jpg"
            />
          </div>
        </div>

        {/* Promise */}
        <div
          style={{
            background: '#FDFAF6',
            borderLeft: '4px solid #1E5F5F',
            padding: '28px 32px',
            marginBottom: '80px',
          }}
        >
          <p
            style={{
              fontSize: '10px',
              letterSpacing: '0.15em',
              textTransform: 'uppercase',
              color: '#1E5F5F',
              marginBottom: '12px',
            }}
          >
            Our Promise
          </p>
          <blockquote
            style={{
              fontFamily: '"Cormorant Garamond", serif',
              fontSize: '22px',
              fontStyle: 'italic',
              fontWeight: 300,
              color: '#3D4852',
              lineHeight: 1.6,
              margin: 0,
            }}
          >
            "We meet you where you are, guide you toward where you want to be, and support you
            in discovering the healing that already lives within you."
          </blockquote>
        </div>
      </div>

      {/* Mission */}
      <section style={{ background: '#EAE0C8', padding: '80px 10vw' }}>
        <p className="section-label">Our Mission</p>
        <h2
          style={{
            fontFamily: '"Cormorant Garamond", serif',
            fontSize: '38px',
            fontWeight: 400,
            color: '#1E1E1E',
            marginBottom: '20px',
            maxWidth: '700px',
          }}
        >
          Guide individuals toward deeper self-awareness and embodied presence.
        </h2>
        <p
          style={{
            fontSize: '16px',
            color: '#53616B',
            lineHeight: 1.85,
            maxWidth: '680px',
          }}
        >
          Through therapeutic practices that honor the body's wisdom, Joseph's work creates
          lasting transformation through mindful, compassionate care — meeting each individual
          with empathy, understanding, and non-judgment.
        </p>
      </section>

      {/* Values */}
      <div style={{ padding: '80px 10vw', background: '#F5EDE0' }}>
        <p className="section-label">Our Values</p>
        <h2
          style={{
            fontFamily: '"Cormorant Garamond", serif',
            fontSize: 'clamp(36px, 4vw, 52px)',
            fontWeight: 400,
            lineHeight: 1.15,
            color: '#1E1E1E',
            marginBottom: '40px',
          }}
        >
          What guides this <em style={{ fontStyle: 'italic', color: '#5a755c' }}>practice</em>.
        </h2>
        <div
          style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '24px' }}
          className="values-grid"
        >
          {values.map((v) => (
            <div
              key={v.name}
              style={{
                background: '#FDFAF6',
                border: '1px solid #C8BDA5',
                padding: '28px 24px',
              }}
            >
              <div
                style={{
                  fontFamily: '"Cormorant Garamond", serif',
                  fontSize: '22px',
                  fontWeight: 500,
                  color: '#1E5F5F',
                  marginBottom: '10px',
                }}
              >
                {v.name}
              </div>
              <p style={{ fontSize: '14px', color: '#53616B', lineHeight: 1.7, margin: 0 }}>
                {v.description}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* CTA */}
      <section
        style={{
          background: '#1E5F5F',
          padding: '72px 10vw',
          textAlign: 'center',
        }}
      >
        <h2
          style={{
            fontFamily: '"Cormorant Garamond", serif',
            fontSize: 'clamp(28px, 3vw, 42px)',
            fontWeight: 300,
            fontStyle: 'italic',
            color: '#FDFAF6',
            marginBottom: '24px',
            lineHeight: 1.3,
          }}
        >
          Ready to begin your healing journey?
        </h2>
        <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link
            href="/contact"
            style={{
              background: '#FDFAF6',
              color: '#1E5F5F',
              padding: '14px 32px',
              fontFamily: 'Montserrat, sans-serif',
              fontSize: '12px',
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              textDecoration: 'none',
              display: 'inline-block',
            }}
          >
            Get in Touch
          </Link>
          <Link
            href="/seminars"
            style={{
              background: 'transparent',
              color: '#FDFAF6',
              border: '1px solid rgba(255,255,255,0.5)',
              padding: '14px 32px',
              fontFamily: 'Montserrat, sans-serif',
              fontSize: '12px',
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              textDecoration: 'none',
              display: 'inline-block',
            }}
          >
            Explore Seminars
          </Link>
        </div>
      </section>

      <style>{`
        @media (max-width: 1024px) {
          .about-story-grid { grid-template-columns: 1fr !important; gap: 40px !important; }
          .values-grid { grid-template-columns: 1fr 1fr !important; }
        }
        @media (max-width: 768px) {
          .about-story-grid { gap: 32px !important; }
          .values-grid { grid-template-columns: 1fr !important; gap: 12px !important; }
        }
      `}</style>
    </>
  )
}

const values = [
  {
    name: 'Mindfulness',
    description:
      'Present-moment awareness as the foundation for all healing work — in the therapy room, on the table, and in the teaching space.',
  },
  {
    name: 'Excellence',
    description:
      'Continuous learning and mastery in respective disciplines, bringing the deepest available knowledge to each client and student.',
  },
  {
    name: 'Compassion',
    description:
      'Meeting each individual with empathy, understanding, and non-judgment — wherever they are in their healing journey.',
  },
  {
    name: 'Connection',
    description:
      'Building genuine therapeutic relationships built on trust — the foundation from which all real change becomes possible.',
  },
  {
    name: 'Integrity',
    description:
      'Maintaining the highest ethical standards in therapeutic practice, with transparency and accountability at every step.',
  },
  {
    name: 'Transformation',
    description:
      'Facilitating deep, lasting change through embodied practices that honor the intelligence of the whole person.',
  },
]
