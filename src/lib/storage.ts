import type { TestResult } from './typing'

const RESULTS_KEY = 'typearena.results.v2'
const NAME_KEY = 'typearena.name.v2'
const THEME_KEY = 'typearena.theme.v2'
const SETTINGS_KEY = 'typearena.settings.v2'

export type Settings = {
  sound: boolean
  blind: boolean
  caret: 'line' | 'block' | 'underline'
  smoothCaret: boolean
}

export const DEFAULT_SETTINGS: Settings = {
  sound: false,
  blind: false,
  caret: 'line',
  smoothCaret: true,
}

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

function write(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* storage is optional */
  }
}

export function loadResults(): TestResult[] {
  const results = read<TestResult[]>(RESULTS_KEY, [])
  return Array.isArray(results) ? results : []
}

export function saveResult(result: TestResult): TestResult[] {
  const results = [result, ...loadResults()].slice(0, 200)
  write(RESULTS_KEY, results)
  return results
}

export function getPersonalBest(mode: string, mode2: string | number): TestResult | undefined {
  return loadResults()
    .filter((r) => r.mode === mode && String(r.mode2) === String(mode2))
    .sort((a, b) => b.wpm - a.wpm)[0]
}

export function getName(): string {
  return read<string>(NAME_KEY, 'Player') || 'Player'
}

export function setName(name: string): void {
  write(NAME_KEY, name.trim().slice(0, 16) || 'Player')
}

export function getTheme(): string {
  return read<string>(THEME_KEY, 'serika')
}

export function setTheme(theme: string): void {
  write(THEME_KEY, theme)
}

export function getSettings(): Settings {
  return { ...DEFAULT_SETTINGS, ...read<Partial<Settings>>(SETTINGS_KEY, {}) }
}

export function setSettings(settings: Settings): void {
  write(SETTINGS_KEY, settings)
}

export function makeId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}
