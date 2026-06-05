import { NextResponse } from 'next/server'
import { PHONE_PRIMARY } from '@/lib/constants'
import { markFormOnlyWebhookSent, shouldSendFormOnlyWebhook } from '@/lib/leadWebhookState'
import { rateLimitKey, isRateLimited, validateLeadBody } from '@/lib/leadSecurity'
import { isAllowedLeadRequest } from '@/lib/requestSecurity'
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

export async function GET() {
  return NextResponse.json({ error: 'Method not allowed' }, { status: 405, headers: JSON_HEADERS })
}

/** Form-only webhook after 10 minutes on calendar step without booking */
export async function POST(request: Request) {
  if (!isAllowedLeadRequest(request)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403, headers: JSON_HEADERS })
  }

  const config = getWebhookConfig()
  if (!config) {
    console.error('Lead API: invalid or missing webhook configuration')
    return NextResponse.json(
      { error: `Form is not configured on the server. Please call ${PHONE_PRIMARY}.` },
      { status: 500, headers: JSON_HEADERS },
    )
  }

  const contentType = request.headers.get('content-type') ?? ''
  if (!contentType.includes('application/json')) {
    return NextResponse.json({ error: 'Unsupported content type' }, { status: 415, headers: JSON_HEADERS })
  }

  const contentLength = Number(request.headers.get('content-length') ?? 0)
  if (contentLength > MAX_BODY_BYTES) {
    return NextResponse.json({ error: 'Request too large' }, { status: 413, headers: JSON_HEADERS })
  }

  const limiterKey = rateLimitKey(request)
  if (isRateLimited(limiterKey)) {
    return NextResponse.json(
      { error: `Too many requests. Please wait a few minutes or call ${PHONE_PRIMARY}.` },
      { status: 429, headers: JSON_HEADERS },
    )
  }

  try {
    const raw = await request.text()
    if (raw.length > MAX_BODY_BYTES) {
      return NextResponse.json({ error: 'Request too large' }, { status: 413, headers: JSON_HEADERS })
    }

    let body: unknown
    try {
      body = JSON.parse(raw)
    } catch {
      return NextResponse.json({ error: 'Invalid JSON' }, { status: 400, headers: JSON_HEADERS })
    }

    const rawBody = body as Record<string, unknown>
    const submissionType = String(rawBody.submissionType ?? '')
    if (submissionType !== 'form_without_calendar') {
      return NextResponse.json(
        { error: 'Use /api/appointments to submit a booked appointment.' },
        { status: 400, headers: JSON_HEADERS },
      )
    }

    const validated = validateLeadBody(body)
    if (!validated.ok) {
      return NextResponse.json({ error: validated.error }, { status: 400, headers: JSON_HEADERS })
    }

    const { service, timeline, name, email, phone, address, privacyAccepted } = validated.data
    const fingerprint = leadFingerprint(email, phone)

    if (!(await shouldSendFormOnlyWebhook(fingerprint))) {
      return NextResponse.json({ ok: true, skipped: true }, { headers: JSON_HEADERS })
    }

    const payload = buildLeadWebhookPayload(
      { service, timeline, name, email, phone, address, privacyAccepted },
      'form_without_calendar',
      {
        calendarAbandonedAfterMinutes: 10,
        appointmentStart: null,
        appointmentTimezone: null,
      },
    )

    let res: Response
    try {
      res = await postToWebhookWithRetry(config.url, config.jwtSecret, payload)
    } catch (e) {
      const aborted = e instanceof Error && e.name === 'AbortError'
      return NextResponse.json(
        {
          error: aborted
            ? `Request timed out. Please try again or call ${PHONE_PRIMARY}.`
            : `Could not reach our booking system. Please try again or call ${PHONE_PRIMARY}.`,
        },
        { status: 503, headers: JSON_HEADERS },
      )
    }

    if (res.status >= 200 && res.status < 300) {
      await markFormOnlyWebhookSent(fingerprint)
      return NextResponse.json({ ok: true }, { headers: JSON_HEADERS })
    }

    console.error('Lead API: webhook rejected request', res.status)

    return NextResponse.json(
      { error: `Our booking system could not process your request. Please call ${PHONE_PRIMARY}.` },
      { status: 502, headers: JSON_HEADERS },
    )
  } catch {
    console.error('Lead API: unexpected error')
    return NextResponse.json(
      { error: `Server error. Please call ${PHONE_PRIMARY}.` },
      { status: 500, headers: JSON_HEADERS },
    )
  }
}
