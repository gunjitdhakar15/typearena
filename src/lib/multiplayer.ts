export type RoomPlayer = {
  id: string
  name: string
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
}

export type RoomState = {
  code: string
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
  | { type: 'searching' }
  | { type: 'cancelled' }
  | { type: 'error'; message: string }

export function socketUrl(): string {
  const override = import.meta.env.VITE_WS_URL
  if (override) return override
  if (location.port === '5173' || location.port === '5174') return 'ws://localhost:3000'
  const protocol = location.protocol === 'https:' ? 'wss:' : 'ws:'
  return `${protocol}//${location.host}/ws`
}

export function connect(onMessage: (msg: ServerMessage) => void): WebSocket {
  const ws = new WebSocket(socketUrl())
  ws.onmessage = (event) => {
    try { onMessage(JSON.parse(String(event.data)) as ServerMessage) } catch { /* ignore bad payloads */ }
  }
  ws.onerror = () => {
    onMessage({ type: 'error', message: 'Arena server is offline — please refresh and try again.' })
  }
  return ws
}

export function send(ws: WebSocket | null, payload: Record<string, unknown>): void {
  if (ws && ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(payload))
}
