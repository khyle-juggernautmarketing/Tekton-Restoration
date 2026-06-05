import { Star } from 'lucide-react'
import { PHONE_PRIMARY, PHONE_PRIMARY_HREF, TESTIMONIALS } from '@/lib/constants'

export function SocialProof() {
  return (
    <section className="bg-white px-4 py-16">
      <div className="mx-auto max-w-7xl">
        <div className="text-center">
          <h2 className="font-display text-3xl font-extrabold tracking-tight text-[#0B1B2D] sm:text-4xl">
            Our Reputation
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-base text-slate-600 sm:text-lg">
            Trusted by homeowners across Greater Akron and Northeast Ohio — backed by a consistent
            5-star feedback loop from regional customers.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-3">
          {TESTIMONIALS.map((review) => (
            <article
              key={review.name}
              className="rounded-2xl border border-slate-100 bg-slate-50 p-6 transition-all duration-300 hover:shadow-md"
            >
              <div className="flex gap-0.5" aria-label={`${review.rating} out of 5 stars`}>
                {[...Array(review.rating)].map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-tekton-gold text-tekton-gold" aria-hidden />
                ))}
              </div>
              <blockquote className="mt-4 text-sm leading-relaxed text-slate-700">
                &ldquo;{review.quote}&rdquo;
              </blockquote>
              <footer className="mt-5 border-t border-slate-200 pt-4">
                <cite className="not-italic">
                  <p className="font-semibold text-tekton-navy">{review.name}</p>
                </cite>
              </footer>
            </article>
          ))}
        </div>

        <div className="mt-12 rounded-2xl border border-tekton-gold/30 bg-tekton-navy px-6 py-8 text-center sm:px-10">
          <p className="text-base font-semibold leading-relaxed text-white sm:text-lg">
            Ready to Restore Your Home? Don&apos;t wait until a small leak becomes a massive
            headache. Call{' '}
            <a
              href={PHONE_PRIMARY_HREF}
              className="whitespace-nowrap font-bold text-tekton-gold underline decoration-tekton-gold/50 underline-offset-2 hover:text-white"
            >
              {PHONE_PRIMARY}
            </a>{' '}
            for a Free, No-Obligation Inspection.
          </p>
        </div>
      </div>
    </section>
  )
}
