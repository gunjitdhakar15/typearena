import type { OpenMatch, Profile, RoomState } from '../lib/multiplayer'
import { getRank } from '../lib/ranks'
import { START_RATING } from '../lib/rating'

type MenuProps = {
  name: string
  setName: (name: string) => void
  code: string
  setCode: (code: string) => void
  error: string
  profile: Profile | null
  openMatches: OpenMatch[]
  onQuick: () => void
  onChallenge: () => void
  onCreate: () => void
  onJoin: () => void
  onJoinCode: (code: string) => void
  onLeaderboard: () => void
  onBack: () => void
}

export function ArenaMenu({
  name, setName, code, setCode, error, profile, openMatches,
  onQuick, onChallenge, onCreate, onJoin, onJoinCode, onLeaderboard, onBack,
}: MenuProps) {
  const rating = profile?.rating ?? START_RATING
  const rank = getRank(rating)

  return (
    <section className="arena-menu">
      <button className="back-link" onClick={onBack}>← Back to test</button>
      <div className="arena-title">
        <span className="section-kicker">// MULTIPLAYER</span>
        <h1>THE ARENA</h1>
        <p>Race real people. Same words, same clock, one winner.</p>
      </div>

      <div className="arena-profile">
        <span className="arena-rank" style={{ color: rank.color }}>{rank.icon} {rank.label}</span>
        <strong>{rating}</strong>
        <span className="arena-keys">🔑 {profile?.keys ?? 0}</span>
        <button className="btn btn-quiet" onClick={onLeaderboard}>Leaderboard</button>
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
          <span>Rated 1v1 with a racer near your rating.</span>
          <em>→</em>
        </button>
        <button className="arena-option" onClick={onChallenge}>
          <span className="option-icon">◎</span>
          <strong>Start 1v1 Match</strong>
          <span>Open a rated match — others get matched into it.</span>
          <em>→</em>
        </button>
        <button className="arena-option" onClick={onCreate}>
          <span className="option-icon">＋</span>
          <strong>Create room</strong>
          <span>Private, unrated room for friends.</span>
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

      {openMatches.length > 0 && (
        <div className="open-matches">
          <span className="section-kicker">// OPEN MATCHES</span>
          {openMatches.map((match) => {
            const matchRank = getRank(match.rating)
            return (
              <button key={match.code} className="open-match" onClick={() => onJoinCode(match.code)}>
                <span style={{ color: matchRank.color }}>{matchRank.icon}</span>
                <strong>{match.host}</strong>
                <span>{match.rating} · {match.rank}</span>
                <em>{match.code} →</em>
              </button>
            )
          })}
        </div>
      )}
    </section>
  )
}

type SearchingProps = {
  onCancel: () => void
  rating: number
}

export function Searching({ onCancel, rating }: SearchingProps) {
  return (
    <section className="searching-screen">
      <div className="searching-ring"><span /></div>
      <h2>Finding a racer…</h2>
      <p>Looking for someone near {rating} rating.</p>
      <p className="searching-hint">The range widens the longer you wait.</p>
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
        <span className="section-kicker">{room.mode === 'private' ? '// PRIVATE ROOM' : '// 1V1 MATCH'}</span>
      </div>

      <div className="room-code-block">
        <span>{room.mode === 'private' ? 'ROOM CODE' : 'MATCH CODE'}</span>
        <strong>{room.code}</strong>
        <p>{room.rated ? 'Rated race — win keys and rating.' : 'Unrated practice with friends.'}</p>
      </div>

      {room.state === 'countdown' ? (
        <div className="countdown-screen">
          <span className="countdown-number">{room.countdown}</span>
          <span>GET READY</span>
        </div>
      ) : (
        <>
          <div className="room-players">
            {room.players.map((p) => {
              const rank = getRank(p.rating)
              return (
                <div key={p.id} className={`room-player ${p.ready ? 'ready' : ''} ${p.id === playerId ? 'self' : ''}`}>
                  <span className="player-dot" />
                  <span className="player-name">{p.name}{p.id === playerId && <em>YOU</em>}</span>
                  <span className="player-rank" style={{ color: rank.color }}>{rank.icon} {p.rating} {rank.label}</span>
                  <span className="player-status">{p.ready ? 'READY' : 'WAITING'}</span>
                </div>
              )
            })}
          </div>

          <button className={`btn ${me?.ready ? 'btn-quiet' : 'btn-primary'} btn-lg`} onClick={() => onReady(!me?.ready)}>
            {me?.ready ? 'Cancel ready' : 'Ready up'}
          </button>
          <p className="room-hint">
            {room.players.length < 2
              ? 'Need 2 racers to start.'
              : allReady ? 'All racers ready — starting soon.' : 'Waiting for the other racer to ready up.'}
          </p>
        </>
      )}
    </section>
  )
}
