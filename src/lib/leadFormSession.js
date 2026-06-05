/** Client-only session keys for deferred webhook timing */

export const CALENDAR_TIMEOUT_MS = 10 * 60 * 1000

export const SESSION_KEYS = {
  pending: 'tekton-pending-lead',
  calendarWebhookSent: 'tekton-calendar-webhook-sent',
  formOnlyWebhookSent: 'tekton-form-only-webhook-sent',
}

export function savePendingLead(payload) {
  if (typeof sessionStorage === 'undefined') return
  sessionStorage.setItem(SESSION_KEYS.pending, JSON.stringify(payload))
  sessionStorage.removeItem(SESSION_KEYS.calendarWebhookSent)
}

export function readPendingLead() {
  if (typeof sessionStorage === 'undefined') return null
  try {
    const raw = sessionStorage.getItem(SESSION_KEYS.pending)
    if (!raw) return null
    return JSON.parse(raw)
  } catch {
    return null
  }
}

export function markCalendarWebhookSentClient() {
  if (typeof sessionStorage === 'undefined') return
  sessionStorage.setItem(SESSION_KEYS.calendarWebhookSent, '1')
  sessionStorage.setItem(SESSION_KEYS.formOnlyWebhookSent, '1')
}

export function wasCalendarWebhookSentClient() {
  if (typeof sessionStorage === 'undefined') return false
  return sessionStorage.getItem(SESSION_KEYS.calendarWebhookSent) === '1'
}

export function wasFormOnlyWebhookSentClient() {
  if (typeof sessionStorage === 'undefined') return false
  return sessionStorage.getItem(SESSION_KEYS.formOnlyWebhookSent) === '1'
}

export function markFormOnlyWebhookSentClient() {
  if (typeof sessionStorage === 'undefined') return
  sessionStorage.setItem(SESSION_KEYS.formOnlyWebhookSent, '1')
}

export function getRemainingCalendarTimeoutMs(calendarStepAt) {
  const elapsed = Date.now() - calendarStepAt
  return Math.max(0, CALENDAR_TIMEOUT_MS - elapsed)
}
