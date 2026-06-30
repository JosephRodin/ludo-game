import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { getSession } from '@/lib/session'
import DashboardNav from '@/components/dashboard/DashboardNav'

export const metadata: Metadata = {
  robots: { index: false, follow: false },
}

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession()
  if (!session.isLoggedIn) redirect('/login')

  return (
    <div style={{ minHeight: '100vh', background: '#f4f4f4' }}>
      <DashboardNav />
      <main id="main-content" style={{ paddingTop: '64px' }}>{children}</main>
    </div>
  )
}
