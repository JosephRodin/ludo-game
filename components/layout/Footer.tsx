import Link from 'next/link'

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div>
          <div className="footer-brand">Joseph Rodin</div>
          <p style={{ fontSize: '12px', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '20px' }}>
            LMHC · LMT
          </p>
          <p style={{ fontSize: '13px', lineHeight: 1.7, margin: 0 }}>
            Integrative psychotherapy, somatic manual therapy, and professional workshop
            training in Seattle, WA.
          </p>
        </div>

        <div>
          <h4>Workshops</h4>
          <div className="footer-links">
            <Link href="/workshops">All Courses</Link>
            <Link href="/workshops?category=trager">Trager® Certification</Link>
            <Link href="/workshops?category=somatic">Somatic Foundations</Link>
          </div>
        </div>

        <div>
          <h4>Practice</h4>
          <div className="footer-links">
            <Link href="/psychotherapy">Psychotherapy</Link>
            <Link href="/manual-therapy">Manual Therapy</Link>
            <Link href="/contact">Contact</Link>
            <Link href="/about">About Joseph</Link>
          </div>
        </div>

        <div>
          <h4>Contact</h4>
          <div className="footer-links">
            <a href="tel:12064364324">(206) 436-4324</a>
            <a href="mailto:Joseph@josephrodin.com">Joseph@josephrodin.com</a>
            <span>Seattle, WA</span>
          </div>
          <div className="footer-social">
            <a
              href="https://www.facebook.com/josephrodinseminars/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Joseph Rodin on Facebook"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M13.5 21v-8.1h2.72l.41-3.16h-3.13V7.72c0-.92.25-1.54 1.57-1.54h1.68V3.36C15.98 3.25 15.06 3.18 14 3.18c-2.71 0-4.56 1.65-4.56 4.7v2.06H6.7v3.16h2.74V21h4.06z" />
              </svg>
            </a>
          </div>
        </div>
      </div>

      <div className="footer-copyright">
        © {new Date().getFullYear()} Joseph Rodin, LMHC, LMT. All rights reserved.
      </div>
    </footer>
  )
}
