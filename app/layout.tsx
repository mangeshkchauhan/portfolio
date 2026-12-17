import type { Metadata, Viewport } from 'next'
import { site } from '@/data/site'
import { themeScript } from '@/lib/theme-script'
import { display, sans } from './fonts'
import './globals.css'

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: site.title,
  description: site.description,
  authors: [{ name: site.name, url: site.url }],
  alternates: { canonical: '/' },
  openGraph: { type: 'website', url: '/', siteName: site.name, title: site.title, description: site.description },
  twitter: { card: 'summary_large_image', title: site.title, description: site.description },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffd2bd' },
    { media: '(prefers-color-scheme: dark)', color: '#1b1440' },
  ],
}

const person = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: 'Mangesh Kumar',
  alternateName: 'Mangesh Kumar Chauhan',
  url: site.url,
  jobTitle: 'Senior Frontend Engineer',
  worksFor: { '@type': 'Organization', name: 'StayNow' },
  affiliation: { '@type': 'Organization', name: 'Milemarker Labs', url: 'https://milemarkerlabs.com' },
  description: site.description,
  sameAs: site.links.map((l) => l.href),
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning className={`${display.variable} ${sans.variable}`}>
      <body>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }} />
        <a href="#work" className="skip">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  )
}
