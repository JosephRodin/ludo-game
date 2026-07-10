import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { getSession } from '@/lib/session'
import DashboardSidebar from '@/components/dashboard/DashboardSidebar'
import { SIDEBAR_WIDTH } from '@/lib/dashboardLayout'

export const metadata: Metadata = {
  robots: { index: false, follow: false },
}

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession()
  if (!session.isLoggedIn) redirect('/login')

  return (
    <div style={{ minHeight: '100vh', background: '#F5EDE0' }}>
      <DashboardSidebar />
      <main
        id="main-content"
        className="dashboard-main"
        style={{ marginLeft: `${SIDEBAR_WIDTH}px`, minHeight: '100vh' }}
      >
        {children}
      </main>
      <style>{`
        @media (max-width: 900px) {
          .dashboard-main { margin-left: 0 !important; padding-top: 56px; }
        }
      `}</style>
    </div>
  )
}
