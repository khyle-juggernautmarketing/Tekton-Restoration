import type { Metadata, Viewport } from 'next'
import { Inter, Montserrat } from 'next/font/google'
import {
  ADDRESS_REGION,
  BRAND_NAME,
  EMAIL,
  SITE_URL,
} from '@/lib/constants'
import './globals.css'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
  preload: true,
})

const montserrat = Montserrat({
  subsets: ['latin'],
  weight: ['600', '700', '800'],
  variable: '--font-montserrat',
  display: 'swap',
  preload: true,
})

const defaultDescription =
  'Tekton & Restoration — storm damage restoration, roof replacements, premium siding, and insurance claim assistance in Akron, OH and Greater Northeast Ohio. 10+ years experience. Free next-day inspections.'

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#0B1B2D' },
    { media: '(prefers-color-scheme: dark)', color: '#0B1B2D' },
  ],
  colorScheme: 'light',
}

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: BRAND_NAME,
  title: {
    default: 'Tekton & Restoration | Akron OH Storm Damage & Roof Restoration',
    template: `%s | ${BRAND_NAME}`,
  },
  description: defaultDescription,
  keywords: [
    'Tekton Restoration Akron OH',
    'storm damage restoration Akron',
    'roof replacement Northeast Ohio',
    'insurance claim assistance Akron',
    'premium siding Akron Ohio',
    'free roof inspection Akron',
    'emergency roof repair Akron',
    'Akron roofing contractor',
  ],
  authors: [{ name: BRAND_NAME, url: SITE_URL }],
  creator: BRAND_NAME,
  publisher: BRAND_NAME,
  formatDetection: { telephone: true, email: true, address: true },
  alternates: { canonical: SITE_URL },
  icons: {
    icon: [{ url: '/favicon.svg', type: 'image/svg+xml' }],
    apple: [{ url: '/favicon.svg', type: 'image/svg+xml' }],
    shortcut: '/favicon.svg',
  },
  openGraph: {
    title: "Tekton & Restoration | Akron's Most Trusted Restorer",
    description: defaultDescription,
    type: 'website',
    locale: 'en_US',
    url: SITE_URL,
    siteName: BRAND_NAME,
    images: [{ url: '/favicon.svg', width: 457, height: 123, alt: `${BRAND_NAME} logo` }],
  },
  twitter: {
    card: 'summary',
    title: 'Tekton & Restoration | Akron OH Restoration Experts',
    description: defaultDescription,
    images: ['/favicon.svg'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 },
  },
  category: 'construction',
  other: {
    'geo.region': 'US-OH',
    'geo.placename': 'Akron',
  },
}

const localBusinessJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'RoofingContractor',
  name: BRAND_NAME,
  url: SITE_URL,
  logo: `${SITE_URL}/favicon.svg`,
  image: `${SITE_URL}/favicon.svg`,
  telephone: '+15551234567',
  email: EMAIL,
  description: defaultDescription,
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Akron',
    addressRegion: 'OH',
    addressCountry: 'US',
  },
  geo: {
    '@type': 'GeoCoordinates',
    latitude: 41.0814,
    longitude: -81.519,
  },
  areaServed: {
    '@type': 'AdministrativeArea',
    name: ADDRESS_REGION,
  },
  priceRange: '$$',
  aggregateRating: {
    '@type': 'AggregateRating',
    ratingValue: '5',
    reviewCount: '3',
    bestRating: '5',
  },
  knowsAbout: [
    'Storm damage restoration',
    'Roof replacement',
    'Premium siding',
    'Insurance claim assistance',
    'Emergency roof repair',
  ],
}

const webPageJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebPage',
  name: `${BRAND_NAME} — Akron OH Storm Damage & Restoration`,
  description: defaultDescription,
  url: SITE_URL,
  inLanguage: 'en-US',
  isPartOf: { '@type': 'WebSite', name: BRAND_NAME, url: SITE_URL },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${montserrat.variable}`}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessJsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageJsonLd) }}
        />
      </head>
      <body className="font-sans antialiased" data-site="tekton-restoration">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[200] focus:rounded-lg focus:bg-tekton-gold focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-tekton-navy"
        >
          Skip to main content
        </a>
        {children}
      </body>
    </html>
  )
}
