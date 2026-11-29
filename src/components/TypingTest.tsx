import { useEffect, useRef, useState } from 'react'
import type { ChangeEvent } from 'react'
import type { TestConfig } from '../lib/generate'
import type { Settings } from '../lib/storage'
import type { ChartPoint, TestResult } from '../lib/typing'
import { calculateAccuracy, calculateConsistency, calculateWpm, computeCharStats } from '../lib/typing'
import { makeId } from '../lib/storage'
import { playKeySound, setSoundEnabled } from '../lib/sound'

type Progress = { wpm: number; rawWpm: number; accuracy: number; progress: number }

type Props = {
  text: string
  modeLabel: string
  config: TestConfig
  settings: Settings
  locked: boolean
  startAt?: number
  fixedDuration?: number
  restartKey: number
  onProgress?: (progress: Progress) => void
  onFinish: (result: TestResult) => void
  onMoreText?: () => void
}

export function TypingTest({
  text, modeLabel, config, settings, locked, startAt, fixedDuration, restartKey,
  onProgress, onFinish, onMoreText,
}: Props) {
  const [typed, setTyped] = useState('')
  const [elapsed, setElapsed] = useState(0)
  const [running, setRunning] = useState(false)
  const [finished, setFinished] = useState(false)
  const [frozenTime, setFrozenTime] = useState<number | null>(null)

  const inputRef = useRef<HTMLInputElement>(null)
  const wordsWrapRef = useRef<HTMLDivElement>(null)
  const typedRef = useRef('')
  const errorsRef = useRef(0)
  const startedAtRef = useRef<number | null>(null)
  const finishedRef = useRef(false)
  const chartRef = useRef<ChartPoint[]>([])
  const rawSamplesRef = useRef<number[]>([])
  const lastSecondRef = useRef(0)
  const lastCountRef = useRef(0)
  const onProgressRef = useRef(onProgress)
  const onFinishRef = useRef(onFinish)
  const onMoreRef = useRef(onMoreText)
  onProgressRef.current = onProgress
  onFinishRef.current = onFinish
  onMoreRef.current = onMoreText

  const reset = () => {
    typedRef.current = ''
    errorsRef.current = 0
    startedAtRef.current = startAt ? startAt : null
    finishedRef.current = false
    chartRef.current = []
    rawSamplesRef.current = []
    lastSecondRef.current = 0
    lastCountRef.current = 0
    setTyped('')
    setElapsed(0)
    setFrozenTime(null)
    setRunning(Boolean(startAt) && !locked)
    setFinished(false)
    window.setTimeout(() => inputRef.current?.focus(), 0)
  }

  useEffect(() => { reset() }, [restartKey])
  useEffect(() => {
    if (!locked && startAt && startedAtRef.current === null) {
      startedAtRef.current = startAt
      setRunning(true)
    }
  }, [locked, startAt])
  useEffect(() => {
    setSoundEnabled(settings.sound)
  }, [settings.sound])

  useEffect(() => {
    const wrap = wordsWrapRef.current
    const current = wrap?.querySelector('.ch.current') as HTMLElement | null
    if (!wrap || !current) return
    const top = current.offsetTop - wrap.offsetTop
    const lineHeight = Number.parseFloat(getComputedStyle(current).lineHeight) || 50
    wrap.scrollTop = Math.max(0, top - lineHeight * 1.1)
  }, [typed, text])

  const finish = (timeUp = false) => {
    if (finishedRef.current) return
    finishedRef.current = true
    setFinished(true)
    setRunning(false)
    const start = startedAtRef.current ?? Date.now()
    const seconds = Math.max(0.1, (Date.now() - start) / 1000)
    setFrozenTime(seconds)
    const value = typedRef.current
    const chars = computeCharStats(text, value)
    const wpm = calculateWpm(chars.correct, seconds)
    const rawWpm = calculateWpm(value.length, seconds)
    const accuracy = calculateAccuracy(chars.correct, value.length)
    const second = Math.floor(seconds)
    while (lastSecondRef.current < second) {
      lastSecondRef.current++
      const delta = value.length - lastCountRef.current
      lastCountRef.current = value.length
      const burst = delta * 12
      rawSamplesRef.current.push(burst)
      let runningCorrect = 0
      for (let i = 0; i < value.length; i++) if (value[i] === text[i]) runningCorrect++
      chartRef.current.push({
        t: lastSecondRef.current,
        wpm: calculateWpm(runningCorrect, seconds),
        raw: burst,
        errors: errorsRef.current,
      })
    }
    chartRef.current.push({ t: Number(seconds.toFixed(2)), wpm, raw: rawWpm, errors: errorsRef.current })

    const result: TestResult = {
      id: makeId(),
      wpm,
      rawWpm,
      accuracy,
      consistency: calculateConsistency(rawSamplesRef.current),
      seconds: Number(seconds.toFixed(2)),
      chars,
      chart: chartRef.current,
      mode: modeLabel,
      mode2: config.mode === 'custom' ? 'custom' : config.mode2,
      timestamp: Date.now(),
      ...(timeUp ? { timedOut: true } : {}),
    }
    onFinishRef.current(result)
  }

  useEffect(() => {
    if (!running || finished) return
    const id = window.setInterval(() => {
      if (finishedRef.current || startedAtRef.current === null) return
      const secs = (Date.now() - startedAtRef.current) / 1000
      setElapsed(secs)

      const second = Math.floor(secs)
      const value = typedRef.current
      while (lastSecondRef.current < second) {
        lastSecondRef.current++
        const delta = value.length - lastCountRef.current
        lastCountRef.current = value.length
        const burst = delta * 12
        rawSamplesRef.current.push(burst)
        let correct = 0
        for (let i = 0; i < value.length; i++) if (value[i] === text[i]) correct++
        chartRef.current.push({
          t: lastSecondRef.current,
          wpm: calculateWpm(correct, secs),
          raw: burst,
          errors: errorsRef.current,
        })
      }

      let correct = 0
      for (let i = 0; i < value.length; i++) if (value[i] === text[i]) correct++
      onProgressRef.current?.({
        wpm: calculateWpm(correct, secs),
        rawWpm: calculateWpm(value.length, secs),
        accuracy: calculateAccuracy(correct, value.length),
        progress: text.length ? value.length / text.length : 0,
      })

      if (fixedDuration && secs >= fixedDuration) finish(true)
    }, 100)
    return () => window.clearInterval(id)
  }, [running, finished, text, fixedDuration])

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (locked || finishedRef.current) return
    let value = e.target.value
    if (value.length > text.length) value = value.slice(0, text.length)
    const prev = typedRef.current
    if (value.length > prev.length) {
      const idx = value.length - 1
      if (value[idx] !== text[idx]) errorsRef.current += 1
      playKeySound(value[idx] === text[idx])
    }
    if (startedAtRef.current === null) {
      startedAtRef.current = Date.now()
      setRunning(true)
    }
    typedRef.current = value
    setTyped(value)

    let correct = 0
    for (let i = 0; i < value.length; i++) if (value[i] === text[i]) correct++
    onProgressRef.current?.({
      wpm: calculateWpm(correct, Math.max(0.1, (Date.now() - startedAtRef.current) / 1000)),
      rawWpm: calculateWpm(value.length, Math.max(0.1, (Date.now() - startedAtRef.current) / 1000)),
      accuracy: calculateAccuracy(correct, value.length),
      progress: text.length ? value.length / text.length : 0,
    })

    if (config.mode === 'zen' && value.length > text.length - 40) onMoreRef.current?.()
    if (value.length >= text.length) finish()
  }

  const correctSoFar = typed.split('').reduce((n, ch, i) => n + (ch === text[i] ? 1 : 0), 0)
  const liveWpm = elapsed > 0.4 ? calculateWpm(correctSoFar, elapsed) : 0
  const liveAcc = calculateAccuracy(correctSoFar, typed.length)
  const shownElapsed = frozenTime ?? elapsed
  const timeValue = fixedDuration ? Math.max(0, fixedDuration - shownElapsed) : shownElapsed
  const timeLabel = fixedDuration ? 'left' : 'time'
  const progress = text.length ? Math.min(100, (typed.length / text.length) * 100) : 0

  return (
    <section className={`test-screen ${locked ? 'is-locked' : ''}`}>
      <div className={`test-stage ${locked ? 'arena-stage' : ''}`}>
        <div className="stage-head">
          <span className="section-kicker">{locked ? '// ARENA RACE' : '// SOLO SPRINT'}</span>
          <span className="stage-mode">{modeLabel}</span>
        </div>

        <div className="live-row">
          <div className="live-item"><strong>{liveWpm}</strong><span>wpm</span></div>
          <div className="live-item"><strong>{liveAcc}%</strong><span>acc</span></div>
          <div className="live-item"><strong>{timeValue.toFixed(1)}</strong><span>{timeLabel}</span></div>
        </div>

        <div className="stage-progress"><i style={{ width: `${progress}%` }} /></div>

        {locked && <div className="locked-banner">● RACE STARTS SHORTLY — GET READY</div>}

        <div className="words-wrap" ref={wordsWrapRef} onClick={() => inputRef.current?.focus()}>
          <input
            ref={inputRef}
            className="capture-input"
            value={typed}
            onChange={handleChange}
            onPaste={(e) => e.preventDefault()}
            readOnly={locked}
            spellCheck={false}
            autoComplete="off"
            autoCapitalize="off"
            autoFocus
            aria-label="Type the text"
          />
          <div
            className={`words ${settings.blind ? 'blind' : ''} ${settings.smoothCaret ? 'smooth' : ''}`}
            data-caret={settings.caret}
          >
            {text.split('').map((ch, i) => {
              const state = i < typed.length
                ? (typed[i] === ch ? 'correct' : 'wrong')
                : i === typed.length && !finished ? 'current' : 'pending'
              return <span key={i} className={`ch ${state}`}>{ch}</span>
            })}
          </div>
        </div>

        <div className="test-hint">
          <span><kbd>tab</kbd> + <kbd>enter</kbd> restart</span>
          <span><kbd>esc</kbd> commands</span>
          <span className="hint-mode">{modeLabel}</span>
        </div>
      </div>
    </section>
  )
}
