export type Rank = {
  key: string
  label: string
  color: string
  icon: string
  min: number
}

// Duolingo-style leagues. Names and colours are shared by the Worker and the UI
// so badges in the arena, header and leaderboard always agree.
export const RANKS: Rank[] = [
  { key: 'bronze', label: 'Bronze', color: '#d0874f', icon: '◇', min: 0 },
  { key: 'silver', label: 'Silver', color: '#cbd5e1', icon: '◈', min: 800 },
  { key: 'gold', label: 'Gold', color: '#f5c451', icon: '★', min: 1000 },
  { key: 'sapphire', label: 'Sapphire', color: '#60a5fa', icon: '✦', min: 1200 },
  { key: 'ruby', label: 'Ruby', color: '#fb7185', icon: '◆', min: 1400 },
  { key: 'diamond', label: 'Diamond', color: '#a78bfa', icon: '♛', min: 1600 },
]

export function getRank(rating: number): Rank {
  let found = RANKS[0]
  for (const rank of RANKS) if (rating >= rank.min) found = rank
  return found
}

export function nextRank(rating: number): Rank | null {
  for (const rank of RANKS) if (rank.min > rating) return rank
  return null
}

export function rankProgress(rating: number): number {
  const current = getRank(rating)
  const next = nextRank(rating)
  if (!next) return 1
  return Math.max(0, Math.min(1, (rating - current.min) / (next.min - current.min)))
}
