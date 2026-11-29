export type RoomMode = 'quick' | 'challenge' | 'private'

export type Profile = {
  accountId: string
  name: string
  rating: number
  keys: number
  wins: number
  losses: number
  updatedAt: number
}

export type LeaderboardEntry = {
  accountId: string
  name: string
  rating: number
  rank: string
  wins: number
  losses: number
  keys: number
}

export type OpenMatch = {
  code: string
  host: string
  rating: number
  rank: string
}

export type RoomPlayer = {
  id: string
  name: string
  rating: number
  rank: string
  ready: boolean
  finished: boolean
  wpm: number
  accuracy: number
  progress: number
  place: number | null
}

export type RoomResult = {
  id: string
  name: string
  wpm: number
  rawWpm: number
  accuracy: number
  consistency: number
  finished: boolean
  place: number
  keys: number
  ratingDelta: number
  rank: string
}

export type RoomState = {
  code: string
  mode: RoomMode
  rated: boolean
  state: 'lobby' | 'countdown' | 'racing' | 'results'
  passage: string | null
  startAt: number
  countdown: number
  players: RoomPlayer[]
  standings: RoomPlayer[]
  results: RoomResult[]
}

export type ServerMessage =
  | { type: 'room'; room: RoomState }
  | { type: 'joined'; code: string; playerId: string; room: RoomState }
  | { type: 'searching'; rating: number }
  | { type: 'cancelled' }
  | { type: 'profile'; profile: Profile }
  | { type: 'leaderboard'; entries: LeaderboardEntry[] }
  | { type: 'open-matches'; matches: OpenMatch[] }
  | { type: 'error'; message: string }

export function socketUrl(): string {
  const override = import.meta.env.VITE_WS_URL
  if (override) return override
  if (location.port === '5173' || location.port === '5174') return 'ws://localhost:3000'
  const protocol = location.protocol === 'https:' ? 'wss:' : 'ws:'
  return `${protocol}//${location.host}/ws`
}

export function connect(
  onMessage: (msg: ServerMessage) => void,
  onOpen?: () => void,
): WebSocket {
  const ws = new WebSocket(socketUrl())
  ws.onmessage = (event) => {
    try { onMessage(JSON.parse(String(event.data)) as ServerMessage) } catch { /* ignore bad payloads */ }
  }
  ws.onopen = () => { onOpen?.() }
  ws.onerror = () => {
    onMessage({ type: 'error', message: 'Arena server is offline — please refresh and try again.' })
  }
  return ws
}

export function send(ws: WebSocket | null, payload: Record<string, unknown>): void {
  if (ws && ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(payload))
}
