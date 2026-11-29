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

const FRAGMENTS = [
  { text: '82 WPM', top: '18%', left: '9%', delay: '0s' },
  { text: '100%', top: '28%', left: '79%', delay: '-2s' },
  { text: '+30 KEYS', top: '64%', left: '12%', delay: '-4s' },
  { text: '1V1', top: '72%', left: '81%', delay: '-1s' },
  { text: 'asdf', top: '46%', left: '5%', delay: '-6s' },
  { text: '120', top: '38%', left: '88%', delay: '-3s' },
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

function LineIcon({ kind }: { kind: 'bolt' | 'target' | 'trophy' | 'wave' }) {
  const common = {
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.6,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  }
  return (
    <svg className="why-icon" viewBox="0 0 24 24" width="26" height="26" aria-hidden="true">
      {kind === 'bolt' && <path {...common} d="M13 2 4 14h6l-1 8 9-12h-6l1-8Z" />}
      {kind === 'target' && (
        <>
          <circle {...common} cx="12" cy="12" r="9" />
          <circle {...common} cx="12" cy="12" r="4" />
          <path {...common} d="M12 1v3M12 20v3M1 12h3M20 12h3" />
        </>
      )}
      {kind === 'trophy' && <path {...common} d="M7 4h10v5a5 5 0 0 1-10 0V4Zm0 1H4v3a4 4 0 0 0 4 4m9-7h3v3a4 4 0 0 1-4 4M9 20h6M12 14v6" />}
      {kind === 'wave' && <path {...common} d="M2 14h4l3-8 4 12 3-7 2 3h4" />}
    </svg>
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

      <div className="float-fragments" aria-hidden="true">
        {FRAGMENTS.map((fragment) => (
          <span
            key={fragment.text}
            style={{ top: fragment.top, left: fragment.left, animationDelay: fragment.delay }}
          >
            {fragment.text}
          </span>
        ))}
      </div>

      <section className="home-hero">
        <div className="hero-content">
          <span className="hero-pill">// TYPE · RACE · RANK</span>
          <h1 className="hero-title">NO LIMITS.<br /><span>JUST KEYS.</span></h1>
          <p className="hero-copy">Race real people. Same words, one winner. Every keystroke moves your rating.</p>

          <div className="hero-actions">
            <button className="btn btn-primary btn-lg" onClick={onSolo}>Solo sprint</button>
            <button className="btn btn-outline btn-lg" onClick={onArena}>Enter arena</button>
          </div>

          <div className="hero-dots" aria-hidden="true"><i className="active" /><i /><i /></div>

          <div className="hero-control">
            <span className="control-label">MODE</span>
            <button onClick={onSolo}>Solo</button>
            <button onClick={onArena}>Arena</button>
            <button onClick={onLeaderboard}>Ranks</button>
          </div>

          <div className="hero-player">
            <span style={{ color: rank.color }}>{rank.icon} {rank.label}</span>
            <strong>{profile?.rating ?? START_RATING}</strong>
            <span>◆ {profile?.keys ?? 0} keys</span>
          </div>
        </div>
      </section>

      <section className="home-section">
        <span className="section-kicker">// BUILT FOR RACERS</span>
        <h2>Why TypeArena?</h2>
        <div className="why-grid">
          <article className="why-card">
            <LineIcon kind="bolt" />
            <strong>Real 1v1 races</strong>
            <p>Quick Play pairs you with a racer near your rating. Same passage, one winner.</p>
          </article>
          <article className="why-card">
            <LineIcon kind="target" />
            <strong>Live feedback</strong>
            <p>WPM, accuracy and position update as you type — not after the fact.</p>
          </article>
          <article className="why-card">
            <LineIcon kind="trophy" />
            <strong>Keys and ranks</strong>
            <p>Every race pays keys. Wins move your rating from Rookie to Legend.</p>
          </article>
          <article className="why-card">
            <LineIcon kind="wave" />
            <strong>Top 10 board</strong>
            <p>A live leaderboard of the fastest racers, right in your profile.</p>
          </article>
        </div>
      </section>

      <section className="home-section">
        <span className="section-kicker">// THE FULL PICTURE</span>
        <h2>All in one place</h2>
        <div className="product-mock">
          <div className="mock-top">
            <span className="mock-dots"><i /><i /><i /></span>
            <span>LIVE RACE · ROOM 4XK9P</span>
          </div>
          <div className="mock-lanes">
            <div className="mock-lane"><span>01</span><strong>YOU</strong><div className="mock-track"><i style={{ width: '78%' }} /></div><em>82 WPM</em></div>
            <div className="mock-lane rival"><span>02</span><strong>RIVAL</strong><div className="mock-track"><i style={{ width: '61%' }} /></div><em>64 WPM</em></div>
          </div>
          <div className="mock-words">current if sketch match arc recent gradual slow fluid gravity cold curve who terminal balance free grid pattern pace micro within</div>
        </div>
      </section>

      <p className="home-foot">
        {leader ? `${leader.name} leads at ${leader.rating}. ` : 'Be the first on the board. '}
        Guest profile saved in this browser.
      </p>
    </section>
  )
}
