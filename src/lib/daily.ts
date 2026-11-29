import { PASSAGES, type Passage } from '../data/passages'

const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000

/** YYYY-MM-DD key using India Standard Time, so the daily puzzle resets at 12:00 AM IST. */
export function getDateKey(date: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date)
  const value = (type: string) => parts.find((p) => p.type === type)?.value ?? ''
  return `${value('year')}-${value('month')}-${value('day')}`
}

export function addDaysToKey(key: string, days: number): string {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10)
}

function hashString(input: string): number {
  let hash = 2166136261
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}

/** Everyone on the same IST day gets the same passage. */
export function getDailyPassage(dateKey: string): Passage {
  return PASSAGES[hashString(dateKey) % PASSAGES.length]
}

export function getRandomPassage(excludeId?: string): Passage {
  const pool = PASSAGES.filter((p) => p.id !== excludeId)
  return pool[Math.floor(Math.random() * pool.length)]
}

export function msUntilNextReset(now: Date = new Date()): number {
  const shifted = new Date(now.getTime() + IST_OFFSET_MS)
  const nextFakeMidnight = Date.UTC(
    shifted.getUTCFullYear(),
    shifted.getUTCMonth(),
    shifted.getUTCDate() + 1,
  )
  return Math.max(0, nextFakeMidnight - IST_OFFSET_MS - now.getTime())
}

export function formatCountdown(ms: number): string {
  const total = Math.floor(ms / 1000)
  const h = Math.floor(total / 3600)
  const m = Math.floor((total % 3600) / 60)
  const s = total % 60
  return [h, m, s].map((n) => String(n).padStart(2, '0')).join(':')
}
