/** Eastern Time (EST/EDT) — Tekton books in US Eastern only */
export const SCHEDULE_TZ = 'America/New_York'

export const SLOT_INTERVAL_MINUTES = 15
export const BLOCK_DURATION_MINUTES = 90
export const BLOCK_SLOT_COUNT = BLOCK_DURATION_MINUTES / SLOT_INTERVAL_MINUTES
export const MAX_DAYS_OUT = 3
export const OPEN_HOUR = 8
export const CLOSE_HOUR = 20

export type SlotKey = string

export function pad2(n: number) {
  return String(n).padStart(2, '0')
}

export function getEasternParts(date: Date) {
  const fmt = new Intl.DateTimeFormat('en-US', {
    timeZone: SCHEDULE_TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    weekday: 'short',
    hour12: false,
  })
  const parts = fmt.formatToParts(date)
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === type)?.value ?? ''

  return {
    year: get('year'),
    month: get('month'),
    day: get('day'),
    hour: Number(get('hour')),
    minute: Number(get('minute')),
    weekday: get('weekday'),
  }
}

export function dateKeyFromDate(date: Date): string {
  const { year, month, day } = getEasternParts(date)
  return `${year}-${month}-${day}`
}

export function slotKeyFromParts(dateKey: string, hour: number, minute: number): SlotKey {
  return `${dateKey}T${pad2(hour)}:${pad2(minute)}`
}

export function parseSlotKey(key: SlotKey): { dateKey: string; hour: number; minute: number } | null {
  const m = /^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2})$/.exec(key)
  if (!m) return null
  const hour = Number(m[2])
  const minute = Number(m[3])
  if (hour < 0 || hour > 23 || minute < 0 || minute > 59) return null
  return { dateKey: m[1], hour, minute }
}

export function addMinutesToSlotKey(key: SlotKey, minutes: number): SlotKey | null {
  const parsed = parseSlotKey(key)
  if (!parsed) return null
  let total = parsed.hour * 60 + parsed.minute + minutes
  let { dateKey } = parsed
  while (total >= 24 * 60) {
    total -= 24 * 60
    dateKey = addDaysToDateKey(dateKey, 1)
  }
  while (total < 0) {
    total += 24 * 60
    dateKey = addDaysToDateKey(dateKey, -1)
  }
  const hour = Math.floor(total / 60)
  const minute = total % 60
  return slotKeyFromParts(dateKey, hour, minute)
}

export function addDaysToDateKey(dateKey: string, days: number): string {
  const [y, m, d] = dateKey.split('-').map(Number)
  const utc = new Date(Date.UTC(y, m - 1, d + days, 12, 0, 0))
  return dateKeyFromDate(utc)
}

export function getBlockedSlotsForBooking(start: SlotKey): SlotKey[] {
  const blocked: SlotKey[] = []
  let current: SlotKey | null = start
  for (let i = 0; i < BLOCK_SLOT_COUNT; i++) {
    if (!current) break
    blocked.push(current)
    current = addMinutesToSlotKey(current, SLOT_INTERVAL_MINUTES)
  }
  return blocked
}

/** 0 = Sunday … 6 = Saturday in Eastern */
export function getDayIndexForDateKey(dateKey: string): number {
  const [y, m, d] = dateKey.split('-').map(Number)
  const probe = new Date(Date.UTC(y, m - 1, d, 12, 0, 0))
  const weekday = new Intl.DateTimeFormat('en-US', {
    timeZone: SCHEDULE_TZ,
    weekday: 'short',
  }).format(probe)
  const map: Record<string, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }
  return map[weekday] ?? 0
}

export function isWeekday(dateKey: string): boolean {
  const day = getDayIndexForDateKey(dateKey)
  return day >= 1 && day <= 5
}

export function getBookableDateKeys(now = new Date()): string[] {
  const todayKey = dateKeyFromDate(now)
  const keys: string[] = []

  for (let offset = 0; offset <= MAX_DAYS_OUT; offset++) {
    const dateKey = addDaysToDateKey(todayKey, offset)
    if (!isWeekday(dateKey)) continue
    keys.push(dateKey)
  }

  return keys
}

export function getAllSlotsForDateKey(dateKey: string): SlotKey[] {
  const slots: SlotKey[] = []
  for (let h = OPEN_HOUR; h < CLOSE_HOUR; h++) {
    for (let m = 0; m < 60; m += SLOT_INTERVAL_MINUTES) {
      slots.push(slotKeyFromParts(dateKey, h, m))
    }
  }
  return slots
}

export function isValidBookableSlotKey(key: SlotKey): boolean {
  const parsed = parseSlotKey(key)
  if (!parsed) return false

  const totalMin = parsed.hour * 60 + parsed.minute
  const openMin = OPEN_HOUR * 60
  const lastStartMin = CLOSE_HOUR * 60 - SLOT_INTERVAL_MINUTES
  if (totalMin < openMin || totalMin > lastStartMin) return false
  if (parsed.minute % SLOT_INTERVAL_MINUTES !== 0) return false
  if (!isWeekday(parsed.dateKey)) return false

  const bookableDates = getBookableDateKeys(new Date())
  if (!bookableDates.includes(parsed.dateKey)) return false

  if (parsed.dateKey === bookableDates[0]) {
    const eastern = getEasternParts(new Date())
    const nowMin = eastern.hour * 60 + eastern.minute
    if (totalMin <= nowMin) return false
  }

  return true
}

export function getAvailableSlotsForDate(
  dateKey: string,
  blocked: Set<string>,
  now = new Date(),
): SlotKey[] {
  if (!isWeekday(dateKey)) return []
  const bookable = getBookableDateKeys(now)
  if (!bookable.includes(dateKey)) return []

  return getAllSlotsForDateKey(dateKey).filter((slot) => {
    if (!isValidBookableSlotKey(slot)) return false
    const window = getBlockedSlotsForBooking(slot)
    return window.every((s) => !blocked.has(s))
  })
}

export function formatSlotLabel(slotKey: SlotKey): string {
  const parsed = parseSlotKey(slotKey)
  if (!parsed) return slotKey
  const h = parsed.hour
  const m = parsed.minute
  const period = h >= 12 ? 'PM' : 'AM'
  const hour12 = h % 12 === 0 ? 12 : h % 12
  return `${hour12}:${pad2(m)} ${period} EST`
}

export function formatDateLabel(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map(Number)
  const probe = new Date(Date.UTC(y, m - 1, d, 12, 0, 0))
  return new Intl.DateTimeFormat('en-US', {
    timeZone: SCHEDULE_TZ,
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  }).format(probe)
}
