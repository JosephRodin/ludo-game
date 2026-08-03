import type { Metadata } from 'next'
import Link from 'next/link'
import PhotoSlot from '@/components/ui/PhotoSlot'

export const metadata: Metadata = {
  title: 'About Joseph Rodin',
  description:
    'Joseph Rodin, LMHC · LMT · Certified Trager® Practitioner & Instructor with over three decades of integrative practice in Seattle, WA.',
  alternates: { canonical: '/about' },
  openGraph: {
    title: 'About Joseph Rodin | Joseph Rodin',
    description:
      'Joseph Rodin, LMHC · LMT · Certified Trager® Practitioner & Instructor with over three decades of integrative practice in Seattle, WA.',
    url: '/about',
    type: 'website',
    images: [{ url: '/og-image.jpg', width: 1200, height: 630, alt: 'About Joseph Rodin' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'About Joseph Rodin | Joseph Rodin',
    description:
      'Joseph Rodin, LMHC · LMT · Certified Trager® Practitioner & Instructor with over three decades of integrative practice in Seattle, WA.',
    images: ['/og-image.jpg'],
  },
}

const values = [
  {
    name: 'Mindfulness',
    description:
      'Present-moment awareness as the foundation for all healing work: in the therapy room, on the table, and in the teaching space.',
  },
  {
    name: 'Excellence',
    description:
      'Continuous learning and mastery in respective disciplines, bringing the deepest available knowledge to each client and student.',
  },
  {
    name: 'Compassion',
    description:
      'Meeting each individual with empathy, understanding, and non-judgment, wherever they are in their healing journey.',
  },
  {
    name: 'Connection',
    description:
      'Building genuine therapeutic relationships built on trust, the foundation from which all real change becomes possible.',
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

export default function AboutPage() {
  return (
    <>
      {/* Hero */}
      <section className="about-hero-ocean" aria-label="About Joseph Rodin introduction">
        <div className="about-hero-panel reveal">
          <div className="about-hero-portrait">
            <PhotoSlot label="Joseph Rodin portrait" src="/images/site/joseph-headshot.jpeg" />
          </div>
          <div className="about-hero-copy">
            <div className="about-hero-kicker">Living in Mindfulness</div>
            <h1 className="about-hero-title" aria-label="About Joseph Rodin">
              <span>About </span>
              <em>Joseph Rodin</em>
            </h1>
            <div className="about-hero-credentials">
              LMHC · LMT · Certified Trager® Practitioner &amp; Instructor · Seattle, WA
            </div>
            <nav className="about-hero-nav" aria-label="About page sections">
              <a href="#origin">Our Origin</a>
              <span aria-hidden="true">|</span>
              <a href="#mission">Our Mission</a>
              <span aria-hidden="true">|</span>
              <a href="#values">Our Values</a>
            </nav>
          </div>
        </div>
      </section>

      {/* Our Origin */}
      <section className="section about-content-section" id="origin">
        <div className="section-inner">
          <article className="about-origin-card reveal" data-tilt>
            <div className="about-origin-media">
              <PhotoSlot label="Joseph Rodin, practitioner at work" src="/images/site/about-origin-trager-session.jpg" />
            </div>
            <div className="about-origin-copy">
              <p className="eyebrow">Our Origin</p>
              <h2>Healing happens when mind and body work in harmony.</h2>
              <p>
                Joseph Rodin is a Licensed Mental Health Counselor (LMHC) and Licensed Massage
                Therapist (LMT) based in Seattle, Washington. He is a certified Trager®
                practitioner and instructor with more than three decades of integrative practice
                experience.
              </p>
              <p>
                His practice was founded on the principle that true healing happens when mind and
                body work in harmony, drawing on decades of experience in somatic practices,
                psychotherapy, and bodywork education, and integrating multiple modalities into
                one cohesive wellness philosophy.
              </p>
              <p>
                Joseph has trained hundreds of practitioners through his workshops and continues
                to work one-on-one with clients in both his psychotherapy and manual therapy
                practices.
              </p>
            </div>
          </article>
        </div>
      </section>

      {/* Our Mission */}
      <section className="section" id="mission">
        <div className="section-inner">
          <div className="about-promise-mission">
            <article className="about-statement-card about-quote-card reveal">
              <p className="eyebrow">Our Promise</p>
              <p>
                &quot;We meet you where you are, guide you toward where you want to be, and
                support you in discovering the healing that already lives within you.&quot;
              </p>
            </article>
            <article className="about-statement-card reveal">
              <p className="eyebrow">Our Mission</p>
              <h2>Guide individuals toward deeper self-awareness and embodied presence.</h2>
              <p>
                Through therapeutic practices that honor the body&apos;s wisdom, Joseph&apos;s
                work creates lasting transformation through mindful, compassionate care,
                meeting each individual with empathy, understanding, and non-judgment.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* Our Values */}
      <section className="section" id="values">
        <div className="section-inner">
          <div className="section-head reveal">
            <div className="head-copy">
              <p className="eyebrow">Our Values</p>
              <h2>What guides this practice.</h2>
            </div>
          </div>
          <div className="about-values-grid">
            {values.map((v, i) => (
              <article key={v.name} className="about-value-card reveal" data-tilt>
                <div>
                  <div className="about-value-number">{String(i + 1).padStart(2, '0')}</div>
                  <h3>{v.name}</h3>
                </div>
                <p>{v.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="section-inner">
          <div className="about-page-cta reveal">
            <div>
              <h2>Ready to begin your healing journey?</h2>
            </div>
            <div className="hero-actions">
              <Link href="/contact" className="btn">
                Get in Touch
              </Link>
              <Link href="/seminars" className="btn secondary">
                Explore Workshops
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
