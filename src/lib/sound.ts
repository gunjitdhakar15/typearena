let ctx: AudioContext | null = null
let enabled = false

export function setSoundEnabled(value: boolean): void {
  enabled = value
}

export function playKeySound(correct: boolean): void {
  if (!enabled) return
  try {
    ctx ??= new AudioContext()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.value = correct ? 760 : 170
    gain.gain.setValueAtTime(0.025, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.05)
    osc.connect(gain).connect(ctx.destination)
    osc.start()
    osc.stop(ctx.currentTime + 0.06)
  } catch {
    /* audio is a nice-to-have */
  }
}
