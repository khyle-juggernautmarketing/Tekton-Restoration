import { createHash, createHmac } from 'node:crypto'
import { isAllowedWebhookHost, isValidJwtSecret, isValidWebhookUrl, signJwtHS256 } from '@/lib/jwt'

const WEBHOOK_TIMEOUT_MS = 15_000
const WEBHOOK_MAX_ATTEMPTS = 3
const MAX_PAYLOAD_BYTES = 4_096

export type WebhookSubmissionType = 'calendar_confirmed' | 'form_without_calendar'

export function getWebhookConfig() {
  const url = process.env.N8N_WEBHOOK_URL?.trim()
  const jwtSecret = process.env.N8N_JWT_SECRET?.trim()
  if (!url || !jwtSecret) return null
  if (!isValidWebhookUrl(url) || !isValidJwtSecret(jwtSecret) || !isAllowedWebhookHost(url)) {
    return null
  }
  return { url, jwtSecret }
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function payloadDigest(payload: Record<string, unknown>) {
  return createHash('sha256').update(JSON.stringify(payload)).digest('hex').slice(0, 16)
}

async function postToWebhook(
  url: string,
  jwtSecret: string,
  payload: Record<string, unknown>,
) {
  const digest = payloadDigest(payload)
  const token = signJwtHS256(jwtSecret, { sub: 'lead-form', digest })
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), WEBHOOK_TIMEOUT_MS)

  try {
    return await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        Authorization: `Bearer ${token}`,
        'X-Webhook-Source': 'tekton-restoration-landing',
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
      cache: 'no-store',
      redirect: 'error',
    })
  } finally {
    clearTimeout(timeout)
  }
}

export async function postToWebhookWithRetry(
  url: string,
  jwtSecret: string,
  payload: Record<string, unknown>,
) {
  const serialized = JSON.stringify(payload)
  if (serialized.length > MAX_PAYLOAD_BYTES) {
    throw new Error('Webhook payload too large')
  }

  let lastResponse: Response | null = null
  let lastError: unknown = null

  for (let attempt = 1; attempt <= WEBHOOK_MAX_ATTEMPTS; attempt++) {
    try {
      const res = await postToWebhook(url, jwtSecret, payload)
      if (res.status >= 200 && res.status < 300) return res

      lastResponse = res
      if (res.status >= 400 && res.status < 500 && res.status !== 408 && res.status !== 429) {
        return res
      }
    } catch (error) {
      lastError = error
    }

    if (attempt < WEBHOOK_MAX_ATTEMPTS) {
      await sleep(400 * attempt)
    }
  }

  if (lastResponse) return lastResponse
  throw lastError ?? new Error('Webhook unreachable')
}

export function buildLeadWebhookPayload(
  data: {
    service: string
    timeline: string
    name: string
    email: string
    phone: string
    address: string
    privacyAccepted: boolean
  },
  submissionType: WebhookSubmissionType,
  extras?: Record<string, unknown>,
) {
  const appointmentBooked = submissionType === 'calendar_confirmed'

  return {
    service: data.service,
    timeline: data.timeline,
    name: data.name,
    fullName: data.name,
    email: data.email,
    phone: data.phone,
    address: data.address,
    privacyAccepted: data.privacyAccepted,
    consent: data.privacyAccepted,
    tcpaConsent: data.privacyAccepted,
    submissionType,
    appointmentBooked,
    source: 'tekton-restoration-landing',
    submittedAt: new Date().toISOString(),
    ...extras,
  }
}

export function leadFingerprint(email: string, phone: string) {
  const normalizedEmail = email.trim().toLowerCase()
  const digits = phone.replace(/\D/g, '')
  const secret = process.env.N8N_JWT_SECRET?.trim() || 'tekton-restoration'
  return createHmac('sha256', secret)
    .update(`${normalizedEmail}:${digits}`)
    .digest('hex')
    .slice(0, 32)
}
