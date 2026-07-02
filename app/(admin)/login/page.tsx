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
    <div
      style={{
        minHeight: '100vh',
        background: 'linear-gradient(160deg, #F1E7D6 0%, #EAE0C8 55%, #D8EBD9 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '40px 20px',
      }}
    >
      <div
        style={{
          background: '#FDFAF6',
          padding: '48px 40px',
          width: '100%',
          maxWidth: '400px',
          border: '1px solid #C8BDA5',
          boxShadow: '0 20px 60px rgba(30,95,95,0.12)',
        }}
      >
        <div style={{ marginBottom: '32px', textAlign: 'center' }}>
          <img
            src="/images/site/logo-mark-nav.png"
            alt="Joseph Rodin"
            style={{ height: '56px', width: '56px', objectFit: 'contain', marginBottom: '16px' }}
          />
          <div
            style={{
              fontFamily: '"Cormorant Garamond", serif',
              fontSize: '22px',
              fontWeight: 600,
              letterSpacing: '0.04em',
              color: '#1E1E1E',
            }}
          >
            Joseph Rodin
          </div>
          <div
            style={{
              fontSize: '10px',
              color: '#53616B',
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              marginTop: '-2px',
              marginBottom: '24px',
            }}
          >
            Admin Dashboard
          </div>
          <h1
            style={{
              fontFamily: '"Cormorant Garamond", serif',
              fontSize: '28px',
              fontWeight: 400,
              color: '#1E1E1E',
              marginBottom: '4px',
            }}
          >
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
