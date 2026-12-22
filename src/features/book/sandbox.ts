import { Chess, type Move } from 'chess.js'
import type { BookArrow } from '../../content/book/types'
import { lineHtml } from '../../content/book/movetext'
import { lessonEngine, type Analysis } from '../../engine/stockfish'
import { commentOn, gradeMove, playUci, ROUGH, score } from '../../engine/verdict'
import { sound } from '../../ui/sound'

/** What stands on the board. */
export interface Position {
  fen: string
  last?: [from: string, to: string]
}

export const after = (mv: Move): Position => ({ fen: mv.after, last: [mv.from, mv.to] })

export function playSound(mv: Move) {
  if (mv.captured) sound.capture()
  else sound.move()
}

/** The move, or null when it isn't legal in the position. */
export function tryMove(fen: string, from: string, to: string, promotion?: string): Move | null {
  try {
    return new Chess(fen).move({ from, to, promotion })
  } catch {
    return null
  }
}

export interface SandboxState {
  board: Position
  moves: Move[]
  /** Stockfish's best move: red when it punishes the move just played. */
  arrows: BookArrow[]
  /** The evaluation bar: White's winning chances in percent, and the score. */
  bar: { white: number; label: string } | null
  /** What Stockfish says, as HTML. Null without the engine. */
  comment: string | null
}

/** An analysis this deep isn't repeated. */
const DEEP = 16

/**
 * "Try moves": the learner plays for both sides from the position on the board, and Stockfish says what it thinks.
 * Nothing in here counts. With `secret` set, the best move in the starting position is kept hidden, so that the
 * sandbox can't answer the exercise.
 */
export class Sandbox {
  private state: SandboxState
  private start: Position
  private secret: boolean
  private onChange: (state: SandboxState) => void
  private open = true
  /** FEN -> the deepest analysis so far. */
  private known = new Map<string, Analysis>()

  constructor(start: Position, secret: boolean, onChange: (state: SandboxState) => void) {
    this.start = start
    this.secret = secret
    this.onChange = onChange
    this.state = { board: start, moves: [], arrows: [], bar: lessonEngine() && { white: 50, label: '' }, comment: null }
    this.look()
  }

  close() {
    this.open = false
    lessonEngine()?.stop()
  }

  move(from: string, to: string, promotion?: string) {
    const mv = tryMove(this.state.board.fen, from, to, promotion)
    if (!mv) return
    playSound(mv)
    this.goTo([...this.state.moves, mv])
  }

  undo() {
    this.goTo(this.state.moves.slice(0, -1))
  }

  private goTo(moves: Move[]) {
    const last = moves.at(-1)
    this.state = { ...this.state, moves, board: last ? after(last) : this.start }
    this.look()
  }

  private set(patch: Partial<SandboxState>) {
    this.state = { ...this.state, ...patch }
    this.onChange(this.state)
  }

  /** Shows what Stockfish thinks of the position on the board, as soon as it knows. */
  private async look() {
    const { fen } = this.state.board
    const g = new Chess(fen)
    if (g.isGameOver()) {
      const label = g.isCheckmate() ? 'Checkmate' : 'Draw'
      const white = !g.isCheckmate() ? 50 : g.turn() === 'w' ? 0 : 100
      return this.set({ arrows: [], bar: this.state.bar && { white, label }, comment: `<b>${label}.</b>` })
    }
    const known = this.known.get(fen)
    if (known && known.depth >= DEEP) return this.show(known)
    this.set({ arrows: [], comment: lessonEngine() && '<b>Stockfish</b> is thinking…' })
    const now = await this.analyse(fen, 18, 1500)
    const here = () => this.open && this.state.board.fen === fen
    if (!here()) return
    if (now) this.show(now)
    else if (!lessonEngine()) return this.set({ bar: null, comment: null })
    // A move played before Stockfish had a good look at the position before it: catch up, so that the move can be judged.
    const before = this.state.moves.at(-1)?.before
    if (!now || !before || (this.known.get(before)?.depth ?? 0) >= 12) return
    await this.analyse(before, DEEP, 800)
    if (here()) this.show(now)
  }

  private async analyse(fen: string, depth: number, ms: number): Promise<Analysis | undefined> {
    const found = await lessonEngine()?.analyse(fen, { depth, ms })
    if (found && found.depth >= (this.known.get(fen)?.depth ?? 0)) this.known.set(fen, found)
    return this.known.get(fen)
  }

  private show(now: Analysis) {
    const { moves, board } = this.state
    const turn = new Chess(board.fen).turn()
    const [best] = playUci(board.fen, now.lines[0].pv, 1)
    const last = moves.at(-1)
    const known = last && this.known.get(last.before)
    const earlier = known && known.depth >= ROUGH ? known : null
    const hidden = this.secret && !last
    const bar = score(now.lines[0], turn)
    const advice = hidden ? 'Best move hidden until you solve this step.' : `Best for ${turn === 'w' ? 'White' : 'Black'}: ${lineHtml([best])}`
    this.set({
      bar,
      arrows: hidden ? [] : [[best.from, best.to, earlier && gradeMove(earlier, now) ? 'r' : 'b']],
      comment:
        (last && earlier ? `<p>${commentOn(last, earlier, now, !this.secret || moves.length > 1)}</p>` : '') +
        `<b>Stockfish</b> <span class="score">${bar.label}</span> ${advice} <span class="muted">(depth ${now.depth})</span>`,
    })
  }
}
