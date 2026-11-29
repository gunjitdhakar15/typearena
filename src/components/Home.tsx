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
  const rating = profile?.rating ?? START_RATING
  const rank = getRank(rating)
  const leader = leaderboard[0]

  return (
    <section className="home-screen">
      <div className="home-hero">
        <div className="home-copy">
          <span className="section-kicker">// TYPE · RACE · RANK</span>
          <h1>TYPE<br /><span>ARENA</span></h1>
          <p className="home-tagline">Don't type alone. Race real people, earn keys, climb the ranks.</p>

          <div className="home-actions">
            <button className="btn btn-primary btn-lg" onClick={onSolo}>▶ Solo sprint</button>
            <button className="btn btn-outline btn-lg" onClick={onArena}>⚔ Enter arena</button>
          </div>

          <div className="home-player">
            <span className="home-rank" style={{ color: rank.color }}>{rank.icon} {rank.label}</span>
            <strong>{rating}</strong>
            <span>🔑 {profile?.keys ?? 0} keys</span>
            <button className="btn btn-quiet" onClick={onLeaderboard}>Leaderboard →</button>
          </div>
        </div>

        <div className="home-visual">
          <div className="home-visual-head">
            <span className="section-kicker">// MATCH PREVIEW</span>
            <span className="home-live">● LIVE</span>
          </div>
          <div className="preview-lane">
            <span>01</span><strong>YOU</strong>
            <div className="preview-track"><i style={{ width: '78%' }} /></div>
            <em>82 WPM</em>
          </div>
          <div className="preview-lane rival">
            <span>02</span><strong>RIVAL</strong>
            <div className="preview-track"><i style={{ width: '61%' }} /></div>
            <em>64 WPM</em>
          </div>
          <div className="preview-foot"><span>SAME WORDS · SAME CLOCK</span><span>1V1</span></div>
        </div>
      </div>

      <div className="home-features">
        <div className="home-feature">
          <span>⚡</span>
          <strong>REAL 1V1</strong>
          <p>Quick match finds a racer near your rating. Same passage, one winner.</p>
        </div>
        <div className="home-feature">
          <span style={{ color: rank.color }}>{rank.icon}</span>
          <strong>KEYS &amp; RANKS</strong>
          <p>Every race pays keys. Wins move you from Rookie to Legend.</p>
        </div>
        <div className="home-feature">
          <span>♛</span>
          <strong>TOP 10 BOARD</strong>
          <p>{leader ? `${leader.name} leads at ${leader.rating} rating.` : 'Be the first name on the board.'}</p>
        </div>
      </div>

      <p className="home-foot">Guest profile saved in this browser. No sign-up needed.</p>
    </section>
  )
}
