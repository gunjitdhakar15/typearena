import type { Settings } from '../lib/storage'
import { THEMES } from '../lib/themes'

type Props = {
  settings: Settings
  onChange: (settings: Settings) => void
  theme: string
  onTheme: (theme: string) => void
  onClose: () => void
}

export function SettingsDrawer({ settings, onChange, theme, onTheme, onClose }: Props) {
  const set = (patch: Partial<Settings>) => onChange({ ...settings, ...patch })

  return (
    <div className="overlay" onClick={onClose}>
      <aside className="drawer" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-head">
          <div>
            <span className="section-kicker">// PREFERENCES</span>
            <h2>Settings</h2>
          </div>
          <button className="icon-btn" onClick={onClose}>✕</button>
        </div>

        <div className="drawer-section">
          <span className="drawer-label">THEME</span>
          <div className="theme-grid">
            {THEMES.map((t) => (
              <button
                key={t.id}
                className={`theme-swatch ${theme === t.id ? 'active' : ''}`}
                onClick={() => onTheme(t.id)}
                title={t.label}
              >
                <span className="swatch-colors">
                  <i style={{ background: t.bg }} />
                  <i style={{ background: t.text }} />
                  <i style={{ background: t.accent }} />
                </span>
                <span>{t.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="drawer-section">
          <span className="drawer-label">BEHAVIOR</span>
          <Toggle label="Key sounds" value={settings.sound} onChange={(v) => set({ sound: v })} />
          <Toggle label="Blind mode (hide errors)" value={settings.blind} onChange={(v) => set({ blind: v })} />
          <Toggle label="Smooth caret" value={settings.smoothCaret} onChange={(v) => set({ smoothCaret: v })} />
        </div>

        <div className="drawer-section">
          <span className="drawer-label">CARET STYLE</span>
          <div className="segmented">
            {(['line', 'block', 'underline'] as const).map((c) => (
              <button key={c} className={settings.caret === c ? 'active' : ''} onClick={() => set({ caret: c })}>{c}</button>
            ))}
          </div>
        </div>

        <p className="drawer-foot">Settings save to this browser automatically.</p>
      </aside>
    </div>
  )
}

function Toggle({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <button className="toggle-row" onClick={() => onChange(!value)}>
      <span>{label}</span>
      <span className={`switch ${value ? 'on' : ''}`}><i /></span>
    </button>
  )
}
