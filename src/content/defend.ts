import type { Chess, Move } from 'chess.js'

const VALUE: Record<string, number> = { p: 1, n: 3, b: 3, r: 5, q: 9 }
const central = (sq: string) => Math.abs(sq.charCodeAt(0) - 100.5) + Math.abs(Number(sq[1]) - 4.5)

/** Drill defender: grabs any piece it can, otherwise runs for the middle of the board. */
export function defend(c: Chess, random: () => number = Math.random): Move {
  const moves = c.moves({ verbose: true })
  const score = (m: Move) => (m.captured ? 100 * VALUE[m.captured] : 0) - central(m.to) + random() * 0.3
  return moves.map((m) => ({ m, s: score(m) })).sort((a, b) => b.s - a.s)[0].m
}
