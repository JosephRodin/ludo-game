import type { Metadata } from 'next'
import PhotoSlot from '@/components/ui/PhotoSlot'
import AppointmentForm from '@/components/forms/AppointmentForm'

export const metadata: Metadata = {
  title: 'Psychotherapy',
  description:
    'Mindfulness-based psychotherapy integrating body awareness with mental wellness. Individual and group therapy in-person in Seattle and via telehealth.',
  alternates: { canonical: '/psychotherapy' },
  openGraph: {
    title: 'Psychotherapy | Joseph Rodin',
    description:
      'Mindfulness-based psychotherapy integrating body awareness with mental wellness. Individual and group therapy in-person in Seattle and via telehealth.',
    url: '/psychotherapy',
    type: 'website',
    images: [{ url: '/og-image.jpg', width: 1200, height: 630, alt: 'Psychotherapy with Joseph Rodin' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Psychotherapy | Joseph Rodin',
    description:
      'Mindfulness-based psychotherapy integrating body awareness with mental wellness. Individual and group therapy in-person in Seattle and via telehealth.',
    images: ['/og-image.jpg'],
  },
}

const serviceCards = [
  {
    title: 'Individual Therapy',
    description: 'One-on-one sessions grounded in somatic awareness and trauma-informed care.',
    image: '/images/site/therapy-individual.jpg',
  },
  {
    title: 'Couples Therapy',
    description: 'Working through relational patterns and communication together.',
    image: '/images/site/therapy-couples.jpg',
  },
  {
    title: 'Family Therapy',
    description: 'Supporting families in building understanding and connection.',
    image: '/images/site/therapy-family.jpg',
  },
  {
    title: 'Group Therapy',
    description: 'Shared, supportive space for growth alongside others.',
    image: '/images/site/therapy-group.jpg',
  },
]

export default function PsychotherapyPage() {
  return (
    <>
      {/* Tagline banner */}
      <div
        style={{
          background: '#1E5F5F',
          color: '#FDFAF6',
          padding: '48px 56px',
          textAlign: 'center',
        }}
      >
        <p
          style={{
            fontFamily: '"Cormorant Garamond", serif',
            fontSize: 'clamp(28px, 3vw, 42px)',
            fontWeight: 300,
            fontStyle: 'italic',
            lineHeight: 1.3,
            marginBottom: '12px',
          }}
        >
          "Living in Mindfulness"
        </p>
        <p
          style={{
            fontSize: '13px',
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            color: 'rgba(255,255,255,0.6)',
          }}
        >
          Mindfulness-Based Psychotherapy · Seattle, WA & Telehealth
        </p>
      </div>

      {/* Page Hero */}
      <section
        style={{
          background: '#F1E7D6',
          padding: '120px 10vw 80px',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <div style={{ position: 'absolute', inset: 0 }}>
          <PhotoSlot label="Psychotherapy hero — calming office or session setting" />
        </div>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(180deg, rgba(241,231,214,0.8) 50%, rgba(241,231,214,0.94) 100%)',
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
            Individual & Group Therapy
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
            Psycho-
            <br />
            <em style={{ fontStyle: 'italic', color: '#1E5F5F' }}>therapy</em>
          </h1>
          <p style={{ fontSize: '16px', color: '#53616B', maxWidth: '500px', lineHeight: 1.7, marginBottom: '32px' }}>
            Mindfulness-based psychotherapy integrating body awareness with mental wellness —
            in-person in Seattle and via telehealth.
          </p>
          <a
            href="#book-appointment"
            className="btn-teal"
            style={{ display: 'inline-block', textDecoration: 'none' }}
          >
            Book an Appointment
          </a>
        </div>
      </section>

      {/* Content */}
      <div style={{ padding: '80px 10vw', background: '#F5EDE0' }}>
        <div style={{ maxWidth: '820px', margin: '0 auto 64px' }}>
          <p className="section-label">The Approach</p>
          <h2
            style={{
              fontFamily: '"Cormorant Garamond", serif',
              fontSize: '38px',
              fontWeight: 400,
              color: '#1E1E1E',
              marginBottom: '20px',
              lineHeight: 1.2,
            }}
          >
            Therapy that honours the body's wisdom.
          </h2>
          <p style={{ fontSize: '16px', color: '#53616B', lineHeight: 1.85, marginBottom: '18px' }}>
            Joseph's psychotherapy practice is grounded in somatic awareness, trauma-informed
            care, and relational depth. Drawing on decades of integrative experience — combining
            his training as a licensed mental health counselor with his embodied understanding
            of the body through manual therapy — sessions create space for lasting, meaningful
            change.
          </p>
          <p style={{ fontSize: '16px', color: '#53616B', lineHeight: 1.85 }}>
            The work begins with present-moment awareness: learning to notice what arises in the
            body as a direct pathway into the deeper patterns that shape thoughts, emotions, and
            relationships.
          </p>
        </div>

        <div style={{ maxWidth: '820px', margin: '0 auto 64px' }}>
          <p className="section-label">Services</p>
          <h2
            style={{
              fontFamily: '"Cormorant Garamond", serif',
              fontSize: '38px',
              fontWeight: 400,
              color: '#1E1E1E',
              marginBottom: '20px',
              lineHeight: 1.2,
            }}
          >
            Who Joseph works with.
          </h2>
          <ul className="detail-list" style={{ maxWidth: '720px' }}>
            <li>Individuals seeking mindfulness-based therapy for anxiety, depression, or life transitions</li>
            <li>Couples and individuals working through relational patterns and communication</li>
            <li>People seeking trauma-informed care grounded in somatic and body-based approaches</li>
            <li>Those exploring a deeper connection between body, mind, and emotional well-being</li>
            <li>Professionals and practitioners seeking integrative personal growth work</li>
          </ul>
          <p style={{ fontSize: '16px', color: '#53616B', lineHeight: 1.85, marginTop: '24px' }}>
            Sessions are available in-person in Seattle, Washington and via telehealth for
            clients throughout Washington State.
          </p>
        </div>

        <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
          <p className="section-label">Formats</p>
          <h2
            style={{
              fontFamily: '"Cormorant Garamond", serif',
              fontSize: '38px',
              fontWeight: 400,
              color: '#1E1E1E',
              marginBottom: '32px',
              lineHeight: 1.2,
            }}
          >
            Therapy in the format that fits you.
          </h2>
          <div
            style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px' }}
            className="service-cards-grid"
          >
            {serviceCards.map((card) => (
              <div key={card.title} style={{ background: '#FDFAF6', border: '1px solid #C8BDA5', overflow: 'hidden' }}>
                <div style={{ height: '160px', overflow: 'hidden' }}>
                  <img
                    src={card.image}
                    alt={card.title}
                    style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                  />
                </div>
                <div style={{ padding: '18px 16px' }}>
                  <h3
                    style={{
                      fontFamily: '"Cormorant Garamond", serif',
                      fontSize: '18px',
                      fontWeight: 500,
                      color: '#1E1E1E',
                      marginBottom: '6px',
                    }}
                  >
                    {card.title}
                  </h3>
                  <p style={{ fontSize: '12px', color: '#53616B', lineHeight: 1.55, margin: 0 }}>
                    {card.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Booking form */}
      <section id="book-appointment" style={{ background: '#EAE0C8', padding: '80px 10vw' }}>
        <div style={{ maxWidth: '820px', margin: '0 auto' }}>
          <p className="section-label">Request an Appointment</p>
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
            Begin your <em style={{ fontStyle: 'italic', color: '#5a755c' }}>journey</em>.
          </h2>
          <p style={{ fontSize: '15px', color: '#53616B', maxWidth: '520px', lineHeight: 1.75, marginBottom: '0' }}>
            Complete the form below and Joseph will be in touch within two business days to
            confirm availability.
          </p>
        </div>
        <div
          style={{
            maxWidth: '700px',
            margin: '48px auto 0',
            background: '#FDFAF6',
            border: '1px solid #C8BDA5',
            padding: '44px 40px',
          }}
          className="booking-form-wrapper"
        >
          <h3
            style={{
              fontFamily: '"Cormorant Garamond", serif',
              fontSize: '28px',
              fontWeight: 400,
              color: '#1E1E1E',
              marginBottom: '28px',
            }}
          >
            Appointment Booking Request
          </h3>
          <AppointmentForm defaultService="Psychotherapy" />
        </div>
      </section>

      <style>{`
        @media (max-width: 1024px) {
          .service-cards-grid { grid-template-columns: 1fr 1fr !important; }
        }
        @media (max-width: 768px) {
          .booking-form-wrapper { padding: 28px 20px !important; }
          .service-cards-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </>
  )
}
