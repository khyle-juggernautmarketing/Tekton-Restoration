'use client'

import {
  Building2,
  Calendar,
  Home,
  Loader2,
  MapPin,
  Search,
  Zap,
} from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useRef, useState } from 'react'
import { AppointmentCalendar } from '@/components/AppointmentCalendar'
import { PHONE_PRIMARY, PRIVACY_CONSENT_TEXT } from '@/lib/constants'
import { SERVICE_OPTIONS, TIMELINE_OPTIONS } from '@/lib/formOptions'
import {
  getRemainingCalendarTimeoutMs,
  markCalendarWebhookSentClient,
  markFormOnlyWebhookSentClient,
  readPendingLead,
  savePendingLead,
  wasCalendarWebhookSentClient,
  wasFormOnlyWebhookSentClient,
} from '@/lib/leadFormSession'

const STEPS = [
  { id: 1, title: 'What service do you need?' },
  { id: 2, title: 'Schedule Your Free Next-Day Inspection — How soon do you need us?' },
  { id: 3, title: 'Your contact details' },
  { id: 4, title: 'Pick your appointment date & time (EST)' },
]

const TOTAL_STEPS = 4

const HTML_TAG = /<[^>]*>/g
const inputClass =
  'min-h-12 w-full touch-manipulation rounded-xl border border-slate-200 bg-white px-4 text-base text-slate-900 placeholder:text-slate-400 focus:border-tekton-gold focus:outline-none focus:ring-2 focus:ring-tekton-gold/25 sm:text-sm'

const ICON_MAP = {
  home: Home,
  building: Building2,
  zap: Zap,
  calendar: Calendar,
  search: Search,
}

const initialForm = {
  service: '',
  timeline: '',
  name: '',
  email: '',
  phone: '',
  address: '',
  privacyAccepted: false,
}

function sanitizeInput(value) {
  return value.replace(HTML_TAG, '').replace(/[\u0000-\u001F\u007F]/g, '')
}

function parseApiError(body, status) {
  if (body) {
    if (typeof body.error === 'string' && body.error.trim()) return body.error
    if (typeof body.message === 'string' && body.message.trim()) return body.message
  }
  if (status === 409) return 'That time was just booked. Please choose another slot.'
  if (status === 429) {
    return `Too many requests. Please wait a few minutes or call ${PHONE_PRIMARY}.`
  }
  if (status >= 500) {
    return `Our booking system is temporarily unavailable. Please call ${PHONE_PRIMARY}.`
  }
  return `Unable to submit right now. Please call ${PHONE_PRIMARY}.`
}

function useStepAdvanceDelay() {
  const [ms, setMs] = useState(200)
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) setMs(0)
    })
    return () => cancelAnimationFrame(id)
  }, [])
  return ms
}

function OptionTile({ label, iconKey, selected, onSelect }) {
  const Icon = ICON_MAP[iconKey] ?? Home
  return (
    <button
      type="button"
      onClick={onSelect}
      className={`flex min-h-[3.25rem] w-full cursor-pointer touch-manipulation items-center gap-3 rounded-xl border-2 p-4 text-left text-sm font-semibold text-[#0B1B2D] transition-all duration-200 ease-in-out hover:border-[#E2A541] ${
        selected
          ? 'border-[#E2A541] bg-slate-50 ring-2 ring-[#E2A541]/20'
          : 'border-slate-200 bg-slate-50'
      }`}
    >
      <span
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
          selected ? 'bg-tekton-gold text-tekton-navy' : 'bg-slate-100 text-slate-600'
        }`}
        aria-hidden
      >
        <Icon className="h-5 w-5" strokeWidth={2} />
      </span>
      <span className="flex-1 leading-snug">{label}</span>
    </button>
  )
}

function validateContactFields(data) {
  const name = sanitizeInput(data.name.trim())
  const email = sanitizeInput(data.email.trim())
  const phone = sanitizeInput(data.phone.trim())
  const address = sanitizeInput(data.address.trim())

  if (!name || !email || !phone || !address) {
    return { ok: false, error: 'Please fill in all required fields.' }
  }
  const phoneDigits = phone.replace(/\D/g, '')
  if (phoneDigits.length < 10) {
    return { ok: false, error: 'Please enter a valid phone number.' }
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, error: 'Please enter a valid email.' }
  }
  if (address.length < 5) {
    return { ok: false, error: 'Please enter a valid property address.' }
  }
  if (!data.privacyAccepted) {
    return { ok: false, error: 'Please authorize contact to submit your request.' }
  }

  return { ok: true, name, email, phone, address }
}

export function LeadForm() {
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [data, setData] = useState(initialForm)
  const [appointmentSlot, setAppointmentSlot] = useState('')
  const [status, setStatus] = useState('idle')
  const [errorMsg, setErrorMsg] = useState('')
  const [honeypot, setHoneypot] = useState('')
  const formOnlyTimerRef = useRef(null)
  const stepAdvanceDelayMs = useStepAdvanceDelay()

  const progress = (step / TOTAL_STEPS) * 100

  const submitFormOnlyAfterTimeout = useCallback(async (pending) => {
    if (wasCalendarWebhookSentClient() || wasFormOnlyWebhookSentClient()) return

    const payload = {
      service: pending.service,
      timeline: pending.timeline,
      name: pending.name,
      email: pending.email,
      phone: pending.phone,
      address: pending.address,
      privacyAccepted: pending.privacyAccepted,
      submissionType: 'form_without_calendar',
      _hp: pending._hp ?? '',
    }

    try {
      const res = await fetch('/api/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload),
        cache: 'no-store',
        credentials: 'same-origin',
      })
      if (res.ok) markFormOnlyWebhookSentClient()
    } catch {
      /* user may still book */
    }
  }, [])

  useEffect(() => {
    if (step !== 4) {
      if (formOnlyTimerRef.current) {
        clearTimeout(formOnlyTimerRef.current)
        formOnlyTimerRef.current = null
      }
      return
    }

    const pending = readPendingLead()
    if (!pending) return

    const scheduleTimeout = () => {
      if (formOnlyTimerRef.current) clearTimeout(formOnlyTimerRef.current)
      const remaining = getRemainingCalendarTimeoutMs(pending.calendarStepAt)
      if (remaining <= 0) {
        submitFormOnlyAfterTimeout(pending)
        return
      }
      formOnlyTimerRef.current = setTimeout(() => {
        submitFormOnlyAfterTimeout(pending)
      }, remaining)
    }

    scheduleTimeout()

    return () => {
      if (formOnlyTimerRef.current) {
        clearTimeout(formOnlyTimerRef.current)
        formOnlyTimerRef.current = null
      }
    }
  }, [step, submitFormOnlyAfterTimeout])

  const selectService = useCallback(
    (service) => {
      setData((d) => ({ ...d, service }))
      setErrorMsg('')
      setTimeout(() => setStep(2), stepAdvanceDelayMs)
    },
    [stepAdvanceDelayMs],
  )

  const selectTimeline = useCallback(
    (timeline) => {
      setData((d) => ({ ...d, timeline }))
      setErrorMsg('')
      setTimeout(() => setStep(3), stepAdvanceDelayMs)
    },
    [stepAdvanceDelayMs],
  )

  const goToCalendar = (e) => {
    e.preventDefault()
    setErrorMsg('')

    if (!data.service) {
      setErrorMsg('Please select a service.')
      setStep(1)
      return
    }
    if (!data.timeline) {
      setErrorMsg('Please select a timeline.')
      setStep(2)
      return
    }

    const contact = validateContactFields(data)
    if (!contact.ok) {
      setErrorMsg(contact.error)
      return
    }

    if (honeypot) {
      router.push('/thank-you')
      return
    }

    savePendingLead({
      service: data.service,
      timeline: data.timeline,
      name: contact.name,
      email: contact.email,
      phone: contact.phone,
      address: contact.address,
      privacyAccepted: data.privacyAccepted,
      calendarStepAt: Date.now(),
      _hp: honeypot,
    })

    setStep(4)
  }

  const confirmBooking = async () => {
    setErrorMsg('')

    if (!data.service || !data.timeline) {
      setErrorMsg('Please complete all previous steps.')
      return
    }

    const contact = validateContactFields(data)
    if (!contact.ok) {
      setErrorMsg(contact.error)
      setStep(3)
      return
    }

    if (!appointmentSlot) {
      setErrorMsg('Please select an appointment date and time.')
      return
    }

    const payload = {
      service: data.service,
      timeline: data.timeline,
      name: contact.name,
      email: contact.email,
      phone: contact.phone,
      address: contact.address,
      privacyAccepted: data.privacyAccepted,
      appointmentStart: appointmentSlot,
      _hp: honeypot,
    }

    setStatus('loading')
    try {
      const res = await fetch('/api/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload),
        cache: 'no-store',
        credentials: 'same-origin',
      })

      let body = null
      const raw = await res.text()
      if (raw) {
        try {
          body = JSON.parse(raw)
        } catch {
          body = null
        }
      }

      if (!res.ok) {
        setStatus('idle')
        setErrorMsg(parseApiError(body, res.status))
        return
      }

      if (formOnlyTimerRef.current) {
        clearTimeout(formOnlyTimerRef.current)
        formOnlyTimerRef.current = null
      }
      markCalendarWebhookSentClient()

      const params = new URLSearchParams({
        slot: appointmentSlot,
        name: contact.name,
      })
      router.push(`/thank-you?${params.toString()}`)
    } catch {
      setStatus('idle')
      setErrorMsg(`Network error. Please try again or call ${PHONE_PRIMARY}.`)
    }
  }

  return (
    <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
      <div className="absolute inset-x-0 top-0 h-1 overflow-hidden rounded-t-2xl bg-slate-200">
        <div
          className="h-full bg-tekton-gold transition-all duration-300 ease-in-out"
          style={{ width: `${progress}%` }}
          role="progressbar"
          aria-valuenow={step}
          aria-valuemin={1}
          aria-valuemax={TOTAL_STEPS}
          aria-label={`Step ${step} of ${TOTAL_STEPS}`}
        />
      </div>

      <div className="mb-5 mt-2 text-center">
        <h3 className="font-display text-lg font-bold text-tekton-navy sm:text-xl">
          Get Your Free Inspection
        </h3>
        <p className="mt-1 text-xs text-slate-600 sm:text-sm">Four quick steps — no obligation.</p>
      </div>

      <div className="mb-4 flex items-center justify-center gap-2" aria-label={`Step ${step} of ${TOTAL_STEPS}`}>
        {STEPS.map((s) => (
          <span
            key={s.id}
            className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold transition-all duration-300 ${
              step >= s.id ? 'bg-tekton-gold text-tekton-navy' : 'border-2 border-slate-200 bg-white text-slate-400'
            }`}
          >
            {s.id}
          </span>
        ))}
      </div>

      <div key={step} className="animate-form-step">
        <p className="mb-3 text-sm font-semibold text-tekton-navy">{STEPS[step - 1].title}</p>

        {step === 1 && (
          <div className="grid grid-cols-1 gap-2.5">
            {SERVICE_OPTIONS.map((opt) => (
              <OptionTile
                key={opt.value}
                label={opt.label}
                iconKey={opt.icon}
                selected={data.service === opt.value}
                onSelect={() => selectService(opt.value)}
              />
            ))}
          </div>
        )}

        {step === 2 && (
          <div className="grid grid-cols-1 gap-2.5">
            {TIMELINE_OPTIONS.map((opt) => (
              <OptionTile
                key={opt.value}
                label={opt.label}
                iconKey={opt.icon}
                selected={data.timeline === opt.value}
                onSelect={() => selectTimeline(opt.value)}
              />
            ))}
          </div>
        )}

        {step === 3 && (
          <form onSubmit={goToCalendar} className="space-y-3">
            <label className="sr-only" aria-hidden>
              Website
              <input
                type="text"
                name="website"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
                tabIndex={-1}
                autoComplete="off"
                className="hidden"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-slate-600">Full Name</span>
              <input
                required
                autoComplete="name"
                value={data.name}
                onChange={(e) => setData({ ...data, name: sanitizeInput(e.target.value) })}
                className={inputClass}
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-slate-600">Phone Number</span>
              <input
                type="tel"
                required
                inputMode="tel"
                autoComplete="tel"
                value={data.phone}
                onChange={(e) => setData({ ...data, phone: sanitizeInput(e.target.value) })}
                className={inputClass}
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-slate-600">Email</span>
              <input
                type="email"
                required
                autoComplete="email"
                value={data.email}
                onChange={(e) => setData({ ...data, email: sanitizeInput(e.target.value) })}
                className={inputClass}
              />
            </label>
            <label className="block">
              <span className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-slate-600">
                <MapPin className="h-3.5 w-3.5 text-tekton-gold" aria-hidden />
                Property Address
              </span>
              <input
                required
                autoComplete="street-address"
                value={data.address}
                onChange={(e) => setData({ ...data, address: sanitizeInput(e.target.value) })}
                className={inputClass}
                placeholder="Street address, city, OH"
                maxLength={200}
              />
            </label>
            <label className="flex min-h-12 cursor-pointer touch-manipulation items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
              <input
                type="checkbox"
                required
                checked={data.privacyAccepted}
                onChange={(e) => setData({ ...data, privacyAccepted: e.target.checked })}
                className="mt-0.5 h-5 w-5 shrink-0 rounded border-slate-300 text-tekton-gold focus:ring-tekton-gold"
              />
              <span className="text-[11px] leading-relaxed text-slate-600 sm:text-xs">
                {PRIVACY_CONSENT_TEXT}
              </span>
            </label>
            {errorMsg && (
              <p className="text-sm text-red-600" role="alert">
                {errorMsg}
              </p>
            )}
            <button
              type="submit"
              className="flex min-h-12 w-full touch-manipulation items-center justify-center gap-2 rounded-xl bg-tekton-gold text-sm font-bold text-tekton-navy shadow-lg transition-all duration-300 ease-in-out hover:bg-[#d49535]"
            >
              Continue to schedule
            </button>
          </form>
        )}

        {step === 4 && (
          <div className="space-y-4">
            <AppointmentCalendar
              selectedSlot={appointmentSlot}
              onSelectSlot={setAppointmentSlot}
              errorMsg=""
            />
            {errorMsg && (
              <p className="text-sm text-red-600" role="alert">
                {errorMsg}
              </p>
            )}
            <button
              type="button"
              onClick={confirmBooking}
              disabled={status === 'loading'}
              className="flex min-h-12 w-full touch-manipulation items-center justify-center gap-2 rounded-xl bg-tekton-gold text-sm font-bold text-tekton-navy shadow-lg transition-all duration-300 ease-in-out hover:bg-[#d49535] disabled:opacity-70"
            >
              {status === 'loading' ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" aria-hidden />
                  Confirming appointment…
                </>
              ) : (
                'Confirm appointment'
              )}
            </button>
          </div>
        )}
      </div>

      {errorMsg && step !== 3 && step !== 4 && (
        <p className="mt-3 text-sm text-red-600" role="alert">
          {errorMsg}
        </p>
      )}

      {step > 1 && (
        <div className="mt-4 border-t border-slate-200 pt-3">
          <button
            type="button"
            onClick={() => {
              setErrorMsg('')
              setStep((s) => Math.max(1, s - 1))
            }}
            className="flex min-h-12 touch-manipulation items-center text-sm font-semibold text-slate-600 transition-colors duration-300 ease-in-out hover:text-slate-900"
          >
            ← Back
          </button>
        </div>
      )}
    </div>
  )
}
