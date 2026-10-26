'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useState } from 'react'

const links = [
  { href: '/dashboard', label: 'Dashboard', exact: true },
  { href: '/dashboard/seminars', label: 'Workshops' },
  { href: '/dashboard/templates', label: 'Class Templates' },
  { href: '/dashboard/conditions', label: 'Condition Pages' },
  { href: '/dashboard/instructors', label: 'Instructors' },
  { href: '/dashboard/registrations', label: 'Registrations' },
  { href: '/dashboard/coupons', label: 'Coupons' },
  { href: '/dashboard/coupon-usage', label: 'Coupon Usage' },
  { href: '/dashboard/appointments', label: 'Appointments' },
  { href: '/dashboard/contacts', label: 'Contacts' },
  { href: '/dashboard/testimonials', label: 'Testimonials' },
  { href: '/dashboard/video-testimonials', label: 'Video Testimonials' },
  { href: '/dashboard/settings', label: 'Settings' },
]

export default function DashboardSidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' })
    router.push('/login')
    router.refresh()
  }

  const isActive = (href: string, exact?: boolean) =>
    exact ? pathname === href : pathname === href || pathname.startsWith(href + '/')

  const navBody = (
    <>
      <Link href="/dashboard" onClick={() => setMobileOpen(false)} className="dash-sidebar-brand">
        <span className="dash-sidebar-logo-badge">
          <img
            src="/images/site/logo-joseph-rodin.png"
            alt="Joseph Rodin"
            style={{ height: '26px', width: 'auto', objectFit: 'contain', display: 'block' }}
          />
        </span>
        <span className="dash-sidebar-brand-label">Admin</span>
      </Link>

      <nav className="dash-nav">
        {links.map((link) => {
          const active = isActive(link.href, link.exact)
          return (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className={`dash-nav-link${active ? ' active' : ''}`}
            >
              <span className="dash-nav-dot" />
              {link.label}
            </Link>
          )
        })}
      </nav>

      <div className="dash-sidebar-foot">
        <Link href="/" target="_blank" className="dash-view-site">
          View Site ↗
        </Link>
        <button onClick={handleLogout} className="dash-logout-btn">
          Sign Out
        </button>
      </div>
    </>
  )

  return (
    <>
      {/* Mobile top bar */}
      <div className="dash-mobile-bar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', background: '#FDFAF6', borderRadius: '10px', padding: '5px 9px' }}>
            <img
              src="/images/site/logo-joseph-rodin.png"
              alt="Joseph Rodin"
              style={{ height: '18px', width: 'auto', objectFit: 'contain', display: 'block' }}
            />
          </span>
          <span style={{ fontSize: '11px', color: 'rgba(253,250,246,0.7)', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
            Admin
          </span>
        </div>
        <button onClick={() => setMobileOpen((v) => !v)} aria-label="Toggle menu" className="dash-mobile-toggle">
          {mobileOpen ? '✕' : '☰'}
        </button>
      </div>

      {/* Desktop sidebar */}
      <aside className="dash-sidebar">
        {navBody}
      </aside>

      {/* Mobile slide-down menu */}
      {mobileOpen && (
        <div
          className="dash-mobile-menu"
          style={{
            position: 'fixed',
            top: '60px',
            left: 0,
            right: 0,
            zIndex: 105,
            display: 'flex',
            flexDirection: 'column',
            maxHeight: 'calc(100vh - 60px)',
            overflowY: 'auto',
          }}
        >
          {navBody}
        </div>
      )}
    </>
  )
}
