import type { RoomState } from '../lib/multiplayer'

type MenuProps = {
  name: string
  setName: (name: string) => void
  code: string
  setCode: (code: string) => void
  error: string
  onQuick: () => void
  onCreate: () => void
  onJoin: () => void
  onBack: () => void
}

export function ArenaMenu({ name, setName, code, setCode, error, onQuick, onCreate, onJoin, onBack }: MenuProps) {
  return (
    <section className="arena-menu">
      <button className="back-link" onClick={onBack}>← Back to test</button>
      <div className="arena-title">
        <span className="section-kicker">// MULTIPLAYER</span>
        <h1>THE ARENA</h1>
        <p>Race real people. Same words, same clock, one winner.</p>
      </div>

      <label className="name-field">
        <span>DISPLAY NAME</span>
        <input value={name} maxLength={16} onChange={(e) => setName(e.target.value)} placeholder="Your name" />
      </label>

      {error && <div className="arena-error">{error}</div>}

      <div className="arena-options">
        <button className="arena-option featured" onClick={onQuick}>
          <span className="option-icon">⚡</span>
          <strong>Quick Play</strong>
          <span>Instant match with the next racer.</span>
          <em>→</em>
        </button>
        <button className="arena-option" onClick={onCreate}>
          <span className="option-icon">＋</span>
          <strong>Create room</strong>
          <span>Invite friends with a code.</span>
          <em>→</em>
        </button>
        <div className="arena-option join-option">
          <span className="option-icon">⌁</span>
          <strong>Join room</strong>
          <span>Enter a code to race your friends.</span>
          <div className="join-row">
            <input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="CODE" maxLength={6} />
            <button onClick={onJoin}>Join</button>
          </div>
        </div>
      </div>
    </section>
  )
}

type SearchingProps = { onCancel: () => void }

export function Searching({ onCancel }: SearchingProps) {
  return (
    <section className="searching-screen">
      <div className="searching-ring"><span /></div>
      <h2>Finding a racer…</h2>
      <p>Looking for someone at your level.</p>
      <button className="btn btn-quiet" onClick={onCancel}>Cancel</button>
    </section>
  )
}

type LobbyProps = {
  room: RoomState
  playerId: string
  onReady: (ready: boolean) => void
  onLeave: () => void
}

export function RoomLobby({ room, playerId, onReady, onLeave }: LobbyProps) {
  const me = room.players.find((p) => p.id === playerId)
  const allReady = room.players.length >= 2 && room.players.every((p) => p.ready)

  return (
    <section className="room-lobby">
      <div className="room-top">
        <button className="back-link" onClick={onLeave}>← Leave room</button>
        <span className="section-kicker">// PRIVATE ROOM</span>
      </div>

      <div className="room-code-block">
        <span>ROOM CODE</span>
        <strong>{room.code}</strong>
        <p>Share this code with anyone you want to race.</p>
      </div>

      {room.state === 'countdown' ? (
        <div className="countdown-screen">
          <span className="countdown-number">{room.countdown}</span>
          <span>GET READY</span>
        </div>
      ) : (
        <>
          <div className="room-players">
            {room.players.map((p) => (
              <div key={p.id} className={`room-player ${p.ready ? 'ready' : ''} ${p.id === playerId ? 'self' : ''}`}>
                <span className="player-dot" />
                <span className="player-name">{p.name}{p.id === playerId && <em>YOU</em>}</span>
                <span className="player-status">{p.ready ? 'READY' : 'WAITING'}</span>
              </div>
            ))}
          </div>

          <button className={`btn ${me?.ready ? 'btn-quiet' : 'btn-primary'} btn-lg`} onClick={() => onReady(!me?.ready)}>
            {me?.ready ? 'Cancel ready' : 'Ready up'}
          </button>
          <p className="room-hint">
            {room.players.length < 2
              ? 'Need at least 2 players to start.'
              : allReady ? 'All racers ready — starting soon.' : 'Waiting for everyone to ready up.'}
          </p>
        </>
      )}
    </section>
  )
}
