import Nav from '@/components/layout/Nav'
import Footer from '@/components/layout/Footer'
import ScrollEffects from '@/components/ui/ScrollEffects'

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="public-shell">
      <Nav />
      <main id="main-content">{children}</main>
      <Footer />
      <ScrollEffects />
    </div>
  )
}
