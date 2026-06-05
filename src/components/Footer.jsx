import Link from 'next/link'
import {
  ADDRESS_REGION,
  BRAND_LEGAL,
  BRAND_NAME,
  EMAIL,
  FOOTER_TAGLINE,
  PHONE_PRIMARY,
  PHONE_PRIMARY_HREF,
} from '@/lib/constants'

export function Footer() {
  return (
    <footer className="bg-[#0B1B2D] px-4 py-12 text-slate-400">
      <div className="mx-auto max-w-7xl">
        <div className="text-center">
          <p className="font-display text-xl font-bold text-white">{BRAND_NAME}</p>
          <p className="mx-auto mt-1 text-sm text-slate-500">{BRAND_LEGAL}</p>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed">{FOOTER_TAGLINE}</p>

          <div className="mt-6 flex flex-col items-center gap-2 text-sm sm:flex-row sm:justify-center sm:gap-6">
            <a
              href={PHONE_PRIMARY_HREF}
              className="font-semibold text-white transition-colors hover:text-tekton-gold"
            >
              {PHONE_PRIMARY}
            </a>
            <span className="hidden text-slate-600 sm:inline" aria-hidden>
              |
            </span>
            <a
              href={`mailto:${EMAIL}`}
              className="transition-colors hover:text-tekton-gold"
            >
              {EMAIL}
            </a>
          </div>

          <p className="mt-2 text-xs text-slate-500">Serving {ADDRESS_REGION}</p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-4 text-xs">
            <Link href="/privacy" className="transition-colors hover:text-tekton-gold">
              Privacy Policy
            </Link>
            <Link href="/terms" className="transition-colors hover:text-tekton-gold">
              Terms of Service
            </Link>
          </div>
        </div>

        <div className="mt-10 border-t border-slate-800 pt-8 text-center text-xs">
          <p>&copy; 2026 Tekton &amp; Restoration. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}
