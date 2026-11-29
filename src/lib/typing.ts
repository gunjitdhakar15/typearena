export type ChartPoint = { t: number; wpm: number; raw: number; errors: number }
export type CharStats = { correct: number; incorrect: number; extra: number; missed: number }

export type TestResult = {
  id: string
  wpm: number
  rawWpm: number
  accuracy: number
  consistency: number
  seconds: number
  chars: CharStats
  chart: ChartPoint[]
  mode: string
  mode2: string | number
  timestamp: number
  isPb?: boolean
  timedOut?: boolean
}

export type Tier = { label: string; color: string }

const TIERS: Array<{ min: number; tier: Tier }> = [
  { min: 120, tier: { label: 'Legend', color: '#ff6b9d' } },
  { min: 100, tier: { label: 'Diamond', color: '#a78bfa' } },
  { min: 80, tier: { label: 'Master', color: '#4fd1c5' } },
  { min: 60, tier: { label: 'Gold', color: '#f5c451' } },
  { min: 40, tier: { label: 'Silver', color: '#cbd5e1' } },
  { min: 0, tier: { label: 'Rookie', color: '#87909f' } },
]

export function getTier(wpm: number): Tier {
  return (TIERS.find((t) => wpm >= t.min) ?? TIERS[TIERS.length - 1]).tier
}

export function calculateWpm(correctChars: number, seconds: number): number {
  if (seconds <= 0) return 0
  return Math.round(correctChars / 5 / (seconds / 60))
}

export function calculateAccuracy(correctChars: number, typedChars: number): number {
  if (typedChars <= 0) return 100
  return Math.round((correctChars / typedChars) * 100)
}

/** 100 = perfectly even raw speed; lower = more variance. Mirrors Monkeytype's consistency idea. */
export function calculateConsistency(samples: number[]): number {
  const values = samples.filter((n) => n > 0)
  if (values.length < 2) return 100
  const mean = values.reduce((a, b) => a + b, 0) / values.length
  if (mean <= 0) return 100
  const variance = values.reduce((a, b) => a + (b - mean) ** 2, 0) / values.length
  const cv = Math.sqrt(variance) / mean
  return Math.round(Math.max(0, Math.min(100, 100 - cv * 100)))
}

export function computeCharStats(target: string, typed: string): CharStats {
  let correct = 0
  let incorrect = 0
  for (let i = 0; i < Math.min(target.length, typed.length); i++) {
    if (target[i] === typed[i]) correct++
    else incorrect++
  }
  return {
    correct,
    incorrect,
    extra: Math.max(0, typed.length - target.length),
    missed: Math.max(0, target.length - typed.length),
  }
}

export function formatSeconds(seconds: number): string {
  return `${seconds.toFixed(1)}s`
}
