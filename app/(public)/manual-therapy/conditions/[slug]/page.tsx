import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import prisma from '@/lib/prisma'
import PhotoSlot from '@/components/ui/PhotoSlot'

// Unlisted: live at their URL and linked from the "Learn More" links on the
// Manual Therapy page, but deliberately kept out of the sitemap and marked
// noindex below so they don't show up in search or site navigation until
// Joseph (via the admin dashboard's Condition Pages section) has real content
// for them.
const ZOHO_BOOKING_URL = 'https://booking.zohobookings.com/portal/josephrodin'

interface Props {
  params: Promise<{ slug: string }>
}

async function getConditionPage(slug: string) {
  return prisma.conditionPage.findUnique({ where: { slug } })
}

export async function generateStaticParams() {
  const pages = await prisma.conditionPage.findMany({ select: { slug: true } })
  return pages.map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const condition = await getConditionPage(slug)
  if (!condition) return { title: 'Condition Not Found' }
  return {
    title: condition.name,
    description: condition.description,
    robots: { index: false, follow: false },
  }
}

export default async function ConditionDetailPage({ params }: Props) {
  const { slug } = await params
  const condition = await getConditionPage(slug)
  if (!condition) notFound()

  const sections = [
    { title: condition.section1Title, body: condition.section1Body },
    { title: condition.section2Title, body: condition.section2Body },
    { title: condition.section3Title, body: condition.section3Body },
    { title: condition.section4Title, body: condition.section4Body },
  ].filter((s) => s.title && s.body)

  return (
    <>
      {/* Detail hero */}
      <section className="detail-hero">
        <div className="section-inner">
          <div className="detail-shell reveal">
            <Link href="/manual-therapy#conditions" className="back-link">
              ← Back to Manual Therapy
            </Link>
            <p className="eyebrow">Conditions Treated</p>
            <h1>{condition.name}</h1>
          </div>
        </div>
      </section>

      {/* Body */}
      <section className="section">
        <div className="section-inner" style={{ maxWidth: '780px', margin: '0 auto' }}>
          <div className="gallery-strip reveal count-1" style={{ marginBottom: '28px' }}>
            <PhotoSlot label={condition.name} src={condition.imageUrl ?? undefined} />
          </div>

          <div className="article-card reveal">
            <h2>Overview</h2>
            <p>{condition.description}</p>

            {sections.length > 0 ? (
              sections.map((s, i) => (
                <div key={i}>
                  <div className="divider" />
                  <h2>{s.title}</h2>
                  {s.body!.split('\n\n').map((para, j) => (
                    <p key={j}>{para}</p>
                  ))}
                </div>
              ))
            ) : (
              <>
                <div className="divider" />
                <div className="policy-box">
                  <h4>More Detail Coming Soon</h4>
                  <p style={{ margin: 0 }}>
                    This page is reserved for a full write-up of how Joseph&apos;s manual therapy
                    approach addresses {condition.name.toLowerCase()} — what to expect in a
                    session, the techniques used, and who it&apos;s a good fit for. In the
                    meantime, reach out directly with any questions.
                  </p>
                </div>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Book Online */}
      <section className="manual-appointment" id="booking">
        <div className="manual-appointment-inner reveal">
          <p className="eyebrow">Request an Appointment</p>
          <h2>Restore. Align. Heal.</h2>
          <a className="manual-appointment-cta" href={ZOHO_BOOKING_URL} target="_blank" rel="noopener">
            Book Online →
          </a>
        </div>
      </section>
    </>
  )
}
