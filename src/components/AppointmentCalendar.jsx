'use client'

import { Calendar, Clock, Loader2 } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { formatDateLabel, formatSlotLabel } from '@/lib/scheduling'

const slotBtnClass = (selected) =>
  `min-h-11 touch-manipulation rounded-lg border-2 px-2 py-2 text-xs font-semibold transition-all duration-200 sm:text-sm ${
    selected
      ? 'border-tekton-gold bg-amber-50 text-tekton-navy ring-2 ring-tekton-gold/20'
      : 'border-slate-200 bg-white text-slate-700 hover:border-tekton-gold/50'
  }`

export function AppointmentCalendar({ selectedSlot, onSelectSlot, errorMsg }) {
  const [loading, setLoading] = useState(true)
  const [fetchError, setFetchError] = useState('')
  const [dateKeys, setDateKeys] = useState([])
  const [availability, setAvailability] = useState({})
  const [selectedDate, setSelectedDate] = useState('')

  const loadAvailability = useCallback(async () => {
    setLoading(true)
    setFetchError('')
    try {
      const res = await fetch('/api/appointments', { cache: 'no-store', credentials: 'same-origin' })
      const data = await res.json()
      if (!res.ok) {
        setFetchError(data.error || 'Unable to load calendar.')
        return
      }
      setDateKeys(data.dateKeys || [])
      setAvailability(data.availability || {})
      const firstWithSlots =
        (data.dateKeys || []).find((dk) => (data.availability?.[dk] || []).length > 0) ||
        data.dateKeys?.[0] ||
        ''
      setSelectedDate((prev) => prev || firstWithSlots)
    } catch {
      setFetchError('Unable to load available times.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadAvailability()
  }, [loadAvailability])

  const slotsForDay = availability[selectedDate] || []
  const hasAnySlots = dateKeys.some((dk) => (availability[dk] || []).length > 0)

  if (loading) {
    return (
      <div className="flex min-h-[200px] flex-col items-center justify-center gap-3 text-slate-500">
        <Loader2 className="h-8 w-8 animate-spin text-tekton-gold" aria-hidden />
        <p className="text-sm font-medium">Loading available times (EST)…</p>
      </div>
    )
  }

  if (fetchError) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-center">
        <p className="text-sm text-red-700">{fetchError}</p>
        <button
          type="button"
          onClick={loadAvailability}
          className="mt-3 text-sm font-bold text-tekton-gold underline"
        >
          Try again
        </button>
      </div>
    )
  }

  if (!hasAnySlots) {
    return (
      <p className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-center text-sm text-amber-900">
        No appointment slots are available in the next 3 weekdays. Please call us to schedule.
      </p>
    )
  }

  return (
    <div className="space-y-4">
      <p className="flex items-center gap-2 text-xs text-slate-500">
        <Clock className="h-4 w-4 shrink-0 text-tekton-gold" aria-hidden />
        All times are <strong className="text-slate-700">Eastern (EST)</strong>. Mon–Fri, 8:00 AM–8:00
        PM. Each visit reserves a 90-minute window.
      </p>

      <div>
        <p className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-600">
          <Calendar className="h-4 w-4 text-tekton-gold" aria-hidden />
          Select a date
        </p>
        <div className="flex gap-2 overflow-x-auto pb-1 [-webkit-overflow-scrolling:touch]">
          {dateKeys.map((dk) => {
            const count = (availability[dk] || []).length
            const disabled = count === 0
            return (
              <button
                key={dk}
                type="button"
                disabled={disabled}
                onClick={() => {
                  setSelectedDate(dk)
                  onSelectSlot('')
                }}
                className={`shrink-0 touch-manipulation rounded-xl border-2 px-3 py-2.5 text-left transition-all duration-200 ${
                  disabled
                    ? 'cursor-not-allowed border-slate-100 bg-slate-50 opacity-50'
                    : selectedDate === dk
                      ? 'border-tekton-gold bg-amber-50'
                      : 'border-slate-200 bg-white hover:border-tekton-gold/40'
                }`}
              >
                <span className="block text-xs font-bold text-slate-900">{formatDateLabel(dk)}</span>
                <span className="mt-0.5 block text-[10px] text-slate-500">
                  {disabled ? 'Full' : `${count} open`}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {selectedDate && (
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-600">
            Select a time — {formatDateLabel(selectedDate)}
          </p>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
            {slotsForDay.length === 0 ? (
              <p className="col-span-full text-sm text-slate-500">No times left on this date.</p>
            ) : (
              slotsForDay.map((slot) => (
                <button
                  key={slot}
                  type="button"
                  onClick={() => onSelectSlot(slot)}
                  className={slotBtnClass(selectedSlot === slot)}
                >
                  {formatSlotLabel(slot).replace(' EST', '')}
                </button>
              ))
            )}
          </div>
        </div>
      )}

      {selectedSlot && (
        <p className="rounded-lg border border-tekton-gold/20 bg-amber-50 px-3 py-2 text-center text-sm font-semibold text-slate-800">
          Selected: {formatDateLabel(selectedDate)} at {formatSlotLabel(selectedSlot)}
        </p>
      )}

      {errorMsg && (
        <p className="text-sm text-red-600" role="alert">
          {errorMsg}
        </p>
      )}
    </div>
  )
}
