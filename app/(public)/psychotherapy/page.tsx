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

const formatCards = [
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
      {/* Hero */}
      <section className="hero-ocean psychotherapy-ocean-hero psychotherapy-photo-hero" aria-label="Psychotherapy introduction">
        <div className="psychotherapy-hero-media" style={{ position: 'absolute', inset: 0, zIndex: -3 }}>
          <PhotoSlot
            label="Psychotherapy hero — calming office or session setting"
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
            Mindfulness-based psychotherapy integrating body awareness with mental wellness —
            in-person in Seattle and via telehealth.
          </p>
          <nav className="ocean-service-nav seminar-anchor-nav" aria-label="Psychotherapy page sections">
            <a href="#approach">The Approach</a>
            <span aria-hidden="true">|</span>
            <a href="#services">Services</a>
            <span aria-hidden="true">|</span>
            <a href="#formats">Formats</a>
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

      {/* The Approach */}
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
                experience — combining his training as a licensed mental health counselor with
                his embodied understanding of the body through manual therapy — sessions create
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

      {/* Services */}
      <section className="section" id="services">
        <div className="section-inner">
          <div className="section-head reveal">
            <div className="head-copy">
              <p className="eyebrow">Services</p>
              <h2>Who Joseph works with.</h2>
            </div>
          </div>
          <article className="therapy-service-panel reveal">
            <div className="therapy-service-image">
              <PhotoSlot
                label="Mindfulness-based therapy and body awareness"
                src="/images/site/therapy-mindfulness-body-awareness.png"
              />
            </div>
            <div className="therapy-service-copy">
              <ul className="detail-list">
                <li>Individuals seeking mindfulness-based therapy for anxiety, depression, or life transitions</li>
                <li>Couples and individuals working through relational patterns and communication</li>
                <li>People seeking trauma-informed care grounded in somatic and body-based approaches</li>
                <li>Those exploring a deeper connection between body, mind, and emotional well-being</li>
                <li>Professionals and practitioners seeking integrative personal growth work</li>
              </ul>
              <p>
                Sessions are available in-person in Seattle, Washington and via telehealth for
                clients throughout Washington State.
              </p>
            </div>
          </article>
        </div>
      </section>

      {/* Formats */}
      <section className="section" id="formats">
        <div className="section-inner">
          <div className="section-head reveal">
            <div className="head-copy">
              <p className="eyebrow">Formats</p>
              <h2>Therapy in the format that fits you.</h2>
            </div>
          </div>
          <div className="therapy-format-grid">
            {formatCards.map((card) => (
              <article key={card.title} className="therapy-format-card reveal" data-tilt>
                <div className="therapy-format-image">
                  <img
                    src={card.image}
                    alt={card.title}
                    loading="lazy"
                    style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                  />
                </div>
                <div className="therapy-format-body">
                  <h3>{card.title}</h3>
                  <p>{card.description}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Booking */}
      <section className="section" id="booking" style={{ paddingTop: 0 }}>
        <div className="section-inner">
          <div className="therapy-form-card reveal">
            <div className="therapy-form-intro">
              <div>
                <p className="eyebrow">Request an Appointment</p>
                <h2>
                  Begin your <em>journey</em>.
                </h2>
              </div>
              <p>
                Complete the form below and Joseph will be in touch within two business days to
                confirm availability.
              </p>
            </div>
            <h3>Appointment Booking Request</h3>
            <AppointmentForm defaultService="Psychotherapy" />
          </div>
        </div>
      </section>
    </>
  )
}
