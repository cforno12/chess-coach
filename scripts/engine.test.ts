import { Chess } from 'chess.js'
import { createRequire } from 'node:module'
import { afterAll, describe, expect, it } from 'vitest'
import { defend } from '../src/content/defend'
import { lessons } from '../src/content/index'
import { resolveStep } from '../src/content/position'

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

describe('puzzle solutions hold up against the engine', () => {
  for (const l of lessons) {
    l.steps.forEach((s, i) => {
      // Opening moves are book choices, not puzzles; mates are checked exactly by the content test.
      if ((s.type !== 'move' && s.type !== 'sequence') || !s.fen || s.mate) return
      it(`${l.id}#${i}`, async () => {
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
    })
  }
})

describe('drills can be finished well inside their move limit', () => {
  for (const l of lessons) {
    l.steps.forEach((s, i) => {
      if (s.type !== 'drill') return
      it(`${l.id}#${i}`, async () => {
        let worst = 0
        for (let run = 0; run < 3; run++) {
          const c = new Chess(resolveStep(s).fen)
          let used = 0
          while (!c.isGameOver() && used < 60) {
            const { best } = await engine.eval(c.fen(), 18)
            c.move({ from: best.slice(0, 2), to: best.slice(2, 4), promotion: best[4] })
            used++
            if (c.isGameOver()) break
            c.move(defend(c))
          }
          expect(c.isCheckmate(), `${l.id}#${i} ended without mate`).toBe(true)
          worst = Math.max(worst, used)
        }
        // Leave a learner at least a third of the budget as slack.
        expect(worst, `${l.id}#${i} needs ${worst} of ${s.maxMoves}`).toBeLessThanOrEqual(Math.floor(s.maxMoves * 0.67))
      })
    })
  }
})
