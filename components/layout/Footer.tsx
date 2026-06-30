import Link from 'next/link'

export default function Footer() {
  return (
    <footer
      style={{
        background: '#1E1E1E',
        color: '#FDFAF6',
        padding: '64px 10vw 40px',
      }}
    >
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '2fr 1fr 1fr 1fr',
          gap: '48px',
          marginBottom: '56px',
        }}
        className="footer-grid"
      >
        {/* Brand */}
        <div>
          <div
            style={{
              fontFamily: '"Cormorant Garamond", serif',
              fontSize: '22px',
              fontWeight: 500,
              color: '#FDFAF6',
              marginBottom: '6px',
            }}
          >
            Joseph Rodin
          </div>
          <div
            style={{
              fontSize: '11px',
              color: '#6A6A6A',
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              marginBottom: '20px',
            }}
          >
            LMHC · LMT
          </div>
          <p style={{ fontSize: '13px', color: '#5A5A5A', lineHeight: 1.7, margin: 0 }}>
            Integrative psychotherapy, somatic manual therapy, and professional seminar
            training in Seattle, WA.
          </p>
        </div>

        {/* Seminars */}
        <div>
          <h4
            style={{
              fontSize: '11px',
              letterSpacing: '0.15em',
              textTransform: 'uppercase',
              color: '#8A8A8A',
              marginBottom: '18px',
            }}
          >
            Seminars
          </h4>
          <FooterLink href="/seminars">All Courses</FooterLink>
          <FooterLink href="/seminars?category=trager">Trager® Certification</FooterLink>
          <FooterLink href="/seminars?category=somatic">Somatic Foundations</FooterLink>
        </div>

        {/* Practice */}
        <div>
          <h4
            style={{
              fontSize: '11px',
              letterSpacing: '0.15em',
              textTransform: 'uppercase',
              color: '#8A8A8A',
              marginBottom: '18px',
            }}
          >
            Practice
          </h4>
          <FooterLink href="/psychotherapy">Psychotherapy</FooterLink>
          <FooterLink href="/manual-therapy">Manual Therapy</FooterLink>
          <FooterLink href="/contact">Contact</FooterLink>
          <FooterLink href="/about">About Joseph</FooterLink>
        </div>

        {/* Contact */}
        <div>
          <h4
            style={{
              fontSize: '11px',
              letterSpacing: '0.15em',
              textTransform: 'uppercase',
              color: '#8A8A8A',
              marginBottom: '18px',
            }}
          >
            Contact
          </h4>
          <p style={{ fontSize: '13px', color: '#4A4A4A', marginBottom: '10px' }}>
            (206) 436-4324
          </p>
          <p style={{ fontSize: '13px', color: '#4A4A4A', marginBottom: '10px' }}>
            Joseph@josephrodin.com
          </p>
          <p style={{ fontSize: '13px', color: '#4A4A4A' }}>Seattle, WA</p>
        </div>
      </div>

      <div
        style={{
          borderTop: '1px solid #2A2A2A',
          paddingTop: '24px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
        className="footer-bottom"
      >
        <p style={{ fontSize: '11px', color: '#3A3A3A', margin: 0 }}>
          © {new Date().getFullYear()} Joseph Rodin, LMHC, LMT. All rights reserved.
        </p>
      </div>

      <style>{`
        @media (max-width: 1024px) {
          .footer-grid { grid-template-columns: 1fr 1fr !important; gap: 32px !important; }
        }
        @media (max-width: 768px) {
          .footer-grid { grid-template-columns: 1fr !important; gap: 28px !important; }
          .footer-bottom { flex-direction: column !important; gap: 12px; text-align: center; }
          footer { padding: 48px 5vw 32px !important; }
        }
      `}</style>
    </footer>
  )
}

function FooterLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      style={{
        display: 'block',
        fontSize: '13px',
        color: '#4A4A4A',
        textDecoration: 'none',
        marginBottom: '10px',
        transition: 'color 0.2s',
      }}
    >
      {children}
    </Link>
  )
}
