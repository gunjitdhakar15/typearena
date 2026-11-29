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
      <div className="home-ticker" aria-hidden="true">
        <span>QUICK PLAY</span><b>◆</b><span>RATED 1V1</span><b>◆</b><span>EARN KEYS</span><b>◆</b>
        <span>CLIMB THE BOARD</span><b>◆</b><span>QUICK PLAY</span><b>◆</b><span>RATED 1V1</span><b>◆</b>
        <span>EARN KEYS</span><b>◆</b><span>CLIMB THE BOARD</span>
      </div>

      <div className="home-hero">
        <div className="home-copy">
          <span className="section-kicker">// SEASON 01 — OPEN ARENA</span>
          <h1 className="home-title">
            <span className="home-title-line">DOMINATE</span>
            <span className="home-title-line home-title-accent">THE ARENA</span>
          </h1>
          <p className="home-tagline">Same words. Same clock. One winner. Every keystroke moves your rating.</p>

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

        <div className="home-poster">
          <div className="poster-halo" />
          <div className="poster-scan" />
          <div className="poster-head">
            <span className="section-kicker">// LIVE MATCH FEED</span>
            <span className="poster-live">● REC</span>
          </div>
          <div className="poster-vs">VS</div>
          <div className="poster-lane">
            <span className="poster-seed">01</span>
            <span className="poster-name">YOU</span>
            <div className="poster-track"><i style={{ width: '78%' }} /></div>
            <strong>82</strong>
          </div>
          <div className="poster-lane rival">
            <span className="poster-seed">02</span>
            <span className="poster-name">RIVAL</span>
            <div className="poster-track"><i style={{ width: '61%' }} /></div>
            <strong>64</strong>
          </div>
          <div className="poster-foot"><span>WPM</span><span>ROUND 01 / BEST OF 1</span></div>
        </div>
      </div>

      <div className="home-stats">
        <div><strong>1V1</strong><span>RATED MATCHES</span></div>
        <div><strong>+30</strong><span>KEYS PER WIN</span></div>
        <div><strong>TOP 10</strong><span>LEADERBOARD</span></div>
        <div><strong>6</strong><span>RANKS TO EARN</span></div>
      </div>

      <div className="home-steps">
        <div><span>01</span><strong>QUEUE</strong><p>Quick Play finds a racer near your rating.</p></div>
        <div><span>02</span><strong>RACE</strong><p>Same passage, countdown, real-time standings.</p></div>
        <div><span>03</span><strong>CLIMB</strong><p>Win keys, gain rating, unlock the next badge.</p></div>
      </div>

      <p className="home-foot">
        {leader ? `${leader.name} leads the board at ${leader.rating}. ` : 'Be the first name on the board. '}
        Guest profile saved in this browser.
      </p>
    </section>
  )
}
