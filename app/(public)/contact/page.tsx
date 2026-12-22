import type { Metadata } from 'next'
import Link from 'next/link'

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
      <section className="section contact-hero-section" aria-label="Contact introduction">
        <div className="section-inner">
          <div className="contact-hero-panel reveal">
            <div className="ocean-kicker">Get in Touch</div>
            <h1 className="seminar-ocean-title therapy-ocean-title" aria-label="Contact">
              <span style={{ '--i': 0 } as React.CSSProperties}>Contact</span>
            </h1>
            <p className="seminar-ocean-lead">
              Inquire below about psychotherapy, manual therapy, or upcoming workshops.
            </p>
          </div>
        </div>
      </section>

      {/* Contact layout */}
      <section className="section">
        <div className="section-inner">
          <div className="contact-single reveal">
            <h2>I&apos;d love to hear from you</h2>
            <p style={{ marginTop: '16px' }}>
              Whether you&apos;re exploring psychotherapy, looking to book a manual therapy
              session, or have a question about an upcoming workshop, reach out using the
              contact details below.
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
                href="tel:12064364324"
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
                href="mailto:Joseph@josephrodin.com"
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
              <p>
                Here are the quick links to book sessions for psychotherapy or manual therapy
                sessions.
              </p>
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
        </div>
      </section>
    </>
  )
}

function ContactItem({
  icon,
  label,
  value,
  href,
}: {
  icon: React.ReactNode
  label: string
  value: string
  href?: string
}) {
  const content = (
    <>
      <div className="icon-wrap">{icon}</div>
      <div>
        <strong>{label}</strong>
        <span>{value}</span>
      </div>
    </>
  )

  if (href) {
    return (
      <a className="contact-card" href={href}>
        {content}
      </a>
    )
  }

  return <div className="contact-card">{content}</div>
}
