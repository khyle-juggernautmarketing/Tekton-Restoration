import { promises as fs } from 'node:fs'
import path from 'node:path'
import {
  BLOCK_SLOT_COUNT,
  getBlockedSlotsForBooking,
  type SlotKey,
} from '@/lib/scheduling'

export type StoredBooking = {
  id: string
  start: SlotKey
  blockedSlots: SlotKey[]
  name: string
  email: string
  phone: string
  address: string
  service: string
  timeline: string
  createdAt: string
}

type StoreData = {
  bookings: StoredBooking[]
}

const STORE_KEY = 'tekton-restoration:appointments'
const DATA_FILE = path.join(process.cwd(), 'data', 'appointments.json')

declare global {
  // eslint-disable-next-line no-var
  var __tektonAppointmentStore: StoreData | undefined
}

function emptyStore(): StoreData {
  return { bookings: [] }
}

function rebuildBlockedSet(bookings: StoredBooking[]): Set<string> {
  const blocked = new Set<string>()
  for (const b of bookings) {
    for (const slot of b.blockedSlots) {
      blocked.add(slot)
    }
  }
  return blocked
}

async function readFromKv(): Promise<StoreData | null> {
  const url = process.env.KV_REST_API_URL?.trim()
  const token = process.env.KV_REST_API_TOKEN?.trim()
  if (!url || !token) return null

  try {
    const res = await fetch(`${url}/get/${encodeURIComponent(STORE_KEY)}`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    })
    if (!res.ok) return null
    const json = (await res.json()) as { result?: string | null }
    if (!json.result) return emptyStore()
    return JSON.parse(json.result) as StoreData
  } catch {
    return null
  }
}

async function writeToKv(data: StoreData): Promise<boolean> {
  const url = process.env.KV_REST_API_URL?.trim()
  const token = process.env.KV_REST_API_TOKEN?.trim()
  if (!url || !token) return false

  try {
    const res = await fetch(`${url}/set/${encodeURIComponent(STORE_KEY)}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify(JSON.stringify(data)),
      cache: 'no-store',
    })
    return res.ok
  } catch {
    return false
  }
}

async function readFromFile(): Promise<StoreData> {
  try {
    const raw = await fs.readFile(DATA_FILE, 'utf8')
    return JSON.parse(raw) as StoreData
  } catch {
    return emptyStore()
  }
}

async function writeToFile(data: StoreData): Promise<void> {
  await fs.mkdir(path.dirname(DATA_FILE), { recursive: true })
  await fs.writeFile(DATA_FILE, JSON.stringify(data, null, 2), 'utf8')
}

export async function loadStore(): Promise<StoreData> {
  if (global.__tektonAppointmentStore) return global.__tektonAppointmentStore

  const fromKv = await readFromKv()
  if (fromKv) {
    global.__tektonAppointmentStore = fromKv
    return fromKv
  }

  const fromFile = await readFromFile()
  global.__tektonAppointmentStore = fromFile
  return fromFile
}

async function persistStore(data: StoreData): Promise<void> {
  global.__tektonAppointmentStore = data
  const kvOk = await writeToKv(data)
  if (!kvOk) await writeToFile(data)
}

export async function getBlockedSlots(): Promise<Set<string>> {
  const store = await loadStore()
  return rebuildBlockedSet(store.bookings)
}

export async function createBooking(
  input: Omit<StoredBooking, 'id' | 'blockedSlots' | 'createdAt'>,
): Promise<StoredBooking> {
  const store = await loadStore()
  const blockedSlots = getBlockedSlotsForBooking(input.start)

  if (blockedSlots.length !== BLOCK_SLOT_COUNT) {
    throw new Error('Invalid slot window')
  }

  const blocked = rebuildBlockedSet(store.bookings)
  if (blockedSlots.some((s) => blocked.has(s))) {
    throw new Error('SLOT_TAKEN')
  }

  const booking: StoredBooking = {
    id: crypto.randomUUID(),
    ...input,
    blockedSlots,
    createdAt: new Date().toISOString(),
  }

  store.bookings.push(booking)
  await persistStore(store)
  return booking
}
