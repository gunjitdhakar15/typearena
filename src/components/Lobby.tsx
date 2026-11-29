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
      <button className="back-link" onClick={onBack}>← TEST</button>
      <div className="arena-title">
        <span className="section-kicker">// MULTIPLAYER</span>
        <h1>ARENA</h1>
        <p>Race real people. Same words, one winner.</p>
      </div>

      <div className="arena-strip">
        <span style={{ color: rank.color }}>{rank.icon} {rank.label}</span>
        <strong>{rating}</strong>
        <span>KEYS {profile?.keys ?? 0}</span>
        <button onClick={onLeaderboard}>LEADERBOARD ↗</button>
      </div>

      <label className="name-field">
        <span>DISPLAY NAME</span>
        <input value={name} maxLength={16} onChange={(e) => setName(e.target.value)} placeholder="Your name" />
      </label>

      {error && <div className="arena-error">! {error}</div>}

      <div className="arena-rows">
        <button className="arena-row" onClick={onQuick}>
          <span>01</span><strong>QUICK PLAY</strong><em>Rated 1v1 near your rating →</em>
        </button>
        <button className="arena-row" onClick={onChallenge}>
          <span>02</span><strong>START 1V1 MATCH</strong><em>Open a rated match →</em>
        </button>
        <button className="arena-row" onClick={onCreate}>
          <span>03</span><strong>CREATE ROOM</strong><em>Private, unrated →</em>
        </button>
        <div className="arena-row join-row">
          <span>04</span><strong>JOIN ROOM</strong>
          <div className="join-row-controls">
            <input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="CODE" maxLength={6} />
            <button onClick={onJoin}>JOIN →</button>
          </div>
        </div>
      </div>

      {openMatches.length > 0 && (
        <div className="arena-open">
          <span className="section-kicker">// OPEN MATCHES</span>
          {openMatches.map((match) => {
            const matchRank = getRank(match.rating)
            return (
              <button key={match.code} className="arena-open-row" onClick={() => onJoinCode(match.code)}>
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
      <span className="section-kicker">// MATCHMAKING</span>
      <h2>FINDING A RACER</h2>
      <p>Looking near {rating} rating. The range widens as you wait.</p>
      <div className="searching-bar"><i /></div>
      <button className="btn btn-outline" onClick={onCancel}>CANCEL</button>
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
        <button className="back-link" onClick={onLeave}>← LEAVE</button>
        <span className="section-kicker">{room.mode === 'private' ? '// PRIVATE ROOM' : '// 1V1 MATCH'}</span>
      </div>

      <div className="room-code-block">
        <span>{room.mode === 'private' ? 'ROOM CODE' : 'MATCH CODE'}</span>
        <strong>{room.code}</strong>
        <p>{room.rated ? 'Rated race — keys and rating at stake.' : 'Unrated practice with friends.'}</p>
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
                  <span className="player-rank" style={{ color: rank.color }}>{rank.icon} {p.rating}</span>
                  <span className="player-status">{p.ready ? 'READY' : 'WAITING'}</span>
                </div>
              )
            })}
          </div>

          <button className={`btn ${me?.ready ? 'btn-outline' : 'btn-primary'}`} onClick={() => onReady(!me?.ready)}>
            {me?.ready ? 'CANCEL READY' : 'READY UP'}
          </button>
          <p className="room-hint">
            {room.players.length < 2
              ? 'Need 2 racers to start.'
              : allReady ? 'All racers ready — starting soon.' : 'Waiting for the other racer.'}
          </p>
        </>
      )}
    </section>
  )
}
