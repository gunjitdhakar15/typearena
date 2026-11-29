import type { TestResult } from '../lib/typing'

type Props = { results: TestResult[]; onClose: () => void }

export function History({ results, onClose }: Props) {
  const best = results.reduce<Record<string, number>>((acc, r) => {
    const key = `${r.mode}-${r.mode2}`
    acc[key] = Math.max(acc[key] ?? 0, r.wpm)
    return acc
  }, {})

  return (
    <div className="overlay" onClick={onClose}>
      <aside className="drawer history-drawer" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-head">
          <div>
            <span className="section-kicker">// YOUR RECORDS</span>
            <h2>History</h2>
          </div>
          <button className="icon-btn" onClick={onClose}>✕</button>
        </div>

        {results.length === 0 ? (
          <div className="history-empty">No tests yet. Your results will show up here.</div>
        ) : (
          <>
            <div className="history-summary">
              <div><strong>{results.length}</strong><span>tests</span></div>
              <div><strong>{Math.round(results.reduce((a, r) => a + r.wpm, 0) / results.length)}</strong><span>avg wpm</span></div>
              <div><strong>{Math.max(...results.map((r) => r.wpm))}</strong><span>best wpm</span></div>
            </div>
            <div className="history-list">
              {results.slice(0, 50).map((r) => {
                const isPb = r.wpm === best[`${r.mode}-${r.mode2}`]
                return (
                  <div key={r.id} className="history-row">
                    <span className="history-wpm">{r.wpm}</span>
                    <span className="history-mode">{r.mode} {r.mode2 !== 'custom' ? r.mode2 : ''}{isPb && <em>PB</em>}</span>
                    <span className="history-acc">{r.accuracy}%</span>
                    <span className="history-date">{new Date(r.timestamp).toLocaleDateString()}</span>
                  </div>
                )
              })}
            </div>
          </>
        )}
      </aside>
    </div>
  )
}
