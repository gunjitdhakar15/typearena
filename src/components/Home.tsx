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

      <div className="brut-top">
        <span>TYPEARENA</span>
        <span>SEASON 01 — OPEN ARENA</span>
        <span>{leader ? `LEADER ${leader.name} ${leader.rating}` : 'BOARD EMPTY'}</span>
      </div>

      <div className="brut-main">
        <div className="brut-left">
          <span className="brut-kicker">01 — THE PREMISE</span>
          <h1 className="brut-title">
            <span>TYPE</span>
            <span>RACE</span>
            <span className="solid">RANK.</span>
          </h1>
          <p className="brut-copy">Same words. Same clock. One winner. Every keystroke moves your rating.</p>

          <div className="brut-profile">
            <span style={{ color: rank.color }}>{rank.icon} {rank.label}</span>
            <strong>{profile?.rating ?? START_RATING}</strong>
            <span>KEYS {profile?.keys ?? 0}</span>
            <button onClick={onLeaderboard}>BOARD ↗</button>
          </div>
        </div>

        <div className="brut-right">
          <div className="brut-panel-head">LIVE MATCH · ROOM 4XK9P</div>
          <div className="brut-row brut-head">
            <span>RACER</span><span>WPM</span><span>PROGRESS</span>
          </div>
          <div className="brut-row">
            <span>01 YOU</span><strong>82</strong>
            <div className="brut-bar"><i style={{ width: '78%' }} /></div>
          </div>
          <div className="brut-row">
            <span>02 RIVAL</span><strong>64</strong>
            <div className="brut-bar rival"><i style={{ width: '61%' }} /></div>
          </div>
          <div className="brut-note">RATED 1V1 · +30 KEYS PER WIN · TOP 10 BOARD</div>
        </div>
      </div>

      <div className="brut-actions">
        <button onClick={onSolo}><span>01</span> SOLO SPRINT <em>→</em></button>
        <button onClick={onArena}><span>02</span> ENTER ARENA <em>→</em></button>
        <button onClick={onLeaderboard}><span>03</span> VIEW RANKS <em>→</em></button>
      </div>
    </section>
  )
}
