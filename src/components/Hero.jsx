import { Star } from 'lucide-react'
import { HERO_BADGE, TRUST_CHIPS } from '@/lib/constants'
import { LeadForm } from '@/components/LeadForm'
import { NAV_OFFSET } from '@/components/Navbar'

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-[#3A4A5B]">
      <div
        className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 px-4 py-16 lg:grid-cols-12"
        style={{ paddingTop: `calc(${NAV_OFFSET} + 2rem)` }}
      >
        <div className="lg:col-span-7">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-semibold text-white shadow-sm backdrop-blur-sm sm:text-sm">
            <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]" aria-hidden />
            {HERO_BADGE}
          </span>

          <h1 className="mt-6 font-display text-3xl font-extrabold leading-tight tracking-tight text-white text-balance sm:text-4xl lg:text-5xl">
            Akron&apos;s Most Trusted Restorer: SCHEDULE YOUR{' '}
            <span className="text-[#E2A541]">FREE</span> NEXT-DAY INSPECTION
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-200 sm:text-lg">
            We deal with storm damage, weathered roofs, and completely new builds. Trust the experts
            with years of experience and top-tier project management.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            {TRUST_CHIPS.map((chip) => (
              <div
                key={chip.label}
                className="flex items-center gap-2 rounded-lg border border-white/25 bg-white/10 px-4 py-2.5 text-xs font-bold uppercase tracking-wide text-white backdrop-blur-sm sm:text-sm"
              >
                {chip.stars && (
                  <span className="flex gap-0.5" aria-hidden>
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="h-3.5 w-3.5 fill-tekton-gold text-tekton-gold" />
                    ))}
                  </span>
                )}
                {chip.highlight ? (
                  <span>
                    <span className="text-tekton-gold">{chip.highlight}</span>
                    {chip.label.replace(chip.highlight, '')}
                  </span>
                ) : (
                  chip.label
                )}
              </div>
            ))}
          </div>
        </div>

        <div id="lead-form" className="lg:col-span-5">
          <LeadForm />
        </div>
      </div>
    </section>
  )
}
