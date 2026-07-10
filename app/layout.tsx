import type { Metadata } from 'next'
import { Playfair_Display, Montserrat } from 'next/font/google'
import './globals.css'

const playfair = Playfair_Display({
  subsets: ['latin'],
  weight: ['500', '600', '700', '800'],
  style: ['normal', 'italic'],
  variable: '--font-display',
  display: 'swap',
})

const montserrat = Montserrat({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600'],
  variable: '--font-body',
  display: 'swap',
})

export const metadata: Metadata = {
  metadataBase: new URL('https://josephrodin.com'),
  title: {
    default: 'Joseph Rodin — LMHC, LMT',
    template: '%s | Joseph Rodin',
  },
  description:
    'Integrative psychotherapy, somatic manual therapy, and professional seminar training in Seattle, WA. Joseph Rodin, LMHC · LMT · Certified Trager® Instructor.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${playfair.variable} ${montserrat.variable}`}>
      <body style={{ fontFamily: 'var(--font-body, Montserrat, sans-serif)' }}>
        <a href="#main-content" className="skip-to-main">Skip to main content</a>
        {children}
      </body>
    </html>
  )
}
