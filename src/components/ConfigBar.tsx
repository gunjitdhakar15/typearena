import type { TestConfig, TestMode } from '../lib/generate'

type Props = {
  config: TestConfig
  onChange: (config: TestConfig) => void
  onMultiplayer: () => void
  onHistory: () => void
  onSettings: () => void
}

const MODES: TestMode[] = ['time', 'words', 'quote', 'custom', 'zen']
const TIME_OPTIONS = [15, 30, 60, 120]
const WORD_OPTIONS = [10, 25, 50, 100]

export function ConfigBar({ config, onChange, onMultiplayer, onHistory, onSettings }: Props) {
  const set = (patch: Partial<TestConfig>) => onChange({ ...config, ...patch })

  return (
    <div className="config-bar">
      <div className="config-group">
        <span className="config-label">mode</span>
        {MODES.map((m) => (
          <button key={m} className={`config-pill ${config.mode === m ? 'active' : ''}`} onClick={() => set({ mode: m })}>
            {m}
          </button>
        ))}
      </div>

      {(config.mode === 'time' || config.mode === 'words') && (
        <div className="config-group config-values">
          <span className="config-label">value</span>
          {(config.mode === 'time' ? TIME_OPTIONS : WORD_OPTIONS).map((n) => (
            <button
              key={n}
              className={`config-pill ${config.mode2 === n ? 'active' : ''}`}
              onClick={() => set({ mode2: n })}
            >
              {n}
            </button>
          ))}
        </div>
      )}

      <div className="config-group config-toggles">
        <span className="config-label">rules</span>
        <button className={`config-toggle ${config.punctuation ? 'on' : ''}`} onClick={() => set({ punctuation: !config.punctuation })}>
          punctuation
        </button>
        <button className={`config-toggle ${config.numbers ? 'on' : ''}`} onClick={() => set({ numbers: !config.numbers })}>
          numbers
        </button>
      </div>

      <div className="config-spacer" />

      <div className="config-group config-actions">
        <button className="config-action arena-action" onClick={onMultiplayer}>⚔ Arena</button>
        <button className="config-action" onClick={onHistory}>History</button>
        <button className="config-action" onClick={onSettings}>Settings</button>
      </div>
    </div>
  )
}
