'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'

const navLinks = [
  { href: '/', label: 'Home', match: (p: string) => p === '/' },
  {
    href: '/seminars',
    label: 'Seminars',
    match: (p: string) => p.startsWith('/seminars'),
  },
  {
    href: '/psychotherapy',
    label: 'Psychotherapy',
    match: (p: string) => p === '/psychotherapy',
  },
  {
    href: '/manual-therapy',
    label: 'Manual Therapy',
    match: (p: string) => p === '/manual-therapy',
  },
  { href: '/about', label: 'About', match: (p: string) => p === '/about' },
]

export default function Nav() {
  const pathname = usePathname()
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <>
      <nav
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 100,
          background: 'rgba(253,250,246,0.92)',
          backdropFilter: 'blur(8px)',
          borderBottom: '1px solid #C8BDA5',
          padding: '0 48px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          height: '68px',
        }}
      >
        {/* Logo */}
        <Link
          href="/"
          style={{ display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none' }}
        >
          <img
            src="/images/site/logo-mark-nav.png"
            alt="Joseph Rodin Therapy"
            style={{ height: '42px', width: '42px', objectFit: 'contain' }}
          />
          <span style={{ display: 'flex', flexDirection: 'column' }}>
            <span
              style={{
                fontFamily: '"Cormorant Garamond", serif',
                fontSize: '19px',
                fontWeight: 600,
                letterSpacing: '0.04em',
                color: '#1E1E1E',
              }}
            >
              Joseph Rodin
            </span>
            <span
              style={{
                fontSize: '10px',
                color: '#53616B',
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                marginTop: '-2px',
              }}
            >
              LMHC · LMT
            </span>
          </span>
        </Link>

        {/* Desktop links */}
        <ul
          style={{
            display: 'flex',
            gap: '36px',
            listStyle: 'none',
            margin: 0,
            padding: 0,
          }}
          className="nav-desktop-links"
        >
          {navLinks.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                style={{
                  fontSize: '12px',
                  letterSpacing: '0.1em',
                  textTransform: 'uppercase',
                  color: link.match(pathname) ? '#1E5F5F' : '#3D4852',
                  textDecoration: 'none',
                  transition: 'color 0.2s',
                  borderBottom: link.match(pathname) ? '1px solid #1E5F5F' : 'none',
                  paddingBottom: '2px',
                }}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        {/* Desktop CTA */}
        <Link
          href="/contact"
          className="nav-cta-desktop"
          style={{
            background: '#1E5F5F',
            color: '#FDFAF6',
            border: 'none',
            padding: '9px 22px',
            fontFamily: 'Montserrat, sans-serif',
            fontSize: '12px',
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            cursor: 'pointer',
            textDecoration: 'none',
            transition: 'background 0.2s',
          }}
        >
          Get in Touch
        </Link>

        {/* Hamburger */}
        <button
          className="nav-hamburger"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
          style={{
            display: 'none',
            flexDirection: 'column',
            gap: '5px',
            cursor: 'pointer',
            padding: '6px',
            background: 'none',
            border: 'none',
          }}
        >
          <span
            style={{
              display: 'block',
              width: '22px',
              height: '2px',
              background: '#3D4852',
            }}
          />
          <span
            style={{
              display: 'block',
              width: '22px',
              height: '2px',
              background: '#3D4852',
            }}
          />
          <span
            style={{
              display: 'block',
              width: '22px',
              height: '2px',
              background: '#3D4852',
            }}
          />
        </button>
      </nav>

      {/* Mobile menu */}
      {menuOpen && (
        <div
          style={{
            position: 'fixed',
            top: '68px',
            left: 0,
            right: 0,
            zIndex: 99,
            background: 'rgba(253,250,246,0.98)',
            backdropFilter: 'blur(8px)',
            borderBottom: '1px solid #C8BDA5',
            padding: '20px 24px 28px',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMenuOpen(false)}
              style={{
                display: 'block',
                padding: '14px 0',
                fontSize: '15px',
                color: '#3D4852',
                textDecoration: 'none',
                borderBottom: '1px solid #C8BDA5',
              }}
            >
              {link.label}
            </Link>
          ))}
          <Link
            href="/contact"
            onClick={() => setMenuOpen(false)}
            style={{
              marginTop: '16px',
              display: 'block',
              textAlign: 'center',
              background: '#1E5F5F',
              color: '#FDFAF6',
              padding: '14px',
              fontFamily: 'Montserrat, sans-serif',
              fontSize: '12px',
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              textDecoration: 'none',
            }}
          >
            Get in Touch
          </Link>
        </div>
      )}

      <style>{`
        @media (max-width: 768px) {
          .nav-desktop-links { display: none !important; }
          .nav-cta-desktop { display: none !important; }
          .nav-hamburger { display: flex !important; }
          nav { padding: 0 20px !important; height: 60px !important; }
        }
      `}</style>
    </>
  )
}
