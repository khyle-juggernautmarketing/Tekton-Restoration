'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'

export const NAV_OFFSET = '4.25rem'

export function Navbar() {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header
      className={`sticky top-0 z-50 border-b transition-all duration-300 ${
        scrolled
          ? 'border-slate-200/80 bg-white/95 shadow-sm backdrop-blur-md'
          : 'border-transparent bg-white/95 backdrop-blur-md'
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 lg:py-3.5">
        <Link
          href="/"
          className="flex min-h-12 shrink-0 items-center"
          aria-label="Tekton & Restoration home"
        >
          <span className="font-display text-lg font-extrabold tracking-tight sm:text-xl">
            <span className="text-tekton-navy">Tekton</span>{' '}
            <span className="text-tekton-gold">Restoration</span>
          </span>
        </Link>

        <a
          href="#lead-form"
          className="inline-flex min-h-12 items-center rounded-lg bg-tekton-gold px-5 py-2.5 text-xs font-bold uppercase tracking-wide text-tekton-navy shadow-md transition-all duration-200 hover:bg-[#d49535] sm:text-sm"
        >
          Get a Free Estimate
        </a>
      </div>
    </header>
  )
}
