import { useRef } from 'react'
import type { RoomPlayer, RoomState } from '../lib/multiplayer'

type Props = { room: RoomState; playerId: string }

const PLACE_SUFFIX = ['', '1ST', '2ND', '3RD']

export function CombatRace({ room, playerId }: Props) {
  const previous = useRef<Map<string, number>>(new Map())
  const ordered = [...room.players].sort((a, b) => (a.place ?? 99) - (b.place ?? 99))
  const current = new Map(ordered.map((p, i) => [p.id, i + 1]))
  const movement = new Map<string, number>()
  for (const p of ordered) {
    const before = previous.current.get(p.id)
    const now = current.get(p.id) ?? 0
    movement.set(p.id, before && before > now ? 1 : before && before < now ? -1 : 0)
  }
  previous.current = current

  return (
    <div className="combat-race">
      <div className="combat-head">
        <span className="section-kicker">// LIVE RACE</span>
        <span className="combat-room">{room.code}</span>
      </div>
      <div className="lanes">
        {ordered.map((p) => (
          <Lane key={p.id} player={p} self={p.id === playerId} move={movement.get(p.id) ?? 0} />
        ))}
      </div>
    </div>
  )
}

function Lane({ player, self, move }: { player: RoomPlayer; self: boolean; move: number }) {
  const place = player.place ?? 0
  return (
    <div className={`lane ${self ? 'lane-self' : ''} ${player.finished ? 'lane-done' : ''}`}>
      <div className="lane-top">
        <span className={`lane-place ${place <= 3 ? `lane-place-${place}` : ''}`}>
          {PLACE_SUFFIX[place] ?? `${place}TH`}
        </span>
        <span className="lane-name">{player.name}{self && <em>YOU</em>}</span>
        {move !== 0 && <span className={`lane-move ${move > 0 ? 'up' : 'down'}`}>{move > 0 ? '▲' : '▼'}</span>}
        <span className="lane-wpm">{Math.round(player.wpm)} <small>wpm</small></span>
      </div>
      <div className="lane-track">
        <div className="lane-fill" style={{ width: `${Math.min(100, player.progress * 100)}%` }} />
        <div className="lane-trail" style={{ left: `${Math.min(100, player.progress * 100)}%` }} />
        <div className="lane-racer" style={{ left: `${Math.min(100, player.progress * 100)}%` }} />
      </div>
      <div className="lane-foot">
        <span>{player.finished ? 'FINISHED' : `${Math.round(player.accuracy)}% acc`}</span>
        <span>{Math.round(player.progress * 100)}%</span>
      </div>
    </div>
  )
}
