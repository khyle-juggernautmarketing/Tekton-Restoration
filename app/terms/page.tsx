import Link from 'next/link'
import { BRAND_NAME, PHONE_PRIMARY, PHONE_PRIMARY_HREF } from '@/lib/constants'

export const metadata = {
  title: 'Terms of Service',
  robots: { index: true, follow: true },
}

export default function TermsPage() {
  return (
    <div className="min-h-screen overflow-hidden bg-white px-4 py-16">
      <article className="mx-auto max-w-3xl">
        <Link href="/" className="text-sm font-semibold text-tekton-gold hover:underline">
          ← Back to home
        </Link>
        <h1 className="font-display mt-6 text-3xl font-bold text-tekton-navy">Terms of Service</h1>
        <p className="text-slate-600">Last updated: June 6, 2026</p>

        <section className="mt-8 space-y-4 text-slate-800">
          <p>
            By using the {BRAND_NAME} website and submitting a lead form, you agree to these terms.
            Our free inspections and estimates are provided without obligation unless a written
            contract is signed.
          </p>
          <h2 className="text-xl font-bold text-tekton-navy">Services</h2>
          <p>
            We provide storm damage restoration, roofing, siding, and insurance claim assistance in
            Greater Akron and Northeast Ohio. All work is subject to on-site evaluation and written
            agreement.
          </p>
          <h2 className="text-xl font-bold text-tekton-navy">Appointments</h2>
          <p>
            Scheduled inspection times are reserved in Eastern Time (EST). Please provide accurate
            contact information so our team can confirm your appointment.
          </p>
          <h2 className="text-xl font-bold text-tekton-navy">Contact</h2>
          <p>
            For questions about these terms, call{' '}
            <a href={PHONE_PRIMARY_HREF} className="font-semibold text-tekton-gold">
              {PHONE_PRIMARY}
            </a>
            .
          </p>
        </section>
      </article>
    </div>
  )
}
