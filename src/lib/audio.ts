/**
 * Tiny Web Audio engine — no files, no dependencies.
 * Preferences live in the versioned store; this module only plays what is allowed.
 */

type AudioConstructor = new () => AudioContext

let context: AudioContext | null = null
let musicEnabled = false
let soundEffectsEnabled = true
let music: { oscillators: OscillatorNode[]; gain: GainNode } | null = null

function getContext(): AudioContext | null {
  if (typeof window === 'undefined') return null
  const browser = window as typeof window & { webkitAudioContext?: AudioConstructor }
  const Constructor = window.AudioContext ?? browser.webkitAudioContext
  if (!Constructor) return null
  if (!context) {
    try {
      context = new Constructor()
    } catch {
      return null
    }
  }
  if (context.state === 'suspended') void context.resume().catch(() => undefined)
  return context
}

export function setSoundEffectsEnabled(enabled: boolean): void {
  soundEffectsEnabled = enabled
}

export function playChime(
  kind: 'soft' | 'unlock' | 'complete' = 'soft',
): void {
  if (!soundEffectsEnabled) return
  const ctx = getContext()
  if (!ctx) return

  const notes =
    kind === 'complete'
      ? [523.25, 659.25, 783.99]
      : kind === 'unlock'
        ? [659.25, 880]
        : [783.99]

  const start = ctx.currentTime + 0.01
  notes.forEach((frequency, index) => {
    const oscillator = ctx.createOscillator()
    const gain = ctx.createGain()
    const at = start + index * 0.08
    oscillator.type = 'sine'
    oscillator.frequency.value = frequency
    gain.gain.setValueAtTime(0.0001, at)
    gain.gain.exponentialRampToValueAtTime(0.045, at + 0.02)
    gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.36)
    oscillator.connect(gain).connect(ctx.destination)
    oscillator.start(at)
    oscillator.stop(at + 0.4)
  })
}

function stopMusic(): void {
  if (!music) return
  music.oscillators.forEach((oscillator) => {
    try {
      oscillator.stop()
    } catch {
      // Already stopped.
    }
    oscillator.disconnect()
  })
  music.gain.disconnect()
  music = null
}

export function setMusicEnabled(enabled: boolean): void {
  if (musicEnabled === enabled) return
  musicEnabled = enabled

  if (!enabled) {
    stopMusic()
    return
  }

  const ctx = getContext()
  if (!ctx || music) return

  const gain = ctx.createGain()
  gain.gain.value = 0.012
  gain.connect(ctx.destination)

  const oscillators = [174.61, 220, 261.63].map((frequency) => {
    const oscillator = ctx.createOscillator()
    oscillator.type = 'sine'
    oscillator.frequency.value = frequency
    oscillator.connect(gain)
    oscillator.start()
    return oscillator
  })

  const pulse = ctx.createOscillator()
  const pulseDepth = ctx.createGain()
  pulse.frequency.value = 0.12
  pulseDepth.gain.value = 0.006
  pulse.connect(pulseDepth).connect(gain.gain)
  pulse.start()

  music = { oscillators: [...oscillators, pulse], gain }
}
