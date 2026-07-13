import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { getSession } from '@/lib/session'
import DashboardSidebar from '@/components/dashboard/DashboardSidebar'

export const metadata: Metadata = {
  robots: { index: false, follow: false },
}

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession()
  if (!session.isLoggedIn) redirect('/login')

  return (
    <div style={{ minHeight: '100vh', background: '#F5EDE0' }}>
      <DashboardSidebar />
      <main id="main-content" className="dash-main">
        {children}
      </main>
    </div>
  )
}
