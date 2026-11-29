import { WORDS } from '../src/data/words'

type RoomState = 'lobby' | 'countdown' | 'racing' | 'results'

type Player = {
  id: string
  ws: WebSocket
  name: string
  roomCode: string | null
  ready: boolean
  finished: boolean
  wpm: number
  accuracy: number
  progress: number
  result: Record<string, number> | null
  place: number | null
}

type Room = {
  code: string
  state: RoomState
  passage: string | null
  startAt: number
  countdownEnds: number
  players: Map<string, Player>
  results: Array<Record<string, unknown>>
}

type Snapshot = {
  rooms: Array<{
    code: string
    state: RoomState
    passage: string | null
    startAt: number
    countdownEnds: number
    results: Array<Record<string, unknown>>
    players: Array<{
      id: string; name: string; ready: boolean; finished: boolean
      wpm: number; accuracy: number; progress: number; place: number | null
      result: Record<string, number> | null
    }>
  }>
  queue: Array<{ id: string; name: string }>
}

function id(): string {
  return Math.random().toString(36).slice(2, 10)
}

function code(): string {
  return Math.random().toString(36).slice(2, 7).toUpperCase()
}

function clean(name: unknown): string {
  return String(name || 'Player').trim().slice(0, 16) || 'Player'
}

function passage(): string {
  const out: string[] = []
  for (let i = 0; i < 35; i++) out.push(WORDS[Math.floor(Math.random() * WORDS.length)])
  return out.join(' ')
}

function send(ws: WebSocket, payload: unknown): void {
  try { ws.send(JSON.stringify(payload)) } catch { /* socket gone */ }
}

function publicRoom(room: Room) {
  const now = Date.now()
  const ordered = [...room.players.values()].sort((a, b) => b.progress - a.progress || b.wpm - a.wpm)
  const live = new Map(ordered.map((p, i) => [p.id, i + 1]))
  return {
    code: room.code,
    state: room.state,
    passage: room.passage,
    startAt: room.startAt,
    countdown: room.countdownEnds ? Math.max(0, Math.ceil((room.countdownEnds - now) / 1000)) : 0,
    players: [...room.players.values()].map((p) => ({
      id: p.id,
      name: p.name,
      ready: p.ready,
      finished: p.finished,
      wpm: p.wpm,
      accuracy: p.accuracy,
      progress: p.progress,
      place: room.state === 'racing' ? live.get(p.id) : p.place,
    })),
    standings: ordered.map((p, i) => ({
      id: p.id, name: p.name, wpm: p.wpm, accuracy: p.accuracy,
      progress: p.progress, finished: p.finished, place: i + 1,
    })),
    results: room.results,
  }
}

export class ArenaRoom {
  private state: DurableObjectState
  private rooms = new Map<string, Room>()
  private players = new Map<string, Player>()
  private queue: Player[] = []
  private ready: Promise<void>

  constructor(state: DurableObjectState) {
    this.state = state
    this.ready = state.storage.get<Snapshot>('arena').then((snapshot) => {
      if (!snapshot) return
      const sockets = state.getWebSockets()
      const findSocket = (playerId: string): WebSocket | undefined => {
        for (const ws of sockets) {
          const attachment = ws.deserializeAttachment() as { playerId?: string } | null
          if (attachment?.playerId === playerId) return ws
        }
        return undefined
      }
      for (const raw of snapshot.rooms) {
        const room: Room = {
          code: raw.code, state: raw.state, passage: raw.passage,
          startAt: raw.startAt, countdownEnds: raw.countdownEnds,
          players: new Map(), results: raw.results,
        }
        for (const p of raw.players) {
          const ws = findSocket(p.id)
          if (!ws) continue
          const player: Player = {
            id: p.id, ws, name: p.name, roomCode: raw.code,
            ready: p.ready, finished: p.finished, wpm: p.wpm,
            accuracy: p.accuracy, progress: p.progress, place: p.place, result: p.result,
          }
          room.players.set(p.id, player)
          this.players.set(p.id, player)
        }
        if (room.players.size) this.rooms.set(raw.code, room)
      }
      for (const q of snapshot.queue) {
        const ws = findSocket(q.id)
        if (!ws) continue
        const player = this.players.get(q.id)
        if (player) this.queue.push(player)
      }
    })
  }

  async fetch(request: Request): Promise<Response> {
    if (request.headers.get('Upgrade')?.toLowerCase() !== 'websocket') {
      return new Response('Expected WebSocket upgrade', { status: 426 })
    }
    const pair = new WebSocketPair()
    const client = pair[0]
    const server = pair[1]
    this.state.acceptWebSocket(server)

    const player: Player = {
      id: id(), ws: server, name: 'Player', roomCode: null,
      ready: false, finished: false, wpm: 0, accuracy: 100,
      progress: 0, result: null, place: null,
    }
    server.serializeAttachment({ playerId: player.id })
    this.players.set(player.id, player)
    return new Response(null, { status: 101, webSocket: client })
  }

  async webSocketMessage(ws: WebSocket, message: string | ArrayBuffer): Promise<void> {
    await this.ready
    const attachment = ws.deserializeAttachment() as { playerId?: string } | null
    const player = attachment?.playerId ? this.players.get(attachment.playerId) : undefined
    if (!player) return

    let msg: Record<string, any>
    try { msg = JSON.parse(String(message)) } catch { return }

    if (msg.type === 'quick') {
      player.name = clean(msg.name)
      if (!this.queue.includes(player)) this.queue.push(player)
      send(ws, { type: 'searching' })
      if (this.queue.length >= 2) {
        const group = this.queue.splice(0, Math.min(4, this.queue.length))
        const room = this.createRoom(group[0])
        for (let i = 1; i < group.length; i++) this.addPlayer(room, group[i])
        for (const p of room.players.values()) {
          send(p.ws, { type: 'joined', code: room.code, playerId: p.id, room: publicRoom(room) })
        }
        this.broadcast(room)
        await this.persist()
      }
      return
    }

    if (msg.type === 'cancel') {
      this.queue = this.queue.filter((p) => p !== player)
      send(ws, { type: 'cancelled' })
      return
    }

    if (msg.type === 'create') {
      const room = this.createRoom(player)
      send(ws, { type: 'joined', code: room.code, playerId: player.id, room: publicRoom(room) })
      this.broadcast(room)
      await this.persist()
      return
    }

    if (msg.type === 'join') {
      const room = this.rooms.get(String(msg.code || '').toUpperCase())
      if (!room) return send(ws, { type: 'error', message: 'No room with that code.' })
      if (room.state !== 'lobby' && room.state !== 'results') {
        return send(ws, { type: 'error', message: 'That race is already running.' })
      }
      if (room.players.size >= 8) return send(ws, { type: 'error', message: 'Room is full.' })
      if (room.state === 'results') this.resetRoom(room)
      player.name = clean(msg.name)
      this.addPlayer(room, player)
      send(ws, { type: 'joined', code: room.code, playerId: player.id, room: publicRoom(room) })
      this.broadcast(room)
      await this.persist()
      return
    }

    if (!player.roomCode) return
    const room = this.rooms.get(player.roomCode)
    if (!room) return

    if (msg.type === 'ready') {
      player.ready = Boolean(msg.ready)
      if (room.state === 'lobby') {
        const all = [...room.players.values()].every((p) => p.ready)
        if (all && room.players.size >= 2) {
          room.state = 'countdown'
          room.countdownEnds = Date.now() + 3000
          room.passage = passage()
          room.results = []
          for (const p of room.players.values()) {
            p.finished = false; p.progress = 0; p.wpm = 0; p.result = null; p.place = null
          }
        }
      }
      this.broadcast(room)
      await this.persist()
      await this.scheduleTick()
      return
    }

    if (msg.type === 'progress') {
      if (room.state !== 'racing') return
      player.wpm = Math.max(0, Number(msg.wpm) || 0)
      player.accuracy = Math.max(0, Math.min(100, Number(msg.accuracy) ?? 100))
      player.progress = Math.max(0, Math.min(1, Number(msg.progress) || 0))
      return
    }

    if (msg.type === 'finish') {
      if (room.state !== 'racing' || player.finished) return
      player.finished = true
      player.progress = 1
      player.result = {
        wpm: Number(msg.result?.wpm) || 0,
        rawWpm: Number(msg.result?.rawWpm) || 0,
        accuracy: Number(msg.result?.accuracy) || 0,
        consistency: Number(msg.result?.consistency) || 0,
      }
      player.wpm = player.result.wpm
      player.accuracy = player.result.accuracy
      if ([...room.players.values()].every((p) => p.finished)) this.finishRace(room)
      else this.broadcast(room)
      await this.persist()
      return
    }

    if (msg.type === 'rematch') {
      if (room.state !== 'results') return
      this.resetRoom(room)
      this.broadcast(room)
      await this.persist()
      return
    }

    if (msg.type === 'leave') this.removePlayer(player)
  }

  async webSocketClose(ws: WebSocket): Promise<void> {
    await this.ready
    const attachment = ws.deserializeAttachment() as { playerId?: string } | null
    const player = attachment?.playerId ? this.players.get(attachment.playerId) : undefined
    if (player) this.removePlayer(player)
  }

  async alarm(): Promise<void> {
    await this.ready
    const now = Date.now()
    for (const room of this.rooms.values()) {
      if (room.state === 'countdown' && now >= room.countdownEnds) {
        room.state = 'racing'
        room.startAt = now
        room.countdownEnds = 0
      }
      if (room.state === 'racing' && now - room.startAt > 120000) this.finishRace(room)
      this.broadcast(room)
    }
    await this.scheduleTick()
  }

  private createRoom(creator: Player): Room {
    const room: Room = {
      code: code(), state: 'lobby', passage: null, startAt: 0,
      countdownEnds: 0, players: new Map(), results: [],
    }
    this.rooms.set(room.code, room)
    this.addPlayer(room, creator)
    return room
  }

  private addPlayer(room: Room, player: Player): void {
    this.queue = this.queue.filter((p) => p !== player)
    player.roomCode = room.code
    room.players.set(player.id, player)
    this.players.set(player.id, player)
  }

  private removePlayer(player: Player): void {
    this.queue = this.queue.filter((p) => p !== player)
    const room = player.roomCode ? this.rooms.get(player.roomCode) : undefined
    if (room) {
      room.players.delete(player.id)
      if (!room.players.size) this.rooms.delete(room.code)
      else {
        if (room.state === 'countdown' && [...room.players.values()].some((p) => !p.ready)) {
          room.state = 'lobby'
          room.countdownEnds = 0
        }
        this.broadcast(room)
      }
    }
    this.players.delete(player.id)
    void this.persist()
    void this.scheduleTick()
  }

  private resetRoom(room: Room): void {
    room.state = 'lobby'
    room.results = []
    room.passage = null
    for (const p of room.players.values()) {
      p.ready = false; p.finished = false; p.progress = 0; p.wpm = 0; p.result = null; p.place = null
    }
  }

  private finishRace(room: Room): void {
    room.state = 'results'
    const ranked = [...room.players.values()]
      .map((p) => ({
        id: p.id, name: p.name,
        wpm: p.result?.wpm ?? p.wpm,
        rawWpm: p.result?.rawWpm ?? 0,
        accuracy: p.result?.accuracy ?? p.accuracy,
        consistency: p.result?.consistency ?? 0,
        finished: p.finished,
      }))
      .sort((a, b) => b.wpm * (b.accuracy / 100) - a.wpm * (a.accuracy / 100))
    ranked.forEach((r, i) => {
      const entry = r as Record<string, unknown> & { place: number }
      entry.place = i + 1
      const player = room.players.get(String(r.id))
      if (player) player.place = i + 1
    })
    room.results = ranked as Array<Record<string, unknown>>
    this.broadcast(room)
  }

  private broadcast(room: Room): void {
    const payload = JSON.stringify({ type: 'room', room: publicRoom(room) })
    for (const player of room.players.values()) {
      try { player.ws.send(payload) } catch { /* socket gone */ }
    }
  }

  private async scheduleTick(): Promise<void> {
    if (this.rooms.size) await this.state.storage.setAlarm(Date.now() + 1000)
    else await this.state.storage.deleteAlarm()
  }

  private async persist(): Promise<void> {
    const snapshot: Snapshot = {
      rooms: [...this.rooms.values()].map((room) => ({
        code: room.code, state: room.state, passage: room.passage,
        startAt: room.startAt, countdownEnds: room.countdownEnds, results: room.results,
        players: [...room.players.values()].map((p) => ({
          id: p.id, name: p.name, ready: p.ready, finished: p.finished,
          wpm: p.wpm, accuracy: p.accuracy, progress: p.progress,
          place: p.place, result: p.result,
        })),
      })),
      queue: this.queue.map((p) => ({ id: p.id, name: p.name })),
    }
    await this.state.storage.put('arena', snapshot)
  }
}
