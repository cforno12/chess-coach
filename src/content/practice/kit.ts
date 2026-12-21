import { Chess } from 'chess.js'
import { type Rng, int, pick } from './random'

/** Pieces by square, in FEN letters: upper case is White. */
export type Placement = Record<string, string>

export const FILES = 'abcdefgh'
export const sq = (file: number, rank: number) => `${FILES[file]}${rank + 1}`
export const fr = (s: string): [number, number] => [s.charCodeAt(0) - 97, Number(s[1]) - 1]
export const ALL: string[] = Array.from({ length: 64 }, (_, i) => sq(i % 8, Math.floor(i / 8)))
export const onBoard = (f: number, r: number) => f >= 0 && f < 8 && r >= 0 && r < 8
export const isWhite = (ch: string) => ch === ch.toUpperCase()
export const dist = (a: string, b: string) => Math.max(Math.abs(fr(a)[0] - fr(b)[0]), Math.abs(fr(a)[1] - fr(b)[1]))
export const randomSquare = (rng: Rng) => sq(int(rng, 0, 7), int(rng, 0, 7))
export const NAMES: Record<string, string> = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' }
export const pieceName = (ch: string) => NAMES[ch.toLowerCase()]
export const VALUES: Record<string, number> = { p: 1, n: 3, b: 3, r: 5, q: 9 }

export function toFen(p: Placement, turn: 'w' | 'b' = 'w'): string {
  const rows: string[] = []
  for (let r = 7; r >= 0; r--) {
    let row = ''
    let gap = 0
    for (let f = 0; f < 8; f++) {
      const ch = p[sq(f, r)]
      if (!ch) gap++
      else {
        row += (gap || '') + ch
        gap = 0
      }
    }
    rows.push(row + (gap || ''))
  }
  return `${rows.join('/')} ${turn} - - 0 1`
}

/** Swaps the colours and turns the board upside down, so a White exercise becomes the same one for Black. */
export function flipColours(p: Placement): Placement {
  const out: Placement = {}
  for (const [s, ch] of Object.entries(p)) {
    const [f, r] = fr(s)
    out[sq(f, 7 - r)] = isWhite(ch) ? ch.toLowerCase() : ch.toUpperCase()
  }
  return out
}

/** Mirrors left to right (a-file becomes h-file). */
export function mirror(p: Placement): Placement {
  const out: Placement = {}
  for (const [s, ch] of Object.entries(p)) {
    const [f, r] = fr(s)
    out[sq(7 - f, r)] = ch
  }
  return out
}

const RAYS: Record<string, [number, number][]> = {
  r: [[1, 0], [-1, 0], [0, 1], [0, -1]],
  b: [[1, 1], [1, -1], [-1, 1], [-1, -1]],
  q: [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]],
}
const JUMPS: [number, number][] = [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]]

/**
 * Where the piece on `from` can move, captures included, by the movement rules alone (no check or king safety).
 * Used for teaching boards that have no kings on them.
 */
export function reach(p: Placement, from: string): string[] {
  const me = p[from]
  const kind = me.toLowerCase()
  const [f, r] = fr(from)
  const out: string[] = []
  const tryStep = (df: number, dr: number) => {
    if (!onBoard(f + df, r + dr)) return
    const t = p[sq(f + df, r + dr)]
    if (!t || isWhite(t) !== isWhite(me)) out.push(sq(f + df, r + dr))
  }
  if (kind === 'n') JUMPS.forEach(([df, dr]) => tryStep(df, dr))
  else if (kind === 'k') RAYS.q.forEach(([df, dr]) => tryStep(df, dr))
  else if (kind === 'p') {
    const dir = isWhite(me) ? 1 : -1
    const home = isWhite(me) ? 1 : 6
    if (onBoard(f, r + dir) && !p[sq(f, r + dir)]) {
      out.push(sq(f, r + dir))
      if (r === home && !p[sq(f, r + 2 * dir)]) out.push(sq(f, r + 2 * dir))
    }
    for (const df of [-1, 1]) {
      if (!onBoard(f + df, r + dir)) continue
      const t = p[sq(f + df, r + dir)]
      if (t && isWhite(t) !== isWhite(me)) out.push(sq(f + df, r + dir))
    }
  } else {
    for (const [df, dr] of RAYS[kind]) {
      for (let k = 1; onBoard(f + k * df, r + k * dr); k++) {
        const s = sq(f + k * df, r + k * dr)
        const t = p[s]
        if (t && isWhite(t) === isWhite(me)) break
        out.push(s)
        if (t) break
      }
    }
  }
  return out
}

/** A real, playable position (both kings, side not to move not in check), or null. */
export function playable(p: Placement, turn: 'w' | 'b' = 'w'): Chess | null {
  for (const [s, ch] of Object.entries(p)) if (ch.toLowerCase() === 'p' && (s[1] === '1' || s[1] === '8')) return null
  try {
    const other = new Chess(toFen(p, turn === 'w' ? 'b' : 'w'))
    if (other.inCheck()) return null
    return new Chess(toFen(p, turn))
  } catch {
    return null
  }
}

/** Puts a piece on a random empty square that passes `ok`. Returns the square, or null if none was found. */
export function drop(rng: Rng, p: Placement, ch: string, ok: (s: string) => boolean = () => true): string | null {
  for (let i = 0; i < 60; i++) {
    const s = randomSquare(rng)
    // Pawns only where pawns are found in real games: on their own half, never on the back ranks.
    const pawnOk = ch === 'P' ? s[1] >= '2' && s[1] <= '4' : ch === 'p' ? s[1] >= '5' && s[1] <= '7' : true
    if (!p[s] && ok(s) && pawnOk) {
      p[s] = ch
      return s
    }
  }
  return null
}

/** Keeps calling `make` until it returns an exercise. Generators are written so this ends quickly. */
export function attempt<T>(make: () => T | null, fallback: () => T, max = 4000): T {
  for (let i = 0; i < max; i++) {
    const v = make()
    if (v) return v
  }
  return fallback()
}

export const join = (items: string[]) => (items.length <= 1 ? items.join('') : `${items.slice(0, -1).join(', ')} or ${items[items.length - 1]}`)
export const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`
export const an = (word: string) => `a ${word}`
export { int, pick }
