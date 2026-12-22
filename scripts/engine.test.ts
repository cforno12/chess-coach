import { Chess } from 'chess.js'
import { createRequire } from 'node:module'
import { afterAll, describe, expect, it } from 'vitest'
import { defend } from '../src/content/defend'
import { ownLessons, poolCards } from '../src/content/index'
import { resolveStep } from '../src/content/position'
import { generators } from '../src/content/practice/generators'
import { seeded } from '../src/content/practice/random'
import type { StepDef } from '../src/content/types'

const require = createRequire(import.meta.url)

/** Minimal UCI driver for the Node build of Stockfish. */
class NodeEngine {
  private sf: { processCommand(cmd: string): void; terminate(): void }
  private waiter: ((lines: string[]) => void) | null = null
  private buf: string[] = []
  constructor() {
    this.sf = require('stockfish')('lite-single', (line: string) => {
      this.buf.push(line)
      if (line.startsWith('bestmove') && this.waiter) {
        const w = this.waiter
        this.waiter = null
        w(this.buf)
      }
    })
    this.sf.processCommand('uci')
  }
  /** Score in centipawns for the side to move, plus the best move. */
  async eval(fen: string, depth: number): Promise<{ cp: number; best: string }> {
    const c = new Chess(fen)
    if (c.isCheckmate()) return { cp: -100000, best: '' }
    if (c.isDraw() || c.isStalemate()) return { cp: 0, best: '' }
    this.buf = []
    const lines = await new Promise<string[]>((res) => {
      this.waiter = res
      this.sf.processCommand(`position fen ${fen}`)
      this.sf.processCommand(`go depth ${depth}`)
    })
    let cp = 0
    for (const l of lines) {
      const m = l.match(/score (cp|mate) (-?\d+)/)
      if (!m || l.includes('bound')) continue
      cp = m[1] === 'cp' ? Number(m[2]) : Math.sign(Number(m[2])) * (100000 - Math.abs(Number(m[2])) * 100)
    }
    return { cp, best: lines[lines.length - 1].split(' ')[1] }
  }
  /** Forgets everything searched so far. Without it, the hash left by hundreds of puzzle checks can steer later games. */
  reset() {
    this.sf.processCommand('ucinewgame')
  }
  stop() {
    this.sf.terminate()
  }
}

const engine = new NodeEngine()
afterAll(() => engine.stop())

const DEPTH = 14
/** A lesson move may be this much worse than the engine's top choice, in pawns. */
const TOLERANCE = 1.5
const WINNING = 400

/** Every exercise written for this app: lesson steps, hand-written practice, and a fixed sample of generated practice. */
const SAMPLES = 4
const generated: [string, StepDef][] = Object.entries(generators).flatMap(([id, gen]) => {
  const rng = seeded(id.length * 31 + 7)
  return Array.from({ length: SAMPLES * 6 }, (_, k) => [`${id}#g${k}`, gen(rng, k % 6)] as [string, StepDef])
})
const exercises: [string, StepDef][] = [
  ...ownLessons.flatMap((l) => l.steps.map((s) => [s.id, s] as [string, StepDef])),
  ...Object.values(poolCards).flatMap((cards) => cards.map((s) => [s.id, s] as [string, StepDef])),
  ...generated,
]

describe('puzzle solutions hold up against the engine', () => {
  for (const [id, s] of exercises) {
    // Opening moves are book choices, not puzzles; mates are checked exactly by the content test. The generated basics
    // drills teach the rules ("get out of check", "capture with the rook"), so any legal answer to them is right.
    if ((s.type !== 'move' && s.type !== 'sequence') || !s.fen || s.mate) continue
    if (/^basics-.*#g\d+$/.test(id)) continue
    it(id, async () => {
      const r = resolveStep(s)
      const best = await engine.eval(r.fen, DEPTH)
      const firsts = s.type === 'move' ? s.solution : [s.line[0]]
      for (const san of firsts) {
        const c = new Chess(r.fen)
        c.move(san)
        const after = -(await engine.eval(c.fen(), DEPTH)).cp
        const ok = after >= WINNING || best.cp - after <= TOLERANCE * 100
        expect(ok, `${san}: ${after}cp vs best ${best.best} ${best.cp}cp in ${r.fen}`).toBe(true)
      }
    })
  }
})

describe('pawn races are judged right', () => {
  for (const [id, s] of generated) {
    if (s.type !== 'choice' || !s.text.includes('Does the pawn promote')) continue
    it(id, async () => {
      const { cp } = await engine.eval(s.fen!, 22)
      const white = s.fen!.split(' ')[1] === 'w' ? cp : -cp
      if (s.answer === 0) expect(white, `${s.fen} should be won for White`).toBeGreaterThanOrEqual(WINNING)
      else expect(Math.abs(white), `${s.fen} should be a draw`).toBeLessThan(150)
    })
  }
})

describe('drills can be finished well inside their move limit', () => {
  for (const [id, s] of exercises) {
    if (s.type !== 'drill') continue
    {
      it(id, async () => {
        let worst = 0
        for (let run = 0; run < 3; run++) {
          // The defender breaks ties at random; seed it so a failure can be replayed.
          const dice = seeded(run + 1)
          engine.reset()
          const c = new Chess(resolveStep(s).fen)
          let used = 0
          while (!c.isGameOver() && used < 60) {
            const { best } = await engine.eval(c.fen(), 18)
            c.move({ from: best.slice(0, 2), to: best.slice(2, 4), promotion: best[4] })
            used++
            if (c.isGameOver()) break
            c.move(defend(c, dice))
          }
          expect(c.isCheckmate(), `${id} ended without mate`).toBe(true)
          worst = Math.max(worst, used)
        }
        // Leave a learner at least a third of the budget as slack.
        expect(worst, `${id} needs ${worst} of ${s.maxMoves} in ${s.fen}`).toBeLessThanOrEqual(Math.floor(s.maxMoves * 0.67))
      })
    }
  }
})
