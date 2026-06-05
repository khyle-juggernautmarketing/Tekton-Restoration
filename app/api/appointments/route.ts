import { NextResponse } from 'next/server'
import { PHONE_PRIMARY } from '@/lib/constants'
import { createBooking, getBlockedSlots } from '@/lib/appointmentStore'
import { markCalendarWebhookSent } from '@/lib/leadWebhookState'
import { rateLimitKey, isRateLimited, validateLeadBody } from '@/lib/leadSecurity'
import { isAllowedLeadRequest } from '@/lib/requestSecurity'
import {
  formatDateLabel,
  formatSlotLabel,
  getAvailableSlotsForDate,
  getBookableDateKeys,
  isValidBookableSlotKey,
  SCHEDULE_TZ,
  type SlotKey,
} from '@/lib/scheduling'
import {
  buildLeadWebhookPayload,
  getWebhookConfig,
  leadFingerprint,
  postToWebhookWithRetry,
} from '@/lib/webhook'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const MAX_BODY_BYTES = 8_192

const JSON_HEADERS = {
  'Content-Type': 'application/json',
  'Cache-Control': 'no-store, no-cache, must-revalidate',
  'X-Content-Type-Options': 'nosniff',
  'X-Robots-Tag': 'noindex, nofollow',
}

export async function GET(request: Request) {
  if (!isAllowedLeadRequest(request)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403, headers: JSON_HEADERS })
  }

  try {
    const blocked = await getBlockedSlots()
    const dateKeys = getBookableDateKeys()
    const availability: Record<string, string[]> = {}

    for (const dateKey of dateKeys) {
      availability[dateKey] = getAvailableSlotsForDate(dateKey, blocked)
    }

    return NextResponse.json(
      {
        timezone: SCHEDULE_TZ,
        timezoneLabel: 'EST',
        dateKeys,
        availability,
        blockedSlots: [...blocked],
      },
      { headers: JSON_HEADERS },
    )
  } catch {
    return NextResponse.json({ error: 'Unable to load availability' }, { status: 500, headers: JSON_HEADERS })
  }
}

export async function POST(request: Request) {
  if (!isAllowedLeadRequest(request)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403, headers: JSON_HEADERS })
  }

  const config = getWebhookConfig()
  if (!config) {
    return NextResponse.json(
      { error: `Booking is not configured. Please call ${PHONE_PRIMARY}.` },
      { status: 500, headers: JSON_HEADERS },
    )
  }

  const limiterKey = rateLimitKey(request)
  if (isRateLimited(limiterKey)) {
    return NextResponse.json(
      { error: `Too many requests. Please call ${PHONE_PRIMARY}.` },
      { status: 429, headers: JSON_HEADERS },
    )
  }

  try {
    const raw = await request.text()
    if (raw.length > MAX_BODY_BYTES) {
      return NextResponse.json({ error: 'Request too large' }, { status: 413, headers: JSON_HEADERS })
    }

    const body = JSON.parse(raw)
    const validated = validateLeadBody(body)
    if (!validated.ok) {
      return NextResponse.json({ error: validated.error }, { status: 400, headers: JSON_HEADERS })
    }

    const appointmentStart = String(body.appointmentStart ?? '').trim() as SlotKey
    if (!appointmentStart || !isValidBookableSlotKey(appointmentStart)) {
      return NextResponse.json(
        { error: 'Please select a valid appointment time (EST, Mon–Fri).' },
        { status: 400, headers: JSON_HEADERS },
      )
    }

    const { service, timeline, name, email, phone, address, privacyAccepted } = validated.data

    let booking
    try {
      booking = await createBooking({
        start: appointmentStart,
        name,
        email,
        phone,
        address,
        service,
        timeline,
      })
    } catch (e) {
      if (e instanceof Error && e.message === 'SLOT_TAKEN') {
        return NextResponse.json(
          { error: 'That time was just booked. Please choose another slot.' },
          { status: 409, headers: JSON_HEADERS },
        )
      }
      throw e
    }

    const parsed = appointmentStart.split('T')
    const dateKey = parsed[0] ?? appointmentStart

    const payload = buildLeadWebhookPayload(
      { service, timeline, name, email, phone, address, privacyAccepted },
      'calendar_confirmed',
      {
        appointmentStart,
        appointmentTimezone: SCHEDULE_TZ,
        appointmentDate: formatDateLabel(dateKey),
        appointmentTime: formatSlotLabel(appointmentStart),
        appointmentLabel: `${formatDateLabel(dateKey)} at ${formatSlotLabel(appointmentStart)}`,
        blockedMinutes: 90,
        bookingId: booking.id,
      },
    )

    let res: Response
    try {
      res = await postToWebhookWithRetry(config.url, config.jwtSecret, payload)
    } catch {
      return NextResponse.json(
        { error: `Could not confirm your booking. Please call ${PHONE_PRIMARY}.` },
        { status: 503, headers: JSON_HEADERS },
      )
    }

    if (!res.ok) {
      console.error('Appointments API: webhook rejected', res.status)
      return NextResponse.json(
        { error: `Could not confirm your booking. Please call ${PHONE_PRIMARY}.` },
        { status: 502, headers: JSON_HEADERS },
      )
    }

    await markCalendarWebhookSent(leadFingerprint(email, phone))

    return NextResponse.json(
      { ok: true, bookingId: booking.id, appointmentStart },
      { headers: JSON_HEADERS },
    )
  } catch {
    return NextResponse.json(
      { error: `Server error. Please call ${PHONE_PRIMARY}.` },
      { status: 500, headers: JSON_HEADERS },
    )
  }
}
