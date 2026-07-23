import type { Metadata } from 'next'
import PhotoSlot from '@/components/ui/PhotoSlot'

// TODO: replace with Joseph's real Zoho Bookings URL before launch.
const ZOHO_BOOKING_URL = 'https://booking.zohobookings.com/portal/josephrodin'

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

const whoCards = [
  {
    title: 'Individuals',
    description:
      'Individuals seeking mindfulness-based therapy for anxiety, depression, or life transitions.',
    image: '/images/site/therapy-individual.jpg',
  },
  {
    title: 'Couples',
    description: 'Couples and individuals working through relational patterns and communication.',
    image: '/images/site/therapy-couples.jpg',
  },
  {
    title: 'Trauma-Informed',
    description:
      'People seeking trauma-informed care grounded in somatic and body-based approaches.',
    image: '/images/site/therapy-family.jpg',
  },
  {
    title: 'Somatic, DBT & Mindfulness-Based',
    description:
      'Those exploring a deeper connection between body, mind, and emotional well-being.',
    image: '/images/site/therapy-mindfulness-body-awareness.png',
  },
  {
    title: 'Professionals & Practitioners',
    description: 'Professionals and practitioners seeking integrative personal growth work.',
    image: '/images/site/therapy-group.jpg',
  },
]

export default function PsychotherapyPage() {
  return (
    <>
      {/* Hero */}
      <section className="hero-ocean psychotherapy-ocean-hero psychotherapy-photo-hero" aria-label="Psychotherapy introduction">
        <div className="psychotherapy-hero-media" style={{ position: 'absolute', inset: 0, zIndex: -3 }}>
          <PhotoSlot
            label="Psychotherapy hero, calming office or session setting"
            src="/images/site/psychotherapy-hero.jpg"
          />
        </div>
        <div className="hero-ocean-content seminar-ocean-content reveal">
          <div className="ocean-kicker">&quot;Living in Mindfulness&quot;</div>
          <h1 className="seminar-ocean-title therapy-ocean-title" aria-label="Psychotherapy">
            <span style={{ '--i': 0 } as React.CSSProperties}>Psycho</span>
            <em style={{ '--i': 1 } as React.CSSProperties}>therapy</em>
          </h1>
          <div className="ocean-credentials">Mindfulness-Based Psychotherapy · Seattle, WA &amp; Telehealth</div>
          <p className="seminar-ocean-lead">
            Mindfulness-based psychotherapy integrating body awareness with mental wellness,
            in-person in Seattle and via telehealth.
          </p>
          <nav className="ocean-service-nav seminar-anchor-nav" aria-label="Psychotherapy page sections">
            <a href="#approach">The Approach</a>
            <span aria-hidden="true">|</span>
            <a href="#services">Services</a>
          </nav>
          <div className="therapy-hero-action">
            <a className="btn" href="#booking">
              Book an Appointment
            </a>
          </div>
        </div>
        <div className="ocean-wave-line one" aria-hidden="true" />
        <div className="ocean-wave-line two" aria-hidden="true" />
        <a className="hero-scroll-cue" href="#approach" aria-label="Scroll to psychotherapy content">
          <span />
        </a>
      </section>

      {/* Services — first content section after the hero */}
      <section className="section psych-services-band" id="services">
        <div className="section-inner">
          <div className="section-head reveal">
            <div className="head-copy">
              <p className="eyebrow">Services</p>
              <h2>Who Joseph works with.</h2>
            </div>
          </div>
          <div className="who-grid">
            {whoCards.map((card) => (
              <article key={card.title} className="who-card reveal">
                <div className="who-thumb">
                  <PhotoSlot label={card.title} src={card.image} />
                </div>
                <div className="who-content">
                  <h3>{card.title}</h3>
                  <p>{card.description}</p>
                </div>
              </article>
            ))}
          </div>
          <p className="who-note">
            Sessions are available in-person in Seattle, Washington and via telehealth for
            clients throughout Washington State.
          </p>
        </div>
      </section>

      {/* The Approach — moved below Services */}
      <section className="section" id="approach">
        <div className="section-inner">
          <article className="home-feature-course therapy-feature-course reveal" data-tilt>
            <div className="home-feature-media">
              <PhotoSlot
                label="Calming office or psychotherapy session setting"
                src="/images/site/therapy-calming-office.png"
              />
              <span className="course-level-pill">The Approach</span>
            </div>
            <div className="home-feature-content">
              <p className="eyebrow">The Approach</p>
              <h2>Therapy that honours the body&apos;s wisdom.</h2>
              <p>
                Joseph&apos;s psychotherapy practice is grounded in somatic awareness,
                trauma-informed care, and relational depth. Drawing on decades of integrative
                experience (combining his training as a licensed mental health counselor with
                his embodied understanding of the body through manual therapy), sessions create
                space for lasting, meaningful change.
              </p>
              <p>
                The work begins with present-moment awareness: learning to notice what arises in
                the body as a direct pathway into the deeper patterns that shape thoughts,
                emotions, and relationships.
              </p>
            </div>
          </article>
        </div>
      </section>

      {/* Make an Appointment — replaces the booking request form */}
      <section className="psych-appointment" id="booking">
        <div className="psych-appointment-inner reveal">
          <p className="eyebrow">Get Started</p>
          <h2>
            Begin your <em>journey</em>.
          </h2>
          <p>
            Ready to schedule a session? Book directly through Zoho — pick a time that works for
            you and Joseph will confirm the details.
          </p>
          <a className="psych-appointment-cta" href={ZOHO_BOOKING_URL} target="_blank" rel="noopener">
            Make an Appointment →
          </a>
          <div className="psych-appointment-fine">You&apos;ll be taken to Joseph&apos;s secure booking calendar.</div>
        </div>
      </section>
    </>
  )
}
