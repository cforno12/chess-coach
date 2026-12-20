import { Chess, type Move } from 'chess.js'
import { START_FEN } from '../content/position'

/** Strips check, mate and annotation marks so SAN strings compare equal. */
export const norm = (san: string) => san.replace(/[+#?!]/g, '')

export type Color = 'w' | 'b'

/** A coordinate or move found in coach text. */
export interface Token {
  /** The text exactly as written, e.g. "Qxf7#". */
  text: string
  kind: 'square' | 'move'
  /** For a move: the SAN without check or annotation marks. For a square: the square. */
  san: string
  /** Known from a move number ("2. Nf3" is White, "1...e5" and the reply in "1. e4 e5" are Black). */
  color?: Color
  /** For a move in a numbered line that starts at "1.": every move of the line up to and including this one. */
  line?: string[]
}

export interface Highlight {
  arrow?: [string, string]
  squares: string[]
}

const SAN = String.raw`O-O-O|O-O|0-0-0|0-0|[KQRBN][a-h]?[1-8]?x?[a-h][1-8](?:=?[QRBN])?|[a-h]x[a-h][1-8](?:=?[QRBN])?|[a-h][1-8](?:=[QRBN])?`
// Optional move number ("1. ", "1.", "1...", "1... "), then the move with any check and annotation marks.
const TOKEN = new RegExp(String.raw`(?<![\w.-])(?:(\d+)(\.\.\.|\.)\s?)?(?<![\w-])(${SAN})([+#]?[!?]{0,2})(?![\w=-])`, 'g')
const BARE_SQUARE = /^[a-h][1-8]$/

/**
 * Splits text into plain strings and notation tokens. A move number starts a line of moves, and the moves that
 * follow it, separated only by spaces, belong to the same line: colours alternate, and a bare coordinate there
 * is a pawn move. Anywhere else a bare coordinate is a square.
 */
export function tokenize(text: string): (string | Token)[] {
  const out: (string | Token)[] = []
  let last = 0
  // the line of moves in progress
  let run: { next: Color; line: string[] | null } | null = null
  for (const m of text.matchAll(TOKEN)) {
    const [whole, num, dots, core, marks] = m
    const start = m.index
    const continues = run !== null && /^\s+$/.test(text.slice(last, start))
    let color: Color | undefined
    if (num) {
      color = dots === '...' ? 'b' : 'w'
      if (!continues || run!.next !== color) run = { next: color, line: Number(num) === 1 && color === 'w' ? [] : null }
    } else if (continues) {
      color = run!.next
    } else run = null

    const san = norm(core.replace(/0/g, 'O'))
    const kind: Token['kind'] = run === null && BARE_SQUARE.test(san) ? 'square' : 'move'
    let line: string[] | undefined
    if (run) {
      if (run.line) {
        run.line = [...run.line, san]
        line = run.line
      }
      run.next = color === 'w' ? 'b' : 'w'
    }

    // keep the move number as plain text so only the move itself is hoverable
    const moveStart = start + whole.length - core.length - marks.length
    out.push(text.slice(last, moveStart))
    out.push({ text: core + marks, kind, san, ...(color ? { color } : {}), ...(line ? { line } : {}) })
    last = start + whole.length
  }
  out.push(text.slice(last))
  return out.filter((p) => p !== '')
}

interface Parsed {
  castle?: 'k' | 'q'
  piece: string
  fromFile?: string
  fromRank?: string
  to?: string
  promotion?: string
}

function parse(san: string): Parsed | null {
  if (san === 'O-O') return { castle: 'k', piece: 'k' }
  if (san === 'O-O-O') return { castle: 'q', piece: 'k' }
  const m = /^([KQRBN])?([a-h])?([1-8])?x?([a-h][1-8])(?:=?([QRBN]))?$/.exec(san)
  if (!m) return null
  return { piece: (m[1] ?? 'p').toLowerCase(), fromFile: m[2], fromRank: m[3], to: m[4], promotion: m[5]?.toLowerCase() }
}

function matches(p: Parsed, mv: Move): boolean {
  if (p.castle) return mv.flags.includes(p.castle) && mv.piece === 'k'
  if (mv.piece !== p.piece || mv.to !== p.to) return false
  if (p.fromFile && mv.from[0] !== p.fromFile) return false
  if (p.fromRank && mv.from[1] !== p.fromRank) return false
  if (p.promotion && mv.promotion !== p.promotion) return false
  return true
}

function legal(chess: Chess, p: Parsed): Move | undefined {
  return chess.moves({ verbose: true }).find((mv) => matches(p, mv))
}

/** The same position with the other side to move, or null if that is not a legal position. */
function flipped(chess: Chess): Chess | null {
  const f = chess.fen().split(' ')
  f[1] = f[1] === 'w' ? 'b' : 'w'
  f[3] = '-'
  try {
    return new Chess(f.join(' '))
  } catch {
    return null
  }
}

function replay(line: string[]): Move | undefined {
  try {
    const c = new Chess(START_FEN)
    let mv: Move | undefined
    for (const san of line) mv = c.move(san)
    return mv
  } catch {
    return undefined
  }
}

const arrow = (mv: Move): Highlight => ({ arrow: [mv.from, mv.to], squares: [] })

export interface Context {
  /** The position on the board. null for illustrative positions that chess.js cannot load. */
  chess: Chess | null
  /** Moves already played to reach the position, oldest first. */
  history: Move[]
}

/** Works out what a token points at on the board: a square, or the move as an arrow. */
export function resolve(tok: Token, { chess, history }: Context): Highlight {
  if (tok.kind === 'square') return { squares: [tok.san] }
  const p = parse(tok.san)
  if (!p) return { squares: [] }

  if (tok.line) {
    const mv = replay(tok.line)
    if (mv) return arrow(mv)
  }
  for (let i = history.length - 1; i >= 0; i--) {
    const mv = history[i]
    if ((!tok.color || mv.color === tok.color) && matches(p, mv)) return arrow(mv)
  }
  if (chess) {
    if (!tok.color || tok.color === chess.turn()) {
      const mv = legal(chess, p)
      if (mv) return arrow(mv)
    }
    if (!tok.color || tok.color !== chess.turn()) {
      const other = flipped(chess)
      const mv = other && legal(other, p)
      if (mv) return arrow(mv)
    }
  }
  if (p.castle) {
    const rank = (tok.color ?? chess?.turn() ?? 'w') === 'w' ? '1' : '8'
    return { squares: [(p.castle === 'k' ? 'g' : 'c') + rank] }
  }
  return { squares: [p.to!] }
}
