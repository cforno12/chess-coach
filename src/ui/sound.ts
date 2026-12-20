import { getProgress } from '../store/progress'
import { haptics } from './haptics'

let ctx: AudioContext | null = null

function tone(freq: number, dur: number, type: OscillatorType = 'sine', gain = 0.08, delay = 0) {
  if (!getProgress().settings.sound) return
  try {
    ctx ??= new AudioContext()
    const t = ctx.currentTime + delay
    const osc = ctx.createOscillator()
    const g = ctx.createGain()
    osc.type = type
    osc.frequency.value = freq
    g.gain.setValueAtTime(gain, t)
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
    osc.connect(g).connect(ctx.destination)
    osc.start(t)
    osc.stop(t + dur)
  } catch {
    /* audio unavailable */
  }
}

export const sound = {
  move: () => {
    haptics.move()
    tone(220, 0.07, 'triangle', 0.12)
  },
  capture: () => {
    haptics.capture()
    tone(160, 0.09, 'square', 0.06)
    tone(110, 0.1, 'triangle', 0.1, 0.02)
  },
  right: () => {
    haptics.right()
    tone(660, 0.1)
    tone(880, 0.16, 'sine', 0.08, 0.09)
  },
  wrong: () => {
    haptics.wrong()
    tone(140, 0.22, 'sawtooth', 0.05)
  },
  done: () => {
    haptics.done()
    ;[523, 659, 784, 1047].forEach((f, i) => tone(f, 0.18, 'sine', 0.08, i * 0.09))
  },
}
