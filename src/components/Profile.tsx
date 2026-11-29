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
      <section className="profile-panel" onClick={(e) => e.stopPropagation()}>
        <div className="profile-head">
          <span className="section-kicker">// PROFILE</span>
          <button onClick={onClose}>CLOSE ✕</button>
        </div>

        <div className="profile-identity">
          <span className="profile-icon" style={{ color: rank.color }}>{rank.icon}</span>
          <div className="profile-name">
            <strong>{rank.label}</strong>
            <span>{profile?.name || 'Player'} · GUEST</span>
          </div>
          <div className="profile-rating"><strong>{rating}</strong><span>RATING</span></div>
        </div>

        <div className="progress-label">
          <span>{rank.label}</span>
          <span>{next ? `${next.min} · ${next.label}` : 'MAX RANK'}</span>
        </div>
        <div className="profile-bar"><i style={{ width: `${progress}%`, background: rank.color }} /></div>

        <div className="profile-stats">
          <div><strong>{profile?.keys ?? 0}</strong><span>KEYS</span></div>
          <div><strong>{wins}</strong><span>WINS</span></div>
          <div><strong>{losses}</strong><span>LOSSES</span></div>
          <div><strong>{winRate}%</strong><span>WIN RATE</span></div>
        </div>

        <div className="profile-head leaderboard-head">
          <span className="section-kicker">// LEADERBOARD</span>
        </div>
        <table className="leaderboard-table">
          <thead><tr><th>#</th><th>RACER</th><th>RANK</th><th>RATING</th><th>W/L</th></tr></thead>
          <tbody>
            {leaderboard.length === 0 && (
              <tr><td colSpan={5} className="leaderboard-empty">No rated races yet.</td></tr>
            )}
            {leaderboard.map((entry, i) => (
              <tr key={entry.accountId} className={entry.accountId === profile?.accountId ? 'leaderboard-self' : ''}>
                <td>{i + 1}</td>
                <td><i style={{ color: getRank(entry.rating).color }}>{getRank(entry.rating).icon}</i> {entry.name}</td>
                <td>{entry.rank}</td>
                <td>{entry.rating}</td>
                <td>{entry.wins}/{entry.losses}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <p className="profile-note">Sign-in with Gmail, email or GitHub can be linked later. Guest progress stays in this browser.</p>
      </section>
    </div>
  )
}
