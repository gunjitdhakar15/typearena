import { WORDS } from '../data/words'
import { QUOTES } from '../data/quotes'

export type TestMode = 'time' | 'words' | 'quote' | 'custom' | 'zen'
export type TestConfig = {
  mode: TestMode
  mode2: number
  punctuation: boolean
  numbers: boolean
  customText: string
}

function pick<T>(list: T[]): T {
  return list[Math.floor(Math.random() * list.length)]
}

function withExtras(punctuation: boolean, numbers: boolean): string {
  let word = pick(WORDS)
  if (numbers && Math.random() < 0.12) {
    return String(Math.floor(Math.random() * 900) + 100)
  }
  if (punctuation && Math.random() < 0.16) {
    word += pick(['.', ',', '!', '?'])
  }
  return word
}

export function generateWords(count: number, punctuation = false, numbers = false): string {
  const out: string[] = []
  for (let i = 0; i < count; i++) out.push(withExtras(punctuation, numbers))
  return out.join(' ')
}

export function appendWords(text: string, count: number, punctuation = false, numbers = false): string {
  return `${text} ${generateWords(count, punctuation, numbers)}`
}

export function generateText(config: TestConfig): string {
  switch (config.mode) {
    case 'time': {
      const count = config.mode2 <= 15 ? 55 : config.mode2 <= 30 ? 95 : config.mode2 <= 60 ? 170 : 300
      return generateWords(count, config.punctuation, config.numbers)
    }
    case 'words':
      return generateWords(config.mode2, config.punctuation, config.numbers)
    case 'quote':
      return pick(QUOTES)
    case 'custom':
      return config.customText.trim() || 'Type something custom to get started.'
    case 'zen':
      return generateWords(200, config.punctuation, config.numbers)
  }
}

export function modeLabel(config: TestConfig): string {
  if (config.mode === 'time' || config.mode === 'words') return `${config.mode} ${config.mode2}`
  return config.mode
}
