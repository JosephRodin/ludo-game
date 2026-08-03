import Link from 'next/link'

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div>
          <div className="footer-brand">Joseph Rodin</div>
          <p style={{ fontSize: '11px', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '20px' }}>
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
            <Link href="/seminars">All Courses</Link>
            <Link href="/seminars?category=trager">Trager® Certification</Link>
            <Link href="/seminars?category=somatic">Somatic Foundations</Link>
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
        </div>
      </div>

      <div className="footer-copyright">
        © {new Date().getFullYear()} Joseph Rodin, LMHC, LMT. All rights reserved.
      </div>
    </footer>
  )
}
