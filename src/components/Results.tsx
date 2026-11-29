import { useState } from 'react'
import type { TestResult } from '../lib/typing'
import type { RoomState } from '../lib/multiplayer'
import { formatSeconds, getTier } from '../lib/typing'
import { Graph } from './Graph'

type SoloProps = {
  result: TestResult
  personalBest: boolean
  onRestart: () => void
  onHome: () => void
}

export function Results({ result, personalBest, onRestart, onHome }: SoloProps) {
  const [copied, setCopied] = useState(false)
  const tier = getTier(result.wpm)

  const share = async () => {
    const text = `TypeArena · ${result.mode} ${result.mode2}\n${result.wpm} WPM · ${result.accuracy}% acc · ${result.consistency}% consistency\n${tier.label} tier. Beat me.`
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch { /* clipboard optional */ }
  }

  return (
    <section className="results-screen game-card">
      <div className="results-head">
        <span className="section-kicker">// RESULT</span>
        {personalBest && <span className="pb-badge">PERSONAL BEST</span>}
      </div>

      <div className="result-hero">
        <div className="result-main">
          <strong style={{ color: tier.color }}>{result.wpm}</strong>
          <span>wpm</span>
        </div>
        <div className="result-side">
          <div><strong>{result.rawWpm}</strong><span>raw wpm</span></div>
          <div><strong>{result.accuracy}%</strong><span>accuracy</span></div>
          <div><strong>{result.consistency}%</strong><span>consistency</span></div>
          <div><strong>{formatSeconds(result.seconds)}</strong><span>time</span></div>
        </div>
      </div>

      <Graph chart={result.chart} color={tier.color} />

      <div className="char-stats">
        <span><i className="char-good" /> {result.chars.correct} correct</span>
        <span><i className="char-bad" /> {result.chars.incorrect} incorrect</span>
        <span><i className="char-extra" /> {result.chars.extra} extra</span>
        <span><i className="char-missed" /> {result.chars.missed} missed</span>
      </div>

      <div className="result-actions">
        <button className="btn btn-primary" onClick={onRestart}>↻ Again</button>
        <button className="btn btn-outline" onClick={share}>{copied ? '✓ Copied' : '⧉ Share'}</button>
        <button className="btn btn-quiet" onClick={onHome}>← Test</button>
      </div>
    </section>
  )
}

type RoomProps = {
  room: RoomState
  playerId: string
  onRematch: () => void
  onLeave: () => void
}

export function RoomResults({ room, playerId, onRematch, onLeave }: RoomProps) {
  const rank = room.results.find((r) => r.id === playerId)
  const winner = room.results[0]
  const reward = rank
  const delta = reward?.ratingDelta ?? 0

  return (
    <section className="room-results game-card">
      <div className="room-results-head">
        <span className="section-kicker">// RACE COMPLETE</span>
        <h1>{rank?.place === 1 ? 'YOU WON' : rank ? `YOU FINISHED #${rank.place}` : 'RACE OVER'}</h1>
        {winner && <p>{winner.name} topped the board at {winner.wpm} WPM.</p>}
      </div>

      {reward && (
        <div className="reward-strip">
          <div><span>KEYS</span><strong>+{reward.keys}</strong></div>
          <div>
            <span>RATING</span>
            <strong style={{ color: delta >= 0 ? 'var(--accent)' : 'var(--bad)' }}>
              {delta >= 0 ? `▲ +${delta}` : `▼ ${delta}`}
            </strong>
          </div>
          <div><span>RANK</span><strong>{reward.rank}</strong></div>
        </div>
      )}

      <div className="standings">
        <div className="standing-row standing-head">
          <span>#</span><span>RACER</span><span>WPM</span><span>RAW</span><span>ACC</span><span>CONS</span>
        </div>
        {room.results.map((r) => (
          <div key={r.id} className={`standing-row ${r.id === playerId ? 'standing-self' : ''}`}>
            <span className="standing-place">{r.place}</span>
            <span className="standing-name">{r.name}{r.id === playerId && <em>YOU</em>}</span>
            <span>{r.wpm}</span>
            <span>{r.rawWpm}</span>
            <span>{r.accuracy}%</span>
            <span>{r.consistency}%</span>
          </div>
        ))}
      </div>

      <div className="result-actions">
        <button className="btn btn-primary" onClick={onRematch}>↻ Rematch</button>
        <button className="btn btn-quiet" onClick={onLeave}>← Leave room</button>
      </div>
    </section>
  )
}
