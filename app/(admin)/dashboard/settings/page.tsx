import type { Metadata } from 'next'
import prisma from '@/lib/prisma'
import ChangePasswordForm from '@/components/dashboard/ChangePasswordForm'
import SiteSettingsForm from '@/components/dashboard/SiteSettingsForm'

export const metadata: Metadata = { title: 'Settings — Admin' }

export default async function SettingsPage() {
  const settings = await prisma.siteSettings.upsert({
    where: { id: 'singleton' },
    update: {},
    create: { id: 'singleton' },
  })

  return (
    <div style={{ padding: '40px 32px', maxWidth: '760px' }}>
      <h1
        style={{
          fontFamily: '"Cormorant Garamond", serif',
          fontSize: '32px',
          fontWeight: 400,
          color: '#1E1E1E',
          marginBottom: '32px',
        }}
      >
        Settings
      </h1>

      <div style={{ background: '#FDFAF6', border: '1px solid #C8BDA5', padding: '28px 28px', marginBottom: '24px' }}>
        <h3 style={{ fontFamily: '"Cormorant Garamond", serif', fontSize: '20px', fontWeight: 500, color: '#1E1E1E', marginBottom: '20px' }}>
          Site Video
        </h3>
        <SiteSettingsForm initialHeroVideoUrl={settings.heroVideoUrl ?? ''} />
      </div>

      <div style={{ background: '#FDFAF6', border: '1px solid #C8BDA5', padding: '28px 28px' }}>
        <h3 style={{ fontFamily: '"Cormorant Garamond", serif', fontSize: '20px', fontWeight: 500, color: '#1E1E1E', marginBottom: '20px' }}>
          Change Password
        </h3>
        <ChangePasswordForm />
      </div>
    </div>
  )
}
