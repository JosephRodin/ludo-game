import type { Metadata } from 'next'
import prisma from '@/lib/prisma'
import ChangePasswordForm from '@/components/dashboard/ChangePasswordForm'
import SiteSettingsForm from '@/components/dashboard/SiteSettingsForm'
import HeroImageForm from '@/components/dashboard/HeroImageForm'

export const metadata: Metadata = { title: 'Settings | Admin' }

export default async function SettingsPage() {
  const settings = await prisma.siteSettings.upsert({
    where: { id: 'singleton' },
    update: {},
    create: { id: 'singleton' },
  })

  return (
    <div style={{ maxWidth: '760px' }}>
      <div className="dash-page-head">
        <h1>Settings</h1>
        <p>Manage site-wide configuration and account security</p>
      </div>

      <div className="dash-card dash-card-pad" style={{ marginBottom: '24px' }}>
        <h3 className="dash-form-section-title">Homepage Hero Photo</h3>
        <HeroImageForm initialHeroImageUrl={settings.heroImageUrl ?? ''} />
      </div>

      <div className="dash-card dash-card-pad" style={{ marginBottom: '24px' }}>
        <h3 className="dash-form-section-title">Site Video</h3>
        <SiteSettingsForm initialHeroVideoUrl={settings.heroVideoUrl ?? ''} />
      </div>

      <div className="dash-card dash-card-pad">
        <h3 className="dash-form-section-title">Change Password</h3>
        <ChangePasswordForm />
      </div>
    </div>
  )
}
