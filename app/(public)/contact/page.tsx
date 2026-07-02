import type { Metadata } from 'next'
import Link from 'next/link'
import ContactForm from '@/components/forms/ContactForm'

export const metadata: Metadata = {
  title: 'Contact',
  description:
    'Get in touch with Joseph Rodin regarding psychotherapy, manual therapy, or upcoming seminars. Responds within two business days.',
  alternates: { canonical: '/contact' },
  openGraph: {
    title: 'Contact | Joseph Rodin',
    description:
      'Get in touch with Joseph Rodin regarding psychotherapy, manual therapy, or upcoming seminars. Responds within two business days.',
    url: '/contact',
    type: 'website',
    images: [{ url: '/og-image.jpg', width: 1200, height: 630, alt: 'Contact Joseph Rodin' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Contact | Joseph Rodin',
    description:
      'Get in touch with Joseph Rodin regarding psychotherapy, manual therapy, or upcoming seminars. Responds within two business days.',
    images: ['/og-image.jpg'],
  },
}

export default function ContactPage() {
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
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'radial-gradient(ellipse at 55% 35%, rgba(41,122,120,0.14) 0%, transparent 68%)',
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
            Get in Touch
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
            Contact
            <br />
            <em style={{ fontStyle: 'italic', color: '#1E5F5F' }}>Joseph</em>
          </h1>
          <p style={{ fontSize: '16px', color: '#53616B', maxWidth: '500px', lineHeight: 1.7 }}>
            For enquiries about psychotherapy, manual therapy, or upcoming seminars — Joseph
            responds within two business days.
          </p>
        </div>
      </section>

      {/* Contact layout */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 380px',
          gap: '64px',
          padding: '80px 10vw',
          alignItems: 'start',
          background: '#F5EDE0',
        }}
        className="contact-layout"
      >
        {/* Info */}
        <div>
          <h2
            style={{
              fontFamily: '"Cormorant Garamond", serif',
              fontSize: '36px',
              fontWeight: 400,
              color: '#1E1E1E',
              marginBottom: '20px',
            }}
          >
            We'd love to hear from you.
          </h2>
          <p style={{ fontSize: '15px', color: '#53616B', lineHeight: 1.85, marginBottom: '36px' }}>
            Whether you're exploring psychotherapy, looking to book a manual therapy session,
            or have a question about an upcoming seminar — reach out using the form or the
            contact details below.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', marginBottom: '40px' }}>
            <ContactItem icon="📞" label="Phone" value="(206) 436-4324" />
            <ContactItem icon="✉️" label="Email" value="Joseph@josephrodin.com" />
            <ContactItem icon="📍" label="Location" value="Seattle, Washington" />
          </div>

          <div style={{ borderTop: '1px solid #C8BDA5', paddingTop: '32px' }}>
            <p className="section-label" style={{ marginBottom: '8px' }}>
              Looking to book a session?
            </p>
            <p style={{ fontSize: '14px', color: '#53616B', marginBottom: '16px' }}>
              For appointment requests, visit the dedicated booking forms on each service page.
            </p>
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              <Link href="/psychotherapy" className="btn-teal" style={{ fontSize: '11px', padding: '10px 20px', letterSpacing: '0.08em' }}>
                Book Psychotherapy
              </Link>
              <Link href="/manual-therapy" className="btn-outline-teal" style={{ fontSize: '11px', padding: '10px 20px', letterSpacing: '0.08em' }}>
                Book Manual Therapy
              </Link>
            </div>
          </div>
        </div>

        {/* Contact form */}
        <div
          style={{
            background: '#FDFAF6',
            border: '1px solid #C8BDA5',
            padding: '40px 36px',
            position: 'sticky',
            top: '100px',
          }}
          className="contact-form-panel"
        >
          <h3
            style={{
              fontFamily: '"Cormorant Garamond", serif',
              fontSize: '26px',
              fontWeight: 400,
              color: '#1E1E1E',
              marginBottom: '24px',
            }}
          >
            Send a Message
          </h3>
          <ContactForm />
        </div>
      </div>

      <style>{`
        @media (max-width: 1024px) {
          .contact-layout { grid-template-columns: 1fr !important; padding: 60px 6vw !important; }
          .contact-form-panel { position: static !important; }
        }
        @media (max-width: 768px) {
          .contact-layout { padding: 48px 5vw !important; gap: 40px !important; }
          .contact-form-panel { padding: 28px 24px !important; }
        }
      `}</style>
    </>
  )
}

function ContactItem({ icon, label, value }: { icon: string; label: string; value: string }) {
  return (
    <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
      <div
        style={{
          width: '40px',
          height: '40px',
          borderRadius: '50%',
          background: '#D8EBD9',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '16px',
          flexShrink: 0,
        }}
      >
        {icon}
      </div>
      <div>
        <div
          style={{
            fontSize: '10px',
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            color: '#53616B',
            marginBottom: '4px',
          }}
        >
          {label}
        </div>
        <div style={{ fontSize: '15px', color: '#3D4852' }}>{value}</div>
      </div>
    </div>
  )
}
