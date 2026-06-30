'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'

export default function DashboardNav() {
  const pathname = usePathname()
  const router = useRouter()

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' })
    router.push('/login')
    router.refresh()
  }

  const links = [
    { href: '/dashboard/seminars', label: 'Seminars' },
    { href: '/dashboard/contacts', label: 'Contacts' },
    { href: '/dashboard/appointments', label: 'Appointments' },
    { href: '/', label: 'View Site ↗', external: true },
  ]

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(href + '/')

  return (
    <nav
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 100,
        background: '#1E5F5F',
        height: '64px',
        padding: '0 32px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '32px' }}>
        <Link
          href="/dashboard/seminars"
          style={{
            fontFamily: '"Cormorant Garamond", serif',
            fontSize: '18px',
            fontWeight: 600,
            color: '#FDFAF6',
            textDecoration: 'none',
            letterSpacing: '0.04em',
          }}
        >
          Joseph Rodin — Admin
        </Link>
        <div style={{ display: 'flex', gap: '4px' }}>
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              target={link.external ? '_blank' : undefined}
              style={{
                padding: '6px 16px',
                fontSize: '12px',
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                color:
                  !link.external && isActive(link.href)
                    ? '#FDFAF6'
                    : 'rgba(255,255,255,0.65)',
                textDecoration: 'none',
                background:
                  !link.external && isActive(link.href)
                    ? 'rgba(255,255,255,0.15)'
                    : 'transparent',
                borderRadius: '2px',
                transition: 'all 0.2s',
              }}
            >
              {link.label}
            </Link>
          ))}
        </div>
      </div>
      <button
        onClick={handleLogout}
        style={{
          background: 'rgba(255,255,255,0.15)',
          color: '#FDFAF6',
          border: '1px solid rgba(255,255,255,0.3)',
          padding: '6px 16px',
          fontFamily: 'Montserrat, sans-serif',
          fontSize: '11px',
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
          cursor: 'pointer',
        }}
      >
        Sign Out
      </button>
    </nav>
  )
}
