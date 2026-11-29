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

export function Home({ profile, leaderboard, onSolo, onArena, onLeaderboard }: Props) {
  const rank = getRank(profile?.rating ?? START_RATING)
  const leader = leaderboard[0]

  return (
    <section className="home-screen">
      <div className="brut-top">
        <span>// TYPEARENA</span>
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
          <div className="brut-panel-head">LIVE MATCH // ROOM 4XK9P</div>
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
