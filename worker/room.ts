import { WORDS } from '../src/data/words'
import { getRank } from '../src/lib/ranks'
import { START_RATING, ratingDelta, KEYS_WIN, KEYS_LOSS } from '../src/lib/rating'

type RoomMode = 'quick' | 'challenge' | 'private'
type RoomState = 'lobby' | 'countdown' | 'racing' | 'results'

type ProfileRecord = {
  name: string
  rating: number
  keys: number
  wins: number
  losses: number
  updatedAt: number
}

type Player = {
  id: string
  ws: WebSocket
  name: string
  accountId: string
  rating: number
  roomCode: string | null
  ready: boolean
  finished: boolean
  wpm: number
  accuracy: number
  progress: number
  result: Record<string, number> | null
  place: number | null
  queuedAt: number
}

type Room = {
  code: string
  mode: RoomMode
  rated: boolean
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
    mode: RoomMode
    rated: boolean
    state: RoomState
    passage: string | null
    startAt: number
    countdownEnds: number
    results: Array<Record<string, unknown>>
    players: Array<{
      id: string; name: string; accountId: string; rating: number
      ready: boolean; finished: boolean; wpm: number; accuracy: number
      progress: number; place: number | null; result: Record<string, number> | null
    }>
  }>
  queue: Array<{ id: string; name: string; accountId: string; rating: number; queuedAt: number }>
}

const MIN_RATING = 100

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

function clampWpm(value: unknown): number {
  return Math.max(0, Math.min(300, Number(value) || 0))
}

function clampPct(value: unknown): number {
  return Math.max(0, Math.min(100, Number(value) ?? 100))
}

function publicRoom(room: Room) {
  const now = Date.now()
  const ordered = [...room.players.values()].sort((a, b) => b.progress - a.progress || b.wpm - a.wpm)
  const live = new Map(ordered.map((p, i) => [p.id, i + 1]))
  return {
    code: room.code,
    mode: room.mode,
    rated: room.rated,
    state: room.state,
    passage: room.passage,
    startAt: room.startAt,
    countdown: room.countdownEnds ? Math.max(0, Math.ceil((room.countdownEnds - now) / 1000)) : 0,
    players: [...room.players.values()].map((p) => ({
      id: p.id,
      name: p.name,
      rating: p.rating,
      rank: getRank(p.rating).label,
      ready: p.ready,
      finished: p.finished,
      wpm: p.wpm,
      accuracy: p.accuracy,
      progress: p.progress,
      place: room.state === 'racing' ? live.get(p.id) : p.place,
    })),
    standings: ordered.map((p, i) => ({
      id: p.id,
      name: p.name,
      rating: p.rating,
      rank: getRank(p.rating).label,
      wpm: p.wpm,
      accuracy: p.accuracy,
      progress: p.progress,
      finished: p.finished,
      place: i + 1,
    })),
    results: room.results,
  }
}

export class ArenaRoom {
  private state: DurableObjectState
  private rooms = new Map<string, Room>()
  private players = new Map<string, Player>()
  private queue: Player[] = []
  private profiles = new Map<string, ProfileRecord>()
  private ready: Promise<void>

  constructor(state: DurableObjectState) {
    this.state = state
    this.ready = Promise.all([
      state.storage.get<Snapshot>('arena'),
      state.storage.get<Record<string, ProfileRecord>>('profiles'),
    ]).then(([snapshot, profiles]) => {
      if (profiles) {
        for (const [key, value] of Object.entries(profiles)) this.profiles.set(key, value)
      }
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
          code: raw.code,
          mode: raw.mode ?? 'private',
          rated: raw.rated ?? false,
          state: raw.state,
          passage: raw.passage,
          startAt: raw.startAt,
          countdownEnds: raw.countdownEnds,
          players: new Map(),
          results: raw.results,
        }
        for (const p of raw.players) {
          const ws = findSocket(p.id)
          if (!ws) continue
          const player: Player = {
            id: p.id, ws, name: p.name,
            accountId: p.accountId || p.id,
            rating: p.rating || START_RATING,
            roomCode: raw.code,
            ready: p.ready, finished: p.finished,
            wpm: p.wpm, accuracy: p.accuracy, progress: p.progress,
            place: p.place, result: p.result, queuedAt: p.queuedAt || 0,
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

    const playerId = id()
    const player: Player = {
      id: playerId, ws: server, name: 'Player',
      accountId: playerId, rating: START_RATING, roomCode: null,
      ready: false, finished: false, wpm: 0, accuracy: 100,
      progress: 0, result: null, place: null, queuedAt: 0,
    }
    server.serializeAttachment({ playerId })
    this.players.set(playerId, player)
    return new Response(null, { status: 101, webSocket: client })
  }

  async webSocketMessage(ws: WebSocket, message: string | ArrayBuffer): Promise<void> {
    await this.ready
    const attachment = ws.deserializeAttachment() as { playerId?: string } | null
    const player = attachment?.playerId ? this.players.get(attachment.playerId) : undefined
    if (!player) return

    let msg: Record<string, any>
    try { msg = JSON.parse(String(message)) } catch { return }

    if (msg.type === 'hello') {
      player.accountId = String(msg.accountId || player.accountId).slice(0, 120)
      const profile = this.getProfile(player.accountId, msg.name)
      player.rating = profile.rating
      send(ws, { type: 'profile', profile: this.publicProfile(player.accountId, profile) })
      send(ws, { type: 'open-matches', matches: this.openMatches() })
      send(ws, { type: 'leaderboard', entries: this.leaderboard() })
      return
    }

    if (msg.type === 'leaderboard') {
      send(ws, { type: 'leaderboard', entries: this.leaderboard() })
      return
    }

    if (msg.type === 'quick') {
      player.name = clean(msg.name)
      player.rating = this.getProfile(player.accountId, msg.name).rating
      player.queuedAt = Date.now()
      if (!this.queue.includes(player)) this.queue.push(player)
      send(ws, { type: 'searching', rating: player.rating })
      await this.tryMatch()
      return
    }

    if (msg.type === 'challenge') {
      player.name = clean(msg.name)
      player.rating = this.getProfile(player.accountId, msg.name).rating
      const room = this.createRoom(player, 'challenge', true)
      send(ws, { type: 'joined', code: room.code, playerId: player.id, room: publicRoom(room) })
      this.broadcast(room)
      this.broadcastOpenMatches()
      await this.persist()
      return
    }

    if (msg.type === 'cancel') {
      this.queue = this.queue.filter((p) => p !== player)
      send(ws, { type: 'cancelled' })
      return
    }

    if (msg.type === 'create') {
      player.name = clean(msg.name)
      const room = this.createRoom(player, 'private', false)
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
      const limit = room.mode === 'private' ? 8 : 2
      if (room.players.size >= limit) return send(ws, { type: 'error', message: 'Room is full.' })
      if (room.state === 'results') this.resetRoom(room)
      player.name = clean(msg.name)
      player.rating = this.getProfile(player.accountId, msg.name).rating
      this.addPlayer(room, player)
      send(ws, { type: 'joined', code: room.code, playerId: player.id, room: publicRoom(room) })
      this.broadcast(room)
      this.broadcastOpenMatches()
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
      player.wpm = clampWpm(msg.wpm)
      player.accuracy = clampPct(msg.accuracy)
      player.progress = Math.max(0, Math.min(1, Number(msg.progress) || 0))
      return
    }

    if (msg.type === 'finish') {
      if (room.state !== 'racing' || player.finished) return
      player.finished = true
      player.progress = 1
      player.result = {
        wpm: clampWpm(msg.result?.wpm),
        rawWpm: clampWpm(msg.result?.rawWpm),
        accuracy: clampPct(msg.result?.accuracy),
        consistency: clampPct(msg.result?.consistency),
      }
      player.wpm = player.result.wpm
      player.accuracy = player.result.accuracy
      if ([...room.players.values()].every((p) => p.finished)) await this.finishRace(room)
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
      if (room.state === 'racing' && now - room.startAt > 120000) await this.finishRace(room)
      this.broadcast(room)
    }
    await this.scheduleTick()
  }

  private getProfile(accountId: string, name?: unknown): ProfileRecord {
    const cleanName = clean(name || 'Player')
    let profile = this.profiles.get(accountId)
    if (!profile) {
      profile = { name: cleanName, rating: START_RATING, keys: 0, wins: 0, losses: 0, updatedAt: Date.now() }
      this.profiles.set(accountId, profile)
      void this.persistProfiles()
    } else if (profile.name !== cleanName) {
      profile.name = cleanName
      void this.persistProfiles()
    }
    return profile
  }

  private publicProfile(accountId: string, profile: ProfileRecord) {
    return { accountId, ...profile }
  }

  private leaderboard() {
    return [...this.profiles.entries()]
      .map(([accountId, p]) => ({
        accountId,
        name: p.name,
        rating: p.rating,
        rank: getRank(p.rating).label,
        wins: p.wins,
        losses: p.losses,
        keys: p.keys,
      }))
      .sort((a, b) => b.rating - a.rating || b.wins - a.wins)
      .slice(0, 10)
  }

  private broadcastLeaderboard(): void {
    const payload = JSON.stringify({ type: 'leaderboard', entries: this.leaderboard() })
    for (const player of this.players.values()) send(player.ws, payload)
  }

  private openMatches() {
    const matches = []
    for (const room of this.rooms.values()) {
      if (room.mode !== 'challenge' || room.state !== 'lobby' || room.players.size !== 1) continue
      const host = [...room.players.values()][0]
      matches.push({ code: room.code, host: host.name, rating: host.rating, rank: getRank(host.rating).label })
    }
    return matches
  }

  private broadcastOpenMatches(): void {
    const payload = JSON.stringify({ type: 'open-matches', matches: this.openMatches() })
    for (const player of this.players.values()) send(player.ws, payload)
  }

  private findOpponent(player: Player): Player | undefined {
    const elapsed = Date.now() - player.queuedAt
    const tolerance = Math.min(400, 100 + Math.floor(elapsed / 5000) * 50)
    let best: Player | undefined
    let bestDiff = Infinity
    for (const candidate of this.queue) {
      if (candidate === player) continue
      const diff = Math.abs(candidate.rating - player.rating)
      if (diff <= tolerance && diff < bestDiff) {
        best = candidate
        bestDiff = diff
      }
    }
    return best
  }

  private async tryMatch(): Promise<void> {
    // Someone who started a public challenge gets matched first.
    for (const room of this.rooms.values()) {
      if (room.mode !== 'challenge' || room.state !== 'lobby' || room.players.size !== 1) continue
      const host = [...room.players.values()][0]
      const opponent = this.findOpponent(host)
      if (!opponent) continue
      this.addPlayer(room, opponent)
      this.notifyJoined(room)
      this.broadcast(room)
      this.broadcastOpenMatches()
      await this.persist()
      return
    }

    if (this.queue.length < 2) return
    const first = this.queue[0]
    const opponent = this.findOpponent(first)
    if (!opponent) return
    const room = this.createRoom(first, 'quick', true)
    this.addPlayer(room, opponent)
    this.notifyJoined(room)
    this.broadcast(room)
    this.broadcastOpenMatches()
    await this.persist()
  }

  private notifyJoined(room: Room): void {
    for (const player of room.players.values()) {
      send(player.ws, { type: 'joined', code: room.code, playerId: player.id, room: publicRoom(room) })
    }
  }

  private createRoom(creator: Player, mode: RoomMode = 'private', rated = false): Room {
    const room: Room = {
      code: code(), mode, rated, state: 'lobby', passage: null, startAt: 0,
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
      this.broadcastOpenMatches()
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

  private async finishRace(room: Room): Promise<void> {
    room.state = 'results'
    const ranked = [...room.players.values()]
      .map((p) => ({
        id: p.id,
        name: p.name,
        wpm: p.result?.wpm ?? p.wpm,
        rawWpm: p.result?.rawWpm ?? 0,
        accuracy: p.result?.accuracy ?? p.accuracy,
        consistency: p.result?.consistency ?? 0,
        finished: p.finished,
        place: 0,
        keys: 0,
        ratingDelta: 0,
        rank: getRank(p.rating).label,
      }))
      .sort((a, b) => b.wpm * (b.accuracy / 100) - a.wpm * (a.accuracy / 100))

    ranked.forEach((entry, i) => {
      entry.place = i + 1
      const player = room.players.get(String(entry.id))
      if (player) player.place = i + 1
    })
    room.results = ranked

    if (room.rated && room.players.size === 2) {
      const winner = room.players.get(String(ranked[0].id))
      const loser = room.players.get(String(ranked[1].id))
      if (winner && loser && winner.accountId !== loser.accountId) {
        const wp = this.getProfile(winner.accountId, winner.name)
        const lp = this.getProfile(loser.accountId, loser.name)
        const delta = ratingDelta(wp.rating, lp.rating, 1)
        wp.rating = Math.max(MIN_RATING, wp.rating + delta)
        lp.rating = Math.max(MIN_RATING, lp.rating - delta)
        wp.keys += KEYS_WIN
        lp.keys += KEYS_LOSS
        wp.wins += 1
        lp.losses += 1
        wp.updatedAt = Date.now()
        lp.updatedAt = wp.updatedAt
        ranked[0].keys = KEYS_WIN
        ranked[0].ratingDelta = delta
        ranked[1].keys = KEYS_LOSS
        ranked[1].ratingDelta = -delta
        ranked[0].rank = getRank(wp.rating).label
        ranked[1].rank = getRank(lp.rating).label
        send(winner.ws, { type: 'profile', profile: this.publicProfile(winner.accountId, wp) })
        send(loser.ws, { type: 'profile', profile: this.publicProfile(loser.accountId, lp) })
        await this.persistProfiles()
        this.broadcastLeaderboard()
      }
    }

    this.broadcastOpenMatches()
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
        code: room.code,
        mode: room.mode,
        rated: room.rated,
        state: room.state,
        passage: room.passage,
        startAt: room.startAt,
        countdownEnds: room.countdownEnds,
        results: room.results,
        players: [...room.players.values()].map((p) => ({
          id: p.id, name: p.name, accountId: p.accountId, rating: p.rating,
          ready: p.ready, finished: p.finished, wpm: p.wpm, accuracy: p.accuracy,
          progress: p.progress, place: p.place, result: p.result,
        })),
      })),
      queue: this.queue.map((p) => ({
        id: p.id, name: p.name, accountId: p.accountId,
        rating: p.rating, queuedAt: p.queuedAt,
      })),
    }
    await this.state.storage.put('arena', snapshot)
  }

  private async persistProfiles(): Promise<void> {
    const record: Record<string, ProfileRecord> = {}
    for (const [key, value] of this.profiles) record[key] = value
    await this.state.storage.put('profiles', record)
  }
}
