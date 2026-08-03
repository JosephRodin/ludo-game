import type { Metadata } from 'next'
import Link from 'next/link'
import ContactForm from '@/components/forms/ContactForm'

export const metadata: Metadata = {
  title: 'Contact',
  description:
    'Get in touch with Joseph Rodin regarding psychotherapy, manual therapy, or upcoming workshops. Responds within two business days.',
  alternates: { canonical: '/contact' },
  openGraph: {
    title: 'Contact | Joseph Rodin',
    description:
      'Get in touch with Joseph Rodin regarding psychotherapy, manual therapy, or upcoming workshops. Responds within two business days.',
    url: '/contact',
    type: 'website',
    images: [{ url: '/og-image.jpg', width: 1200, height: 630, alt: 'Contact Joseph Rodin' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Contact | Joseph Rodin',
    description:
      'Get in touch with Joseph Rodin regarding psychotherapy, manual therapy, or upcoming workshops. Responds within two business days.',
    images: ['/og-image.jpg'],
  },
}

export default function ContactPage() {
  return (
    <>
      {/* Hero */}
      <section className="hero-ocean psychotherapy-ocean-hero" aria-label="Contact introduction">
        <div className="hero-ocean-content seminar-ocean-content reveal">
          <div className="ocean-kicker">Get in Touch</div>
          <h1 className="seminar-ocean-title therapy-ocean-title" aria-label="Contact Joseph">
            <span style={{ '--i': 0 } as React.CSSProperties}>Contact</span>
            <em style={{ '--i': 1 } as React.CSSProperties}>Joseph</em>
          </h1>
          <p className="seminar-ocean-lead">
            For enquiries about psychotherapy, manual therapy, or upcoming workshops, Joseph
            responds within two business days.
          </p>
        </div>
        <div className="ocean-wave-line one" aria-hidden="true" />
        <div className="ocean-wave-line two" aria-hidden="true" />
      </section>

      {/* Contact layout */}
      <section className="section">
        <div className="section-inner">
          <div className="contact-layout">
            {/* Info */}
            <div className="reveal">
              <h2>We&apos;d love to hear from you.</h2>
              <p style={{ marginTop: '16px', maxWidth: '620px' }}>
                Whether you&apos;re exploring psychotherapy, looking to book a manual therapy
                session, or have a question about an upcoming workshop, reach out using the
                form or the contact details below.
              </p>

              <div className="contact-info-list">
                <ContactItem
                  icon={
                    <svg className="animated-icon" viewBox="0 0 48 48" aria-hidden="true">
                      <path d="M14 10c2 0 4 5 4 7s-3 3-3 5c0 4 5 9 9 9 2 0 3-3 5-3s7 2 7 4c0 3-3 6-6 6-10 0-22-12-22-22 0-3 3-6 6-6Z" />
                    </svg>
                  }
                  label="Phone"
                  value="(206) 436-4324"
                />
                <ContactItem
                  icon={
                    <svg className="animated-icon" viewBox="0 0 48 48" aria-hidden="true">
                      <path d="M8 12h32v24H8z" />
                      <path d="M8 13l16 14 16-14" />
                    </svg>
                  }
                  label="Email"
                  value="Joseph@josephrodin.com"
                />
                <ContactItem
                  icon={
                    <svg className="animated-icon" viewBox="0 0 48 48" aria-hidden="true">
                      <path d="M24 44s13-11.6 13-22a13 13 0 1 0-26 0c0 10.4 13 22 13 22Z" />
                      <path d="M24 27a5 5 0 1 0 0-10 5 5 0 0 0 0 10Z" />
                    </svg>
                  }
                  label="Location"
                  value="Seattle, Washington"
                />
              </div>

              <div className="contact-booking-links">
                <p className="eyebrow" style={{ marginBottom: '8px' }}>
                  Looking to book a session?
                </p>
                <p>For appointment requests, visit the dedicated booking forms on each service page.</p>
                <div className="btn-row">
                  <Link href="/psychotherapy" className="btn">
                    Book Psychotherapy
                  </Link>
                  <Link href="/manual-therapy" className="btn secondary">
                    Book Manual Therapy
                  </Link>
                </div>
              </div>
            </div>

            {/* Contact form */}
            <div className="therapy-form-card contact-form-sticky reveal">
              <h3>Send a Message</h3>
              <ContactForm />
            </div>
          </div>
        </div>
      </section>
    </>
  )
}

function ContactItem({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="contact-card">
      <div className="icon-wrap">{icon}</div>
      <div>
        <strong>{label}</strong>
        <span>{value}</span>
      </div>
    </div>
  )
}
