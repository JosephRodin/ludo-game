import type { Metadata } from 'next'
import PhotoSlot from '@/components/ui/PhotoSlot'
import AppointmentForm from '@/components/forms/AppointmentForm'

export const metadata: Metadata = {
  title: 'Manual Therapy',
  description:
    'Structural Manual Therapy (SMT) sessions combining skilled touch with movement re-education. Addressing chronic pain, headaches, TMJ, and structural imbalance in Seattle, WA.',
  alternates: { canonical: '/manual-therapy' },
  openGraph: {
    title: 'Manual Therapy | Joseph Rodin',
    description:
      'Structural Manual Therapy (SMT) sessions combining skilled touch with movement re-education. Addressing chronic pain, headaches, TMJ, and structural imbalance in Seattle, WA.',
    url: '/manual-therapy',
    type: 'website',
    images: [{ url: '/og-image.jpg', width: 1200, height: 630, alt: 'Manual Therapy with Joseph Rodin' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Manual Therapy | Joseph Rodin',
    description:
      'Structural Manual Therapy (SMT) sessions combining skilled touch with movement re-education. Addressing chronic pain, headaches, TMJ, and structural imbalance in Seattle, WA.',
    images: ['/og-image.jpg'],
  },
}

export default function ManualTherapyPage() {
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
          "Restore. Align. Heal."
        </p>
        <p
          style={{
            fontSize: '13px',
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            color: 'rgba(255,255,255,0.6)',
          }}
        >
          Structural Manual Therapy · Seattle, WA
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
          <PhotoSlot
            label="Manual therapy hero — hands-on treatment setting"
            src="/images/site/trager-bodywork.jpg"
          />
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
            Hands-On Therapeutic Work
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
            Manual
            <br />
            <em style={{ fontStyle: 'italic', color: '#1E5F5F' }}>Therapy</em>
          </h1>
          <p style={{ fontSize: '16px', color: '#53616B', maxWidth: '500px', lineHeight: 1.7, marginBottom: '32px' }}>
            Hands-on therapeutic work addressing the body as a whole system — for lasting
            relief and vitality.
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
            Skilled touch meets movement re-education.
          </h2>
          <p style={{ fontSize: '16px', color: '#53616B', lineHeight: 1.85, marginBottom: '18px' }}>
            Joseph's Structural Manual Therapy (SMT) sessions combine precise, skilled touch
            with movement re-education to address the root patterns underlying chronic pain,
            tension, and structural imbalance. Rather than treating isolated symptoms, this work
            addresses the body as an interconnected whole system.
          </p>
          <p style={{ fontSize: '16px', color: '#53616B', lineHeight: 1.85 }}>
            Sessions draw on Joseph's background as a licensed massage therapist and certified
            Trager® practitioner, integrating neuromuscular principles with somatic movement
            awareness for results that are both immediate and lasting.
          </p>
        </div>

        <div style={{ maxWidth: '820px', margin: '0 auto' }}>
          <p className="section-label">Conditions Treated</p>
          <h2
            style={{
              fontFamily: '"Cormorant Garamond", serif',
              fontSize: '38px',
              fontWeight: 400,
              color: '#1E1E1E',
              marginBottom: '24px',
              lineHeight: 1.2,
            }}
          >
            What manual therapy can address.
          </h2>
          <div
            style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}
            className="conditions-grid"
          >
            {conditions.map((c) => (
              <div
                key={c.name}
                style={{
                  background: '#FDFAF6',
                  border: '1px solid #C8BDA5',
                  borderTop: '3px solid #1E5F5F',
                  padding: '24px 20px',
                }}
              >
                <h4
                  style={{
                    fontFamily: '"Cormorant Garamond", serif',
                    fontSize: '20px',
                    fontWeight: 500,
                    color: '#1E1E1E',
                    marginBottom: '8px',
                  }}
                >
                  {c.name}
                </h4>
                <p style={{ fontSize: '13px', color: '#53616B', lineHeight: 1.65, margin: 0 }}>
                  {c.description}
                </p>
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
            Restore. Align.{' '}
            <em style={{ fontStyle: 'italic', color: '#5a755c' }}>Heal.</em>
          </h2>
          <p style={{ fontSize: '15px', color: '#53616B', maxWidth: '520px', lineHeight: 1.75 }}>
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
          <AppointmentForm defaultService="Manual Therapy" />
        </div>
      </section>

      <style>{`
        @media (max-width: 768px) {
          .conditions-grid { grid-template-columns: 1fr !important; }
          .booking-form-wrapper { padding: 28px 20px !important; }
        }
      `}</style>
    </>
  )
}

const conditions = [
  {
    name: 'Chronic Pain',
    description:
      'Persistent muscular and structural pain patterns that haven\'t responded to conventional treatment — addressed through neuromuscular re-education and skilled touch.',
  },
  {
    name: 'Headaches & Migraines',
    description:
      'Tension-related headaches and cervicogenic patterns arising from postural holding, jaw tension, and restricted movement in the neck and upper back.',
  },
  {
    name: 'TMJ Disorder',
    description:
      'Jaw pain, clicking, and restricted movement associated with temporomandibular joint dysfunction — treated through intraoral and extraoral manual techniques.',
  },
  {
    name: 'Structural Imbalance',
    description:
      'Postural and movement patterns that create uneven load through the body — addressed through a combination of soft-tissue work and movement re-education.',
  },
]
