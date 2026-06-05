import { createHmac, randomUUID } from 'node:crypto'

function base64UrlEncode(value: string | Buffer) {
  const buf = typeof value === 'string' ? Buffer.from(value, 'utf8') : value
  return buf.toString('base64url')
}

export function signJwtHS256(secret: string, payload: Record<string, unknown> = {}) {
  const header = { alg: 'HS256', typ: 'JWT' }
  const now = Math.floor(Date.now() / 1000)
  const body = {
    iss: 'tekton-restoration-landing',
    aud: 'n8n-webhook',
    iat: now,
    exp: now + 60,
    jti: randomUUID(),
    ...payload,
  }
  const encodedHeader = base64UrlEncode(JSON.stringify(header))
  const encodedPayload = base64UrlEncode(JSON.stringify(body))
  const signingInput = `${encodedHeader}.${encodedPayload}`
  const signature = createHmac('sha256', secret).update(signingInput).digest('base64url')
  return `${signingInput}.${signature}`
}

const WEBHOOK_PATH = /^\/webhook\/[0-9a-f-]{36}$/i

export function isValidWebhookUrl(url: string): boolean {
  try {
    const parsed = new URL(url)
    return (
      parsed.protocol === 'https:' &&
      parsed.hostname.length > 0 &&
      WEBHOOK_PATH.test(parsed.pathname)
    )
  } catch {
    return false
  }
}

export function isValidJwtSecret(secret: string): boolean {
  return secret.length >= 12 && !/^\s|\s$/.test(secret)
}

export function isAllowedWebhookHost(url: string): boolean {
  try {
    const hostname = new URL(url).hostname.toLowerCase()
    if (hostname.endsWith('.hstgr.cloud')) return true
    const allowlist = process.env.WEBHOOK_HOST_ALLOWLIST?.split(',').map((h) => h.trim().toLowerCase()) ?? []
    return allowlist.includes(hostname)
  } catch {
    return false
  }
}
