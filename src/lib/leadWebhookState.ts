import { promises as fs } from 'node:fs'
import path from 'node:path'

type LeadRecord = {
  formOnlySentAt?: string
  calendarSentAt?: string
}

type StoreData = {
  leads: Record<string, LeadRecord>
}

const STORE_KEY = 'tekton-restoration:lead-webhooks'
const DATA_FILE = path.join(process.cwd(), 'data', 'lead-webhooks.json')

declare global {
  // eslint-disable-next-line no-var
  var __tektonLeadWebhookStore: StoreData | undefined
}

function emptyStore(): StoreData {
  return { leads: {} }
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

async function loadStore(): Promise<StoreData> {
  if (global.__tektonLeadWebhookStore) return global.__tektonLeadWebhookStore

  const fromKv = await readFromKv()
  if (fromKv) {
    global.__tektonLeadWebhookStore = fromKv
    return fromKv
  }

  const fromFile = await readFromFile()
  global.__tektonLeadWebhookStore = fromFile
  return fromFile
}

async function persistStore(data: StoreData): Promise<void> {
  global.__tektonLeadWebhookStore = data
  const kvOk = await writeToKv(data)
  if (!kvOk) await writeToFile(data)
}

export async function shouldSendFormOnlyWebhook(fingerprint: string): Promise<boolean> {
  const store = await loadStore()
  const record = store.leads[fingerprint]
  if (record?.calendarSentAt) return false
  if (record?.formOnlySentAt) return false
  return true
}

export async function markFormOnlyWebhookSent(fingerprint: string): Promise<void> {
  const store = await loadStore()
  const record = store.leads[fingerprint] ?? {}
  record.formOnlySentAt = new Date().toISOString()
  store.leads[fingerprint] = record
  await persistStore(store)
}

export async function markCalendarWebhookSent(fingerprint: string): Promise<void> {
  const store = await loadStore()
  const record = store.leads[fingerprint] ?? {}
  record.calendarSentAt = new Date().toISOString()
  store.leads[fingerprint] = record
  await persistStore(store)
}
