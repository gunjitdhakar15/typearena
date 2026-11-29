import { useRef } from 'react'
import type { PointerEvent } from 'react'
import type { LeaderboardEntry, Profile } from '../lib/multiplayer'
import { getRank } from '../lib/ranks'
import { START_RATING } from '../lib/rating'

type Props = {
  profile: Profile | null
  leaderboard: LeaderboardEntry[]
  onSolo: () => void
  onArena: () => void
  onLeaderboard: () => void
}

const ROWS = [
  ['esc', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '=', '⌫'],
  ['tab', 'q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p', '[', ']', '\\'],
  ['caps', 'a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', ';', "'", 'enter'],
  ['shift', 'z', 'x', 'c', 'v', 'b', 'n', 'm', ',', '.', '/', 'shift'],
  ['ctrl', 'alt', 'cmd', '', 'space', '', 'cmd', 'alt', 'fn'],
]

function KeyboardRows() {
  return (
    <div className="kb-rows">
      {ROWS.map((row, i) => (
        <div className="kb-row" key={i}>
          {row.map((key, j) => (
            <span key={j} className={`kb-key ${key.length > 1 ? 'kb-wide' : ''}`}>{key}</span>
          ))}
        </div>
      ))}
    </div>
  )
}

export function Home({ profile, leaderboard, onSolo, onArena, onLeaderboard }: Props) {
  const stageRef = useRef<HTMLElement>(null)
  const rank = getRank(profile?.rating ?? START_RATING)
  const leader = leaderboard[0]

  const moveGlow = (event: PointerEvent<HTMLElement>) => {
    const el = stageRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    el.style.setProperty('--mx', `${event.clientX - rect.left}px`)
    el.style.setProperty('--my', `${event.clientY - rect.top}px`)
  }

  return (
    <section className="home-screen" ref={stageRef} onPointerMove={moveGlow}>
      <div className="keyboard-bg" aria-hidden="true">
        <div className="kb-layer kb-dim"><KeyboardRows /></div>
        <div className="kb-layer kb-lit"><KeyboardRows /></div>
      </div>

      <div className="home-content">
        <span className="section-kicker">// TYPE · RACE · RANK</span>
        <h1 className="home-title">TYPE. RACE.<br /><span>RANK.</span></h1>
        <p className="home-tagline">Race real people. Same words, one winner. Every keystroke moves your rating.</p>

        <div className="home-actions">
          <button className="btn btn-primary btn-lg" onClick={onSolo}>Solo sprint</button>
          <button className="btn btn-outline btn-lg" onClick={onArena}>Enter arena</button>
        </div>

        <div className="home-player">
          <span className="home-rank" style={{ color: rank.color }}>{rank.icon} {rank.label}</span>
          <strong>{profile?.rating ?? START_RATING}</strong>
          <span>◆ {profile?.keys ?? 0} keys</span>
          <button className="btn btn-quiet" onClick={onLeaderboard}>Leaderboard</button>
        </div>

        <p className="home-foot">
          {leader ? `${leader.name} leads at ${leader.rating}. ` : 'Be the first on the board. '}
          Guest profile saved in this browser.
        </p>
      </div>
    </section>
  )
}
