import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { getSession } from '@/lib/session'
import LoginForm from '@/components/dashboard/LoginForm'

export const metadata: Metadata = {
  title: 'Admin Login',
  robots: { index: false, follow: false },
}

export default async function LoginPage() {
  const session = await getSession()
  if (session.isLoggedIn) redirect('/dashboard')

  return (
    <div className="dash-auth-shell">
      <div className="dash-auth-card">
        <div style={{ marginBottom: '32px', textAlign: 'center' }}>
          <img
            src="/images/site/logo-joseph-rodin.png"
            alt="Joseph Rodin"
            style={{ height: '48px', width: 'auto', objectFit: 'contain', marginBottom: '16px' }}
          />
          <div
            style={{
              fontSize: '10px',
              color: '#53616B',
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              marginBottom: '24px',
            }}
          >
            Admin Dashboard
          </div>
          <h1 style={{ fontSize: '28px', fontWeight: 500, color: '#1E1E1E', marginBottom: '4px' }}>
            Sign In
          </h1>
          <p style={{ fontSize: '13px', color: '#53616B' }}>
            Access the administrative dashboard
          </p>
        </div>
        <LoginForm />
      </div>
    </div>
  )
}
