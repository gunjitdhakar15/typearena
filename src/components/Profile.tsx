import type { LeaderboardEntry, Profile } from '../lib/multiplayer'
import { getRank, nextRank, rankProgress } from '../lib/ranks'
import { START_RATING } from '../lib/rating'

type Props = {
  profile: Profile | null
  leaderboard: LeaderboardEntry[]
  onClose: () => void
}

export function ProfilePanel({ profile, leaderboard, onClose }: Props) {
  const rating = profile?.rating ?? START_RATING
  const rank = getRank(rating)
  const next = nextRank(rating)
  const progress = Math.round(rankProgress(rating) * 100)
  const wins = profile?.wins ?? 0
  const losses = profile?.losses ?? 0
  const total = wins + losses
  const winRate = total ? Math.round((wins / total) * 100) : 0

  return (
    <div className="overlay profile-overlay" onClick={onClose}>
      <section className="panel profile-panel" onClick={(e) => e.stopPropagation()}>
        <div className="panel-head">
          <span className="section-kicker">// YOUR PROFILE</span>
          <button className="btn btn-quiet" onClick={onClose}>✕</button>
        </div>

        <div className="profile-hero">
          <span className="profile-icon" style={{ color: rank.color }}>{rank.icon}</span>
          <div>
            <strong style={{ color: rank.color }}>{rank.label}</strong>
            <span>{profile?.name || 'Player'} · guest account</span>
          </div>
          <div className="profile-rating">
            <strong>{rating}</strong>
            <span>rating</span>
          </div>
        </div>

        <div className="rank-progress">
          <div className="rank-progress-label">
            <span>{rank.label}</span>
            <span>{next ? `${next.min} · ${next.label}` : 'MAX RANK'}</span>
          </div>
          <div className="rank-bar"><i style={{ width: `${progress}%`, background: rank.color }} /></div>
        </div>

        <div className="profile-stats">
          <div><strong>🔑 {profile?.keys ?? 0}</strong><span>keys</span></div>
          <div><strong>{wins}</strong><span>wins</span></div>
          <div><strong>{losses}</strong><span>losses</span></div>
          <div><strong>{winRate}%</strong><span>win rate</span></div>
        </div>

        <p className="profile-note">Sign-in with Gmail, email or GitHub can be linked later. Your guest progress stays on this browser.</p>

        <div className="panel-head leaderboard-head">
          <span className="section-kicker">// LEADERBOARD</span>
        </div>
        <div className="leaderboard-list">
          <div className="leaderboard-row leaderboard-title">
            <span>#</span><span>RACER</span><span>RATING</span><span>W/L</span>
          </div>
          {leaderboard.length === 0 && <p className="leaderboard-empty">No rated races yet.</p>}
          {leaderboard.map((entry, i) => (
            <div key={entry.accountId} className={`leaderboard-row ${entry.accountId === profile?.accountId ? 'leaderboard-self' : ''}`}>
              <span>{i + 1}</span>
              <span><i style={{ color: getRank(entry.rating).color }}>{getRank(entry.rating).icon}</i> {entry.name}</span>
              <span>{entry.rating}</span>
              <span>{entry.wins}/{entry.losses}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
