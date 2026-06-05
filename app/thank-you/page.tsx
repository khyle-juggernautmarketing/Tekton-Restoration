import type { Metadata } from 'next'
import Link from 'next/link'
import { CalendarCheck, CheckCircle2, Home, Phone } from 'lucide-react'
import {
  ADDRESS_REGION,
  BRAND_NAME,
  PHONE_PRIMARY,
  PHONE_PRIMARY_HREF,
} from '@/lib/constants'
import { formatDateLabel, formatSlotLabel, parseSlotKey, type SlotKey } from '@/lib/scheduling'

export const metadata: Metadata = {
  title: 'Appointment Confirmed',
  description: `Thank you for booking your free inspection with ${BRAND_NAME}.`,
  robots: { index: false, follow: false },
}

type Props = {
  searchParams: Promise<{ slot?: string; name?: string }>
}

export default async function ThankYouPage({ searchParams }: Props) {
  const params = await searchParams
  const slot = (params.slot ?? '').trim() as SlotKey
  const name = (params.name ?? '').trim()
  const parsed = slot ? parseSlotKey(slot) : null
  const appointmentLine =
    parsed && slot
      ? `${formatDateLabel(parsed.dateKey)} at ${formatSlotLabel(slot)}`
      : null

  return (
    <div className="min-h-screen overflow-hidden bg-slate-50">
      <header className="border-b border-slate-800 bg-[#0B1B2D]">
        <div className="mx-auto flex max-w-3xl items-center justify-center px-4 py-5">
          <Link href="/" className="flex items-center" aria-label={`${BRAND_NAME} home`}>
            <span className="font-display text-lg font-extrabold tracking-tight sm:text-xl">
              <span className="text-white">Tekton</span>{' '}
              <span className="text-tekton-gold">Restoration</span>
            </span>
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 py-12 sm:py-16">
        <div className="animate-form-success rounded-2xl border border-slate-200/80 bg-white p-8 shadow-card-lg sm:p-10">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-amber-50">
            <CheckCircle2 className="h-12 w-12 text-emerald-600" strokeWidth={2} aria-hidden />
          </div>

          <h1 className="font-display mt-6 text-center text-2xl font-bold text-tekton-navy sm:text-3xl">
            {name ? `Thank you, ${name.split(' ')[0]}!` : 'Thank You!'}
          </h1>
          <p className="mt-3 text-center text-base text-slate-600">
            Your free inspection request is confirmed. Our Akron team will be ready for your on-site
            visit — storm damage experts with top-tier project management.
          </p>

          {appointmentLine && (
            <div className="mt-8 flex items-start gap-4 rounded-xl border-2 border-tekton-gold/20 bg-amber-50 p-5">
              <CalendarCheck className="mt-0.5 h-6 w-6 shrink-0 text-tekton-gold" aria-hidden />
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-tekton-gold">
                  Scheduled inspection
                </p>
                <p className="mt-1 text-lg font-bold text-tekton-navy">{appointmentLine}</p>
                <p className="mt-1 text-sm text-slate-600">
                  Eastern Time (EST) · 90-minute inspection window reserved
                </p>
              </div>
            </div>
          )}

          <ul className="mt-8 space-y-3 text-sm text-slate-600">
            <li className="flex gap-2">
              <span className="font-bold text-tekton-gold">1.</span>
              You&apos;ll receive a confirmation text or email shortly.
            </li>
            <li className="flex gap-2">
              <span className="font-bold text-tekton-gold">2.</span>
              Our inspector will arrive during your reserved window.
            </li>
            <li className="flex gap-2">
              <span className="font-bold text-tekton-gold">3.</span>
              For active storm leaks, call our team immediately.
            </li>
          </ul>

          <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <a
              href={PHONE_PRIMARY_HREF}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-tekton-gold px-6 text-sm font-bold text-tekton-navy shadow-lg transition-all duration-300 hover:bg-[#d49535]"
            >
              <Phone className="h-4 w-4" aria-hidden />
              {PHONE_PRIMARY}
            </a>
            <Link
              href="/"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border-2 border-slate-200 px-6 text-sm font-bold text-tekton-navy transition-all duration-300 hover:border-tekton-gold hover:bg-amber-50"
            >
              <Home className="h-4 w-4" aria-hidden />
              Back to home
            </Link>
          </div>
        </div>

        <p className="mt-8 text-center text-xs text-slate-500">
          10+ Years Experience · Serving {ADDRESS_REGION}
        </p>
      </main>
    </div>
  )
}
