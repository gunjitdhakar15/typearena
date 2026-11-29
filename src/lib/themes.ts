export type Theme = {
  id: string
  label: string
  bg: string
  surface: string
  text: string
  sub: string
  accent: string
  line: string
}

export const THEMES: Theme[] = [
  { id: 'serika', label: 'Midnight Ice', bg: '#080c12', surface: '#101722', text: '#e8f1f5', sub: '#7f8fa3', accent: '#5eead4', line: '#25313d' },
  { id: 'carbon', label: 'Carbon Lime', bg: '#090c0a', surface: '#141914', text: '#eaf3e0', sub: '#7d8a75', accent: '#b8f24a', line: '#253025' },
  { id: 'nord', label: 'Nord Frost', bg: '#0e1117', surface: '#171c24', text: '#d8dee9', sub: '#7b88a0', accent: '#88c0d0', line: '#2a313d' },
  { id: 'dracula', label: 'Dracula', bg: '#12131d', surface: '#1c1e2b', text: '#f8f8f2', sub: '#8c8fa8', accent: '#ff79c6', line: '#2e3042' },
  { id: 'paper', label: 'Paper', bg: '#f4f1ea', surface: '#e8e3d9', text: '#24231f', sub: '#7b776e', accent: '#c2502c', line: '#d6d0c3' },
]

export function getTheme(id: string): Theme {
  return THEMES.find((t) => t.id === id) ?? THEMES[0]
}

export function applyTheme(id: string): void {
  const t = getTheme(id)
  const root = document.documentElement.style
  root.setProperty('--bg', t.bg)
  root.setProperty('--surface', t.surface)
  root.setProperty('--text', t.text)
  root.setProperty('--sub', t.sub)
  root.setProperty('--accent', t.accent)
  root.setProperty('--line', t.line)
  root.setProperty('--good', t.accent)
}
