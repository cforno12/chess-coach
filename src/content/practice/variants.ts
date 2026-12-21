import { Chess } from 'chess.js'
import type { PracticeDef } from './pools'

/** mirror: a-file and h-file swap. flip: the board turns round and the colours swap. both: the two together. */
export type Turn = 'mirror' | 'flip' | 'both'

export function mapSquare(s: string, t: Turn): string {
  let f = s.charCodeAt(0) - 97
  let r = Number(s[1])
  if (t !== 'flip') f = 7 - f
  if (t !== 'mirror') r = 9 - r
  return `${'abcdefgh'[f]}${r}`
}

/** The same position turned round. Castling and en-passant rights are dropped, as a turned board cannot keep them. */
export function mapFen(fen: string, t: Turn): string {
  const [board, turn] = fen.split(' ')
  const cells: string[][] = board.split('/').map((row) => [...row].flatMap((ch) => (/\d/.test(ch) ? Array(Number(ch)).fill('') : [ch])))
  const out: string[][] = Array.from({ length: 8 }, () => Array(8).fill(''))
  for (let r = 0; r < 8; r++) {
    for (let f = 0; f < 8; f++) {
      const ch = cells[r][f]
      if (!ch) continue
      const to = mapSquare(`${'abcdefgh'[f]}${8 - r}`, t)
      const swapped = t === 'mirror' ? ch : ch === ch.toUpperCase() ? ch.toLowerCase() : ch.toUpperCase()
      out[8 - Number(to[1])][to.charCodeAt(0) - 97] = swapped
    }
  }
  const rows = out.map((row) => {
    let s = ''
    let gap = 0
    for (const ch of row) {
      if (!ch) gap++
      else {
        s += (gap || '') + ch
        gap = 0
      }
    }
    return s + (gap || '')
  })
  const side = t === 'mirror' ? turn : turn === 'w' ? 'b' : 'w'
  return `${rows.join('/')} ${side} - - 0 1`
}

/** A line of moves (SAN) played from `fen`, as it reads on the turned board. */
export function mapLine(fen: string, line: string[], t: Turn): string[] {
  const a = new Chess(fen)
  const b = new Chess(mapFen(fen, t))
  return line.map((san) => {
    const m = a.move(san)
    return b.move({ from: mapSquare(m.from, t), to: mapSquare(m.to, t), promotion: m.promotion }).san
  })
}

const mapShape = (spec: string, t: Turn) => {
  const [body, brush] = spec.split(':')
  const sq = body.length === 4 ? mapSquare(body.slice(0, 2), t) + mapSquare(body.slice(2), t) : mapSquare(body, t)
  return brush ? `${sq}:${brush}` : sq
}

type Texts = { text: string | ((side: 'White' | 'Black') => string); explain?: string }

/**
 * Turned copies of an exercise on the same pattern: mirrored, with colours swapped, or both. The text must not name
 * squares or colours, except through the `side` it is given (the side to move).
 */
export function turned(def: PracticeDef & { fen: string }, texts: Texts, turns: Turn[] = ['mirror', 'flip', 'both']): PracticeDef[] {
  return turns.map((t) => {
    const fen = mapFen(def.fen, t)
    const side = fen.split(' ')[1] === 'w' ? 'White' : 'Black'
    const base = {
      fen,
      text: typeof texts.text === 'function' ? texts.text(side) : texts.text,
      ...(texts.explain ? { explain: texts.explain } : 'explain' in def && def.explain ? { explain: def.explain } : {}),
      ...(def.shapes ? { shapes: def.shapes.map((s) => mapShape(s, t)) } : {}),
      ...(def.marks ? { marks: def.marks.map((s) => mapSquare(s, t)) } : {}),
      ...(def.orientation ? { orientation: t === 'mirror' ? def.orientation : def.orientation === 'white' ? 'black' : 'white' } : {}),
    } as const
    switch (def.type) {
      case 'move':
        return { ...def, ...base, solution: def.solution.map((san) => mapLine(def.fen, [san], t)[0]) }
      case 'sequence':
        return { ...def, ...base, line: mapLine(def.fen, def.line, t) }
      case 'squares':
        return { ...def, ...base, answer: def.answer.map((s) => mapSquare(s, t)) }
      default:
        return { ...def, ...base }
    }
  })
}

/** True if the side to move can force checkmate within `n` of its own moves. Exhaustive, so keep `n` small. */
export function forcesMate(c: Chess, n: number): boolean {
  if (n <= 0) return false
  for (const m of c.moves({ verbose: true })) {
    c.move(m)
    const mated = c.isCheckmate()
    const ok = mated || (n > 1 && !c.isGameOver() && c.moves({ verbose: true }).every((r) => {
      c.move(r)
      const f = forcesMate(c, n - 1)
      c.undo()
      return f
    }))
    c.undo()
    if (ok) return true
  }
  return false
}

/** Every first move that forces mate within `n` moves. */
export function matingFirstMoves(fen: string, n: number): string[] {
  const c = new Chess(fen)
  return c.moves().filter((san) => {
    c.move(san)
    const ok = c.isCheckmate() || (n > 1 && !c.isGameOver() && c.moves({ verbose: true }).every((r) => {
      c.move(r)
      const f = forcesMate(c, n - 1)
      c.undo()
      return f
    }))
    c.undo()
    return ok
  })
}
