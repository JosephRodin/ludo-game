'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'

const navLinks = [
  { href: '/', label: 'Home', match: (p: string) => p === '/' },
  {
    href: '/workshops',
    label: 'Workshops',
    match: (p: string) => p.startsWith('/workshops'),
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

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    setMenuOpen(false)
  }, [pathname])

  return (
    <header className={`site-header${scrolled ? ' is-scrolled' : ''}`}>
      <div className="nav-shell">
        <Link href="/" className="brand" aria-label="Joseph Rodin home">
          <img src="/images/site/logo-joseph-rodin.png" alt="Joseph Rodin" className="brand-logo" />
        </Link>

        <nav className="nav-links" aria-label="Main navigation">
          {navLinks.map((link) => (
            <Link key={link.href} href={link.href} className={link.match(pathname) ? 'active' : ''}>
              {link.label}
            </Link>
          ))}
        </nav>

        <Link href="/contact" className="nav-cta">
          Get in Touch
        </Link>

        <button
          className={`menu-toggle${menuOpen ? ' is-open' : ''}`}
          onClick={() => setMenuOpen((v) => !v)}
          aria-label="Toggle menu"
          aria-expanded={menuOpen}
        >
          <span />
          <span />
          <span />
        </button>
      </div>

      {menuOpen && (
        <nav className="mobile-nav" aria-label="Mobile navigation">
          {navLinks.map((link) => (
            <Link key={link.href} href={link.href} className={link.match(pathname) ? 'active' : ''}>
              {link.label}
            </Link>
          ))}
          <Link href="/contact" className="nav-cta">
            Get in Touch
          </Link>
        </nav>
      )}
    </header>
  )
}
