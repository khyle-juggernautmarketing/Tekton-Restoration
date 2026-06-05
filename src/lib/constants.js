export const BRAND_NAME = 'Tekton & Restoration'
export const BRAND_LEGAL = 'Tekton Restoration LLC'
export const BRAND_SHORT = 'Tekton'

export const PHONE_PRIMARY = '(555) 123-4567'
export const PHONE_PRIMARY_HREF = 'tel:+15551234567'

export const EMAIL = 'info@tektonrestorationllc.com'

export const ADDRESS_SHORT = 'Akron, Ohio'
export const ADDRESS_REGION = 'Greater Akron & Northeast Ohio Region'

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
  (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'http://127.0.0.1:3110')

export const HERO_BADGE = 'Local & Experienced — Serving Akron, OH & Surrounding Areas'

export const FOOTER_TAGLINE =
  'Storm damage restoration, weathered roof replacements, premium siding, and seamless insurance claim assistance for homeowners across Greater Akron and Northeast Ohio.'

export const PRIVACY_CONSENT_TEXT =
  'By clicking submit, you authorize Tekton & Restoration to text or call regarding this free quote under CCPA & TCPA privacy compliance standards.'

export const TESTIMONIALS = [
  {
    name: 'Gerald B.',
    quote:
      'Tekton Restoration made my roof replacement incredibly easy. They handled the insurance company completely and the project manager kept me informed every step of the way!',
    rating: 5,
  },
  {
    name: 'Leslie S.',
    quote:
      'Very knowledgeable crew. I had storm damage to both my siding and roof. They quickly tarped it, got the claim approved, and installed a beautiful new exterior. Highly recommend.',
    rating: 5,
  },
  {
    name: 'Gary F.',
    quote:
      'Respectful of our property, finished exactly on schedule, and cleaned up perfectly. The project management is top notch. It\'s rare to find contractors this professional.',
    rating: 5,
  },
]

export const TRUST_CHIPS = [
  { label: '10+ YEARS EXPERIENCE', highlight: '10+' },
  { label: '5-STAR REPUTATION', highlight: '5-STAR', stars: true },
  { label: 'FULLY LICENSED & INSURED', highlight: null },
]
