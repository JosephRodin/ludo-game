'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'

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
  const [scrolled, setScrolled] = useState(false)

  const isHome = pathname === '/'
  // On the homepage, start transparent-over-the-hero-photo and only go solid on scroll.
  // Every other page keeps the existing solid nav, since their hero sections are flat-colored.
  const transparent = isHome && !scrolled

  useEffect(() => {
    if (!isHome) return
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [isHome])

  const textColor = transparent ? '#FDFAF6' : '#3D4852'
  const mutedTextColor = transparent ? 'rgba(253,250,246,0.75)' : '#53616B'

  return (
    <>
      <nav
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 100,
          background: transparent ? 'transparent' : 'rgba(253,250,246,0.92)',
          backdropFilter: transparent ? 'none' : 'blur(8px)',
          borderBottom: transparent ? 'none' : '1px solid #C8BDA5',
          padding: '0 48px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          height: '68px',
          transition: 'background 0.3s, border-color 0.3s',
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
            style={{
              height: '42px',
              width: '42px',
              objectFit: 'contain',
              filter: transparent ? 'brightness(0) invert(1)' : 'none',
            }}
          />
          <span style={{ display: 'flex', flexDirection: 'column' }}>
            <span
              style={{
                fontFamily: '"Cormorant Garamond", serif',
                fontSize: '19px',
                fontWeight: 600,
                letterSpacing: '0.04em',
                color: transparent ? '#FDFAF6' : '#1E1E1E',
                transition: 'color 0.3s',
              }}
            >
              Joseph Rodin
            </span>
            <span
              style={{
                fontSize: '10px',
                color: mutedTextColor,
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                marginTop: '-2px',
                transition: 'color 0.3s',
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
                  color: link.match(pathname) ? (transparent ? '#FDFAF6' : '#2C6E6A') : textColor,
                  textDecoration: 'none',
                  transition: 'color 0.2s',
                  borderBottom: link.match(pathname) ? `1px solid ${transparent ? '#FDFAF6' : '#2C6E6A'}` : 'none',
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
            background: transparent ? 'transparent' : '#2C6E6A',
            color: '#FDFAF6',
            border: transparent ? '1px solid rgba(253,250,246,0.7)' : 'none',
            padding: '9px 22px',
            fontFamily: 'Montserrat, sans-serif',
            fontSize: '12px',
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            cursor: 'pointer',
            textDecoration: 'none',
            transition: 'background 0.2s, border-color 0.2s',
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
              background: textColor,
              transition: 'background 0.3s',
            }}
          />
          <span
            style={{
              display: 'block',
              width: '22px',
              height: '2px',
              background: textColor,
              transition: 'background 0.3s',
            }}
          />
          <span
            style={{
              display: 'block',
              width: '22px',
              height: '2px',
              background: textColor,
              transition: 'background 0.3s',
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
              background: '#2C6E6A',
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
