import type { MetadataRoute } from 'next'
import { BRAND_NAME } from '@/lib/constants'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: BRAND_NAME,
    short_name: 'Tekton',
    description:
      'Storm damage restoration, roof replacements, premium siding, and insurance claim assistance in Akron, OH.',
    start_url: '/',
    display: 'standalone',
    background_color: '#0B1B2D',
    theme_color: '#0B1B2D',
    orientation: 'portrait-primary',
    icons: [
      { src: '/favicon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
    ],
  }
}
