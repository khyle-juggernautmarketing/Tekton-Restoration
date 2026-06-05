import Link from 'next/link'
import { BRAND_NAME, EMAIL, PHONE_PRIMARY, PHONE_PRIMARY_HREF } from '@/lib/constants'

export const metadata = {
  title: 'Privacy Policy',
  robots: { index: true, follow: true },
}

export default function PrivacyPage() {
  return (
    <div className="min-h-screen overflow-hidden bg-white px-4 py-16">
      <article className="mx-auto max-w-3xl">
        <Link href="/" className="text-sm font-semibold text-tekton-gold hover:underline">
          ← Back to home
        </Link>
        <h1 className="font-display mt-6 text-3xl font-bold text-tekton-navy">Privacy Policy</h1>
        <p className="text-slate-600">Last updated: June 6, 2026</p>

        <section className="mt-8 space-y-4 text-slate-800">
          <p>
            {BRAND_NAME} (&quot;we,&quot; &quot;us,&quot; or &quot;our&quot;) respects your privacy.
            This policy describes how we collect, use, and protect information submitted through our
            website and lead forms.
          </p>
          <h2 className="text-xl font-bold text-tekton-navy">Information we collect</h2>
          <p>
            When you request a quote or inspection, we may collect your name, email, phone number,
            property address, service preferences, and timeline you provide voluntarily.
          </p>
          <h2 className="text-xl font-bold text-tekton-navy">How we use information</h2>
          <p>
            We use your information to schedule inspections, provide estimates, coordinate insurance
            claims, and communicate about your project. We do not sell your personal information.
          </p>
          <h2 className="text-xl font-bold text-tekton-navy">TCPA &amp; CCPA compliance</h2>
          <p>
            By submitting our form, you authorize us to contact you by phone or text regarding your
            request under applicable TCPA and CCPA standards. You may opt out of marketing messages
            at any time.
          </p>
          <h2 className="text-xl font-bold text-tekton-navy">Contact</h2>
          <p>
            Questions? Call{' '}
            <a href={PHONE_PRIMARY_HREF} className="font-semibold text-tekton-gold">
              {PHONE_PRIMARY}
            </a>{' '}
            or email{' '}
            <a href={`mailto:${EMAIL}`} className="font-semibold text-tekton-gold">
              {EMAIL}
            </a>
            .
          </p>
        </section>
      </article>
    </div>
  )
}
