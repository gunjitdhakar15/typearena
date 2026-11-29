import type { CSSProperties } from 'react'
import type { LeaderboardEntry, Profile } from '../lib/multiplayer'
import { getRank, nextRank, rankProgress, RANKS } from '../lib/ranks'
import { START_RATING } from '../lib/rating'
import { LeagueBadge } from './LeagueBadge'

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
          <span className="section-kicker">// LEAGUES</span>
          <button onClick={onClose} aria-label="Close">✕</button>
        </div>

        <div className="visual-hero" style={{ '--league': rank.color } as CSSProperties}>
          <LeagueBadge league={rank.key} color={rank.color} size={96} />
          <div className="visual-hero-main">
            <strong>{rank.label}</strong>
            <span>{rating}</span>
          </div>
          {next && (
            <div className="visual-next">
              <LeagueBadge league={next.key} color={next.color} size={38} />
              <span>{next.min}</span>
            </div>
          )}
        </div>

        <div className="league-progress">
          <div className="profile-bar"><i style={{ width: `${progress}%`, background: rank.color }} /></div>
        </div>

        <div className="league-ladder visual-ladder">
          {RANKS.map((league) => {
            const reached = rating >= league.min
            const current = league.key === rank.key
            return (
              <div
                key={league.key}
                className={`ladder-step ${reached ? 'reached' : ''} ${current ? 'current' : ''}`}
                style={{ '--league': league.color } as CSSProperties}
              >
                <LeagueBadge league={league.key} color={league.color} size={34} />
                <span>{league.label}</span>
              </div>
            )
          })}
        </div>

        <div className="visual-stats">
          <div><span>◆</span><strong>{profile?.keys ?? 0}</strong></div>
          <div><span>✓</span><strong>{wins}</strong></div>
          <div><span>✕</span><strong>{losses}</strong></div>
          <div><span>%</span><strong>{winRate}</strong></div>
        </div>

        <div className="profile-head leaderboard-head"><span className="section-kicker">// TOP 10</span></div>
        <div className="visual-board">
          {leaderboard.length === 0 && <div className="leaderboard-empty">No rated races yet.</div>}
          {leaderboard.map((entry, i) => {
            const entryRank = getRank(entry.rating)
            return (
              <div
                key={entry.accountId}
                className={`board-row ${entry.accountId === profile?.accountId ? 'leaderboard-self' : ''}`}
              >
                <span className="board-place">{i + 1}</span>
                <LeagueBadge league={entryRank.key} color={entryRank.color} size={28} />
                <strong>{entry.name}</strong>
                <span className="board-rating">{entry.rating}</span>
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}
