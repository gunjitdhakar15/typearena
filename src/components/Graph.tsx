import type { ChartPoint } from '../lib/typing'

type Props = { chart: ChartPoint[]; color: string }

export function Graph({ chart, color }: Props) {
  const width = 620
  const height = 190
  const pad = { left: 34, right: 12, top: 14, bottom: 24 }
  const innerW = width - pad.left - pad.right
  const innerH = height - pad.top - pad.bottom

  if (chart.length < 2) {
    return <div className="graph-empty">Not enough data for a graph.</div>
  }

  const maxValue = Math.max(30, ...chart.map((p) => Math.max(p.wpm, p.raw)))
  const upper = Math.ceil(maxValue / 20) * 20
  const duration = Math.max(1, chart[chart.length - 1].t)

  const x = (t: number) => pad.left + (t / duration) * innerW
  const y = (v: number) => pad.top + innerH - (v / upper) * innerH
  const line = (key: 'wpm' | 'raw') => chart.map((p) => `${x(p.t).toFixed(1)},${y(p[key]).toFixed(1)}`).join(' ')

  const gridValues = [0, 0.25, 0.5, 0.75, 1]

  return (
    <div className="graph-wrap">
      <svg viewBox={`0 0 ${width} ${height}`} className="graph" role="img" aria-label="Speed over time graph">
        {gridValues.map((f) => {
          const gy = pad.top + innerH - f * innerH
          return (
            <g key={f}>
              <line x1={pad.left} y1={gy} x2={width - pad.right} y2={gy} className="graph-grid" />
              <text x={pad.left - 8} y={gy + 3} className="graph-label" textAnchor="end">{Math.round(f * upper)}</text>
            </g>
          )
        })}
        <polyline points={line('raw')} className="graph-raw" />
        <polyline points={line('wpm')} fill="none" stroke={color} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
        <text x={pad.left} y={height - 5} className="graph-label">0s</text>
        <text x={width - pad.right} y={height - 5} className="graph-label" textAnchor="end">{duration}s</text>
      </svg>
      <div className="graph-key">
        <span><i className="key-net" style={{ background: color }} /> net WPM</span>
        <span><i className="key-raw" /> raw WPM</span>
      </div>
    </div>
  )
}
