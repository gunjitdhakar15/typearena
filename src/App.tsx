import { useCallback, useEffect, useRef, useState } from 'react'
import type { TestConfig } from './lib/generate'
import { generateText, modeLabel } from './lib/generate'
import type { TestResult } from './lib/typing'
import { getName, getSettings, getTheme, loadResults, saveResult, setSettings, setName, setTheme } from './lib/storage'
import type { Settings } from './lib/storage'
import { applyTheme } from './lib/themes'
import { connect, send } from './lib/multiplayer'
import type { LeaderboardEntry, OpenMatch, Profile, RoomState } from './lib/multiplayer'
import { getAccountId } from './lib/profile'
import { getRank } from './lib/ranks'
import { START_RATING } from './lib/rating'
import { ConfigBar } from './components/ConfigBar'
import { TypingTest } from './components/TypingTest'
import { Results, RoomResults } from './components/Results'
import { ArenaMenu, RoomLobby, Searching } from './components/Lobby'
import { CombatRace } from './components/CombatRace'
import { SettingsDrawer } from './components/SettingsDrawer'
import { CommandPalette } from './components/CommandPalette'
import { History } from './components/History'
import { ProfilePanel } from './components/Profile'
import { Home } from './components/Home'
import { BrandMark } from './components/Brand'

type Screen = 'home' | 'test' | 'results' | 'arena' | 'searching' | 'room' | 'roomResults'

const DEFAULT_CONFIG: TestConfig = {
  mode: 'time',
  mode2: 30,
  punctuation: false,
  numbers: false,
  customText: '',
}

export default function App() {
  const [screen, setScreen] = useState<Screen>('home')
  const [config, setConfig] = useState<TestConfig>(DEFAULT_CONFIG)
  const [text, setText] = useState(() => generateText(DEFAULT_CONFIG))
  const [restartKey, setRestartKey] = useState(0)
  const [result, setResult] = useState<TestResult | null>(null)
  const [results, setResults] = useState<TestResult[]>(() => loadResults())
  const [name, setNameState] = useState(getName)
  const [theme, setThemeState] = useState(getTheme)
  const [settings, setSettingsState] = useState<Settings>(getSettings)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [historyOpen, setHistoryOpen] = useState(false)
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [ws, setWs] = useState<WebSocket | null>(null)
  const [room, setRoom] = useState<RoomState | null>(null)
  const [playerId, setPlayerId] = useState<string | null>(null)
  const [codeInput, setCodeInput] = useState('')
  const [arenaError, setArenaError] = useState('')
  const [profile, setProfile] = useState<Profile | null>(null)
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([])
  const [openMatches, setOpenMatches] = useState<OpenMatch[]>([])
  const [profileOpen, setProfileOpen] = useState(false)
  const tabRef = useRef(false)
  const socketRef = useRef<WebSocket | null>(null)

  useEffect(() => { applyTheme(theme) }, [theme])

  useEffect(() => {
    const socket = connect((msg) => {
      if (msg.type === 'room') {
        setRoom(msg.room)
        setScreen(msg.room.state === 'results' ? 'roomResults' : 'room')
      }
      if (msg.type === 'joined') {
        setRoom(msg.room)
        setPlayerId(msg.playerId)
        setArenaError('')
        setScreen('room')
      }
      if (msg.type === 'searching') { setArenaError(''); setScreen('searching') }
      if (msg.type === 'cancelled') setScreen('arena')
      if (msg.type === 'profile') setProfile(msg.profile)
      if (msg.type === 'leaderboard') setLeaderboard(msg.entries)
      if (msg.type === 'open-matches') setOpenMatches(msg.matches)
      if (msg.type === 'error') {
        setArenaError(msg.message)
        setScreen((s) => (s === 'arena' || s === 'searching' || s === 'room' || s === 'roomResults') ? 'arena' : s)
      }
    }, () => {
      send(socketRef.current, { type: 'hello', accountId: getAccountId(), name: getName() })
    })
    socketRef.current = socket
    setWs(socket)
    return () => { socketRef.current = null; socket.close() }
  }, [])

  const restart = useCallback(() => {
    setRestartKey((k) => k + 1)
    setScreen('test')
  }, [])

  const changeConfig = (next: TestConfig) => {
    setConfig(next)
    setText(generateText(next))
    setRestartKey((k) => k + 1)
    setScreen('test')
  }

  const handleSoloFinish = (r: TestResult) => {
    const isPb = !results.some((x) => x.mode === r.mode && String(x.mode2) === String(r.mode2) && x.wpm >= r.wpm)
    const saved = { ...r, isPb }
    setResults(saveResult(saved))
    setResult(saved)
    setScreen('results')
  }

  const handleArenaProgress = (p: { wpm: number; rawWpm: number; accuracy: number; progress: number }) => {
    send(ws, { type: 'progress', ...p })
  }

  const handleArenaFinish = (r: TestResult) => {
    send(ws, {
      type: 'finish',
      result: { wpm: r.wpm, rawWpm: r.rawWpm, accuracy: r.accuracy, consistency: r.consistency },
    })
    setResults(saveResult({ ...r, mode: 'arena', mode2: room?.code ?? 'race' }))
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Tab' && (screen === 'test' || screen === 'room')) {
        e.preventDefault()
        tabRef.current = true
        return
      }
      if (e.key === 'Enter' && tabRef.current) {
        e.preventDefault()
        tabRef.current = false
        if (screen === 'test' || screen === 'results') restart()
        return
      }
      if (e.key === 'Escape') {
        e.preventDefault()
        if (profileOpen) setProfileOpen(false)
        else if (settingsOpen) setSettingsOpen(false)
        else if (historyOpen) setHistoryOpen(false)
        else if (paletteOpen) setPaletteOpen(false)
        else if (screen === 'arena' || screen === 'searching') restart()
        else setPaletteOpen(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [screen, profileOpen, settingsOpen, historyOpen, paletteOpen, restart])

  const updateSettings = (next: Settings) => {
    setSettingsState(next)
    setSettings(next)
  }

  const updateTheme = (id: string) => {
    setThemeState(id)
    setTheme(id)
  }

  const commitName = () => {
    setName(name)
    setNameState(getName())
  }

  const leaveRoom = () => {
    send(ws, { type: 'leave' })
    setRoom(null)
    setPlayerId(null)
    restart()
  }

  const openLeaderboard = () => {
    setProfileOpen(true)
    send(ws, { type: 'leaderboard' })
  }

  const goNav = (next: Screen) => {
    if (room && (screen === 'room' || screen === 'roomResults' || screen === 'searching')) {
      send(ws, { type: 'leave' })
      setRoom(null)
      setPlayerId(null)
    }
    setScreen(next)
  }

  const paletteActions = [
    { label: 'Restart test', hint: 'tab enter', run: restart },
    { label: 'Open settings', hint: 'settings', run: () => setSettingsOpen(true) },
    { label: 'View history', hint: 'history', run: () => setHistoryOpen(true) },
    { label: 'Enter arena', hint: 'multiplayer', run: () => setScreen('arena') },
    { label: 'Back to test', hint: 'home', run: restart },
  ]

  const racing = room?.state === 'racing' || room?.state === 'countdown'
  const rank = getRank(profile?.rating ?? START_RATING)
  const customEditor = (
    <label className="custom-editor">
      <span>YOUR TEXT</span>
      <textarea
        value={config.customText}
        placeholder="Paste or write the text you want to practice…"
        onChange={(e) => setConfig({ ...config, customText: e.target.value })}
        onBlur={() => { setText(generateText(config)); setRestartKey((k) => k + 1) }}
      />
    </label>
  )

  return (
    <div className="app-shell">
      <header className="topbar">
        <button className="brand" onClick={() => setScreen('home')} aria-label="TypeArena home">
          <BrandMark />
          <span className="brand-word">TYPE<span>ARENA</span></span>
        </button>
        <div className="topbar-right">
          <nav className="topnav" aria-label="Main navigation">
            <button className={screen === 'test' ? 'active' : ''} onClick={() => goNav('test')}>TEST</button>
            <button className={!profileOpen && ['arena', 'searching', 'room', 'roomResults'].includes(screen) ? 'active' : ''} onClick={() => goNav('arena')}>ARENA</button>
            <button className={profileOpen ? 'active' : ''} onClick={openLeaderboard}>RANKS</button>
          </nav>
          <span className="topbar-mode">{modeLabel(config)}</span>
          <button className="profile-chip" onClick={openLeaderboard} title="Profile and leaderboard">
            <span style={{ color: rank.color }}>{rank.icon}</span>
            <strong>{profile?.rating ?? START_RATING}</strong>
            <span style={{ color: rank.color }}>{rank.label}</span>
          </button>
          <button className="keys-chip" onClick={openLeaderboard} title="Your keys">🔑 {profile?.keys ?? 0}</button>
          <button className="name-chip" onClick={commitName} title="Click to save name">
            <span className="avatar">{name.charAt(0).toUpperCase()}</span>
            <input value={name} maxLength={16} onChange={(e) => setNameState(e.target.value)} aria-label="Display name" />
          </button>
        </div>
      </header>

      {screen !== 'home' && screen !== 'arena' && screen !== 'searching' && screen !== 'room' && screen !== 'roomResults' && (
        <ConfigBar
          config={config}
          onChange={changeConfig}
          onMultiplayer={() => setScreen('arena')}
          onHistory={() => setHistoryOpen(true)}
          onSettings={() => setSettingsOpen(true)}
        />
      )}

      <main className="main">
        {screen === 'home' && (
          <Home
            profile={profile}
            leaderboard={leaderboard}
            onSolo={() => setScreen('test')}
            onArena={() => setScreen('arena')}
            onLeaderboard={openLeaderboard}
          />
        )}

        {screen === 'test' && (
          <>
            {config.mode === 'custom' && customEditor}
            <TypingTest
              text={text}
              modeLabel={modeLabel(config)}
              config={config}
              settings={settings}
              locked={false}
              restartKey={restartKey}
              fixedDuration={config.mode === 'time' ? config.mode2 : undefined}
              onFinish={handleSoloFinish}
              onMoreText={config.mode === 'zen' ? () => setText((t) => `${t} ${generateText({ ...config, mode: 'words', mode2: 40 })}`) : undefined}
            />
          </>
        )}

        {screen === 'results' && result && (
          <Results
            result={result}
            personalBest={Boolean(result.isPb)}
            onRestart={restart}
            onHome={restart}
          />
        )}

        {screen === 'arena' && (
          <ArenaMenu
            name={name}
            setName={setNameState}
            code={codeInput}
            setCode={setCodeInput}
            error={arenaError}
            profile={profile}
            openMatches={openMatches}
            onQuick={() => send(ws, { type: 'quick', name })}
            onChallenge={() => send(ws, { type: 'challenge', name })}
            onCreate={() => send(ws, { type: 'create', name })}
            onJoin={() => send(ws, { type: 'join', code: codeInput, name })}
            onJoinCode={(matchCode) => send(ws, { type: 'join', code: matchCode, name })}
            onLeaderboard={openLeaderboard}
            onBack={restart}
          />
        )}

        {screen === 'searching' && (
          <Searching
            rating={profile?.rating ?? START_RATING}
            onCancel={() => send(ws, { type: 'cancel' })}
          />
        )}

        {screen === 'room' && room && playerId && (
          racing ? (
            <div className="race-layout">
              <CombatRace room={room} playerId={playerId} />
              <TypingTest
                key={room.startAt}
                text={room.passage ?? ''}
                modeLabel="arena"
                config={config}
                settings={settings}
                locked={room.state !== 'racing'}
                startAt={room.startAt || undefined}
                restartKey={0}
                onProgress={handleArenaProgress}
                onFinish={handleArenaFinish}
              />
            </div>
          ) : (
            <RoomLobby
              room={room}
              playerId={playerId}
              onReady={(ready) => send(ws, { type: 'ready', ready })}
              onLeave={leaveRoom}
            />
          )
        )}

        {screen === 'roomResults' && room && playerId && (
          <RoomResults
            room={room}
            playerId={playerId}
            onRematch={() => send(ws, { type: 'rematch' })}
            onLeave={leaveRoom}
          />
        )}
      </main>

      {settingsOpen && (
        <SettingsDrawer
          settings={settings}
          onChange={updateSettings}
          theme={theme}
          onTheme={updateTheme}
          onClose={() => setSettingsOpen(false)}
        />
      )}
      {historyOpen && <History results={results} onClose={() => setHistoryOpen(false)} />}
      {paletteOpen && <CommandPalette actions={paletteActions} onClose={() => setPaletteOpen(false)} />}
      {profileOpen && (
        <ProfilePanel
          profile={profile}
          leaderboard={leaderboard}
          onClose={() => setProfileOpen(false)}
        />
      )}
    </div>
  )
}
