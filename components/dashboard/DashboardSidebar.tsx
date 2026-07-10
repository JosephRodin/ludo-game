'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useState } from 'react'
import { SIDEBAR_WIDTH } from '@/lib/dashboardLayout'

const links = [
  { href: '/dashboard', label: 'Dashboard', exact: true },
  { href: '/dashboard/seminars', label: 'Seminars' },
  { href: '/dashboard/instructors', label: 'Instructors' },
  { href: '/dashboard/registrations', label: 'Registrations' },
  { href: '/dashboard/appointments', label: 'Appointments' },
  { href: '/dashboard/contacts', label: 'Contacts' },
  { href: '/dashboard/testimonials', label: 'Testimonials' },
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
      <Link
        href="/dashboard"
        onClick={() => setMobileOpen(false)}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          padding: '20px 20px',
          textDecoration: 'none',
          borderBottom: '1px solid rgba(255,255,255,0.12)',
        }}
      >
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            background: '#FDFAF6',
            borderRadius: '8px',
            padding: '6px 10px',
            flexShrink: 0,
          }}
        >
          <img
            src="/images/site/logo-joseph-rodin.png"
            alt="Joseph Rodin"
            style={{ height: '26px', width: 'auto', objectFit: 'contain', display: 'block' }}
          />
        </span>
        <span style={{ fontSize: '10px', color: 'rgba(253,250,246,0.6)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
          Admin
        </span>
      </Link>

      <nav style={{ padding: '16px 12px', display: 'flex', flexDirection: 'column', gap: '2px', flex: 1 }}>
        {links.map((link) => {
          const active = isActive(link.href, link.exact)
          return (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              style={{
                padding: '10px 14px',
                fontSize: '13px',
                letterSpacing: '0.04em',
                color: active ? '#FDFAF6' : 'rgba(253,250,246,0.68)',
                background: active ? 'rgba(255,255,255,0.14)' : 'transparent',
                textDecoration: 'none',
                borderRadius: '3px',
                transition: 'all 0.2s',
              }}
            >
              {link.label}
            </Link>
          )
        })}
      </nav>

      <div style={{ padding: '16px 12px', borderTop: '1px solid rgba(255,255,255,0.12)', display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <Link
          href="/"
          target="_blank"
          style={{
            padding: '10px 14px',
            fontSize: '12px',
            letterSpacing: '0.06em',
            textTransform: 'uppercase',
            color: 'rgba(253,250,246,0.68)',
            textDecoration: 'none',
          }}
        >
          View Site ↗
        </Link>
        <button
          onClick={handleLogout}
          style={{
            background: 'rgba(255,255,255,0.1)',
            color: '#FDFAF6',
            border: '1px solid rgba(255,255,255,0.25)',
            padding: '10px 14px',
            fontFamily: 'Montserrat, sans-serif',
            fontSize: '11px',
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            cursor: 'pointer',
            borderRadius: '3px',
          }}
        >
          Sign Out
        </button>
      </div>
    </>
  )

  return (
    <>
      {/* Mobile top bar */}
      <div
        className="dashboard-mobile-bar"
        style={{
          display: 'none',
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          height: '56px',
          background: '#1E5F5F',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 16px',
          zIndex: 110,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', background: '#FDFAF6', borderRadius: '7px', padding: '4px 8px' }}>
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
        <button
          onClick={() => setMobileOpen((v) => !v)}
          aria-label="Toggle menu"
          style={{ background: 'none', border: 'none', color: '#FDFAF6', fontSize: '22px', cursor: 'pointer', padding: '4px 8px' }}
        >
          {mobileOpen ? '✕' : '☰'}
        </button>
      </div>

      {/* Desktop sidebar */}
      <aside
        className="dashboard-sidebar-desktop"
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          bottom: 0,
          width: `${SIDEBAR_WIDTH}px`,
          background: '#1E5F5F',
          display: 'flex',
          flexDirection: 'column',
          zIndex: 100,
        }}
      >
        {navBody}
      </aside>

      {/* Mobile slide-down menu */}
      {mobileOpen && (
        <div
          className="dashboard-mobile-menu"
          style={{
            display: 'none',
            position: 'fixed',
            top: '56px',
            left: 0,
            right: 0,
            bottom: 0,
            background: '#1E5F5F',
            zIndex: 105,
            flexDirection: 'column',
            overflowY: 'auto',
          }}
        >
          {navBody}
        </div>
      )}

      <style>{`
        @media (max-width: 900px) {
          .dashboard-sidebar-desktop { display: none !important; }
          .dashboard-mobile-bar { display: flex !important; }
          .dashboard-mobile-menu { display: flex !important; }
        }
      `}</style>
    </>
  )
}
