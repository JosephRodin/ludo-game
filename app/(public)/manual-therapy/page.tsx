import type { Metadata } from 'next'
import Link from 'next/link'
import PhotoSlot from '@/components/ui/PhotoSlot'
import prisma from '@/lib/prisma'

// TODO: replace with Joseph's real Zoho Bookings URL before launch.
const ZOHO_BOOKING_URL = 'https://booking.zohobookings.com/portal/josephrodin'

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

export default async function ManualTherapyPage() {
  const conditions = await prisma.conditionPage.findMany({ orderBy: { sortOrder: 'asc' } })

  return (
    <>
      {/* Hero */}
      <section className="hero-ocean psychotherapy-ocean-hero manual-ocean-hero" aria-label="Manual therapy introduction">
        <div style={{ position: 'absolute', inset: 0, zIndex: -3 }}>
          <PhotoSlot label="Manual therapy hero, hands-on treatment setting" src="/images/site/manual-therapy-hero-2.png" />
        </div>
        <div className="hero-ocean-content seminar-ocean-content reveal">
          <div className="ocean-kicker">Restore. Align. Heal.</div>
          <h1 className="seminar-ocean-title therapy-ocean-title manual-ocean-title" aria-label="Manual Therapy">
            <span style={{ '--i': 0 } as React.CSSProperties}>Manual</span>
            <em style={{ '--i': 1, fontStyle: 'normal' } as React.CSSProperties}>Therapy</em>
          </h1>
          <div className="ocean-credentials">Structural · Somatic · Manual Therapy · Seattle, WA</div>
          <p className="seminar-ocean-lead">
            Hands-on therapeutic work addressing the body as a whole system, for lasting
            relief and vitality.
          </p>
          <nav className="ocean-service-nav seminar-anchor-nav" aria-label="Manual therapy page sections">
            <a href="#approach">The Approach</a>
            <span aria-hidden="true">|</span>
            <a href="#conditions">Conditions Treated</a>
            <span aria-hidden="true">|</span>
            <a href="#booking">Request an Appointment</a>
          </nav>
          <div className="therapy-hero-action">
            <a className="btn" href="#booking">
              Book an Appointment
            </a>
          </div>
        </div>
        <div className="ocean-wave-line one" aria-hidden="true" />
        <div className="ocean-wave-line two" aria-hidden="true" />
        <a className="hero-scroll-cue" href="#approach" aria-label="Scroll to manual therapy content">
          <span />
        </a>
      </section>

      {/* Conditions Treated — first content section after hero */}
      <section className="section manual-conditions-band" id="conditions">
        <div className="section-inner">
          <div className="section-head reveal">
            <div className="head-copy">
              <p className="eyebrow">Conditions Treated</p>
              <h2>What manual therapy can address.</h2>
            </div>
          </div>
          <div className="specialty-grid">
            {conditions.map((c) => (
              <article key={c.id} className="specialty-card reveal" data-tilt>
                <div className="specialty-image">
                  <PhotoSlot label={c.name} src={c.imageUrl ?? undefined} />
                </div>
                <div className="specialty-body">
                  <h3>{c.name}</h3>
                  <p>{c.description}</p>
                  <Link href={`/manual-therapy/conditions/${c.slug}`} className="text-link">
                    Learn More <span>→</span>
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* The Approach — moved underneath Specialties */}
      <section className="section manual-approach-band" id="approach">
        <div className="section-inner">
          <article className="home-feature-course therapy-feature-course manual-feature-course reveal" data-tilt>
            <div className="home-feature-media">
              <PhotoSlot
                label="Manual therapy treatment setting"
                src="/images/site/seminar-group-class-2.jpeg"
              />
              <span className="course-level-pill">The Approach</span>
            </div>
            <div className="home-feature-content">
              <p className="eyebrow">The Approach</p>
              <h2>Skilled touch meets movement re-education.</h2>
              <p>
                Joseph&apos;s Somatic Manual Therapy sessions combine precise, skilled touch with
                movement re-education to address the root patterns underlying chronic pain,
                tension, and structural imbalance. Rather than treating isolated symptoms, this
                work addresses the body as an interconnected whole system.
              </p>
              <p>
                Sessions draw on Joseph&apos;s background as a licensed massage therapist and
                certified <strong>Trager® practitioner</strong>, integrating neuromuscular
                principles with somatic movement awareness for results that are both immediate
                and lasting.
              </p>
            </div>
          </article>
        </div>
      </section>

      {/* Book Online — replaces the booking request form */}
      <section className="manual-appointment" id="booking">
        <div className="manual-appointment-inner reveal">
          <p className="eyebrow">Request an Appointment</p>
          <h2>Restore. Align. Heal.</h2>
          <a
            className="manual-appointment-cta"
            href={ZOHO_BOOKING_URL}
            target="_blank"
            rel="noopener"
          >
            Book Online →
          </a>
        </div>
      </section>
    </>
  )
}
