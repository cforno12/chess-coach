import { Chess, type Color, type Move, type PieceSymbol } from 'chess.js'
import { lineHtml, moveHtml } from '../content/book/movetext'
import type { Analysis, PvLine } from './stockfish'

/* Turns Stockfish's numbers into words for the book lessons. The comments are HTML with moves to point at, and each of
   them says that it is Stockfish talking: the lessons themselves only say what the book says. */

export const uci = (mv: Move) => mv.from + mv.to + (mv.promotion ?? '')

/** Winning chances in percent for the side the score belongs to (lichess's curve). */
export const winPct = (cp: number) => 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * Math.max(-4000, Math.min(4000, cp)))) - 1)

/** An analysis shallower than this is too rough to judge a move by. */
export const ROUGH = 10

type Grade = 'blunder' | 'mistake' | 'inaccuracy'

/** What losing this many points of winning chances amounts to. */
export const grade = (drop: number): Grade | null => (drop >= 30 ? 'blunder' : drop >= 20 ? 'mistake' : drop >= 10 ? 'inaccuracy' : null)

/** Plays the first `max` of the UCI moves. */
export function playUci(fen: string, moves: string[], max = moves.length): Move[] {
  const g = new Chess(fen)
  return moves.slice(0, max).map((m) => g.move({ from: m.slice(0, 2), to: m.slice(2, 4), promotion: m[4] }))
}

const VALUE: Record<PieceSymbol, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 }
const NAME: Record<PieceSymbol, string> = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' }
const COUNT = ['', 'a', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight']
type Pieces = Partial<Record<PieceSymbol, number>>

/** The pieces `side` wins and loses along the moves. Even trades of the same piece cancel out. */
export function material(moves: Move[], side: Color): { won: Pieces; lost: Pieces; net: number } {
  const won: Pieces = {}
  const lost: Pieces = {}
  let net = 0
  for (const { color, captured, promotion } of moves) {
    const sign = color === side ? 1 : -1
    // A promotion counts in the balance but stays out of the lists: the line itself shows it.
    if (promotion) net += sign * (VALUE[promotion] - 1)
    if (!captured) continue
    net += sign * VALUE[captured]
    const [to, from] = color === side ? [won, lost] : [lost, won]
    if (from[captured]) from[captured]--
    else to[captured] = (to[captured] ?? 0) + 1
  }
  return { won, lost, net }
}

function list(pieces: Pieces): string {
  const parts = (['q', 'r', 'b', 'n', 'p'] as const).flatMap((t) => {
    const n = pieces[t] ?? 0
    return n ? [`${COUNT[n] ?? n} ${NAME[t]}${n > 1 ? 's' : ''}`] : []
  })
  return parts.length > 1 ? `${parts.slice(0, -1).join(', ')} and ${parts.at(-1)}` : (parts[0] ?? '')
}

/** "you lose a bishop", "White wins a rook for two pawns". Empty when nothing changes hands. */
export function materialText({ won, lost, net }: ReturnType<typeof material>, who: 'you' | 'White' | 'Black'): string {
  const [w, l] = [list(won), list(lost)]
  const verb = (v: string) => `${who} ${v}${who === 'you' ? '' : 's'}`
  if (!w && !l) return ''
  if (!w) return `${verb('lose')} ${l}`
  if (!l) return `${verb('win')} ${w}`
  return net < 0 ? `${verb('lose')} ${l} for ${w}` : net > 0 ? `${verb('win')} ${w} for ${l}` : `${verb('trade')} ${l} for ${w}`
}

/**
 * How many moves of a line to show: the fewest (at least two) after which the material stays the same and no capture is
 * pending, looking seven moves ahead. Four when nothing is captured.
 */
export function cut(moves: Move[]): number {
  const end = Math.min(moves.length, 7)
  if (!moves.slice(0, end).some((m) => m.captured || m.promotion)) return Math.min(end, 4)
  const net = (n: number) => material(moves.slice(0, n), moves[0].color).net
  let last = end
  while (last > 2 && moves[last]?.captured) last--
  for (let n = Math.min(2, last); n < last; n++) if (net(n) === net(last) && !moves[n]?.captured) return n
  return last
}

/** The part of a line worth showing, and what it costs or wins for the side that starts it. */
function shorten(fen: string, pv: string[], who: 'you' | 'White' | 'Black') {
  const all = playUci(fen, pv, 8)
  const moves = all.slice(0, cut(all))
  const gain = materialText(material(moves, moves[0].color), who)
  return { moves, text: lineHtml(moves) + (gain && `, and ${gain}`) }
}

/**
 * Compares the learner's move with the move the exercise asks for. `ref` is what to call the latter. `line` is what
 * follows the learner's move, for playing out on the board; it is empty when there is nothing to show.
 */
export function verdict(r: Analysis, asked: Move, mine: Move, ref: string): { html: string; line: Move[] } | null {
  const best = r.lines.find((l) => l.uci === uci(asked))
  const got = r.lines.find((l) => l.uci === uci(mine))
  if (!best || !got || r.depth < ROUGH) return null
  const fen = mine.before
  const me = `<b>${moveHtml(mine)}</b>`
  const say = (html: string, line: Move[] = []) => ({ html: `<b>Stockfish:</b> ${html}`, line })

  if (got.mate !== null && got.mate <= 0) {
    const line = playUci(fen, got.pv, Math.min(7, 2 * Math.max(1, -got.mate)))
    return say(`<b>blunder</b>. ${me} allows mate in ${-got.mate}: ${lineHtml(line)}.`, line)
  }
  if (got.mate !== null) {
    const slower = best.mate !== null && best.mate > 0 && best.mate < got.mate
    return say(`${me} also forces mate${slower ? ', though more slowly' : ''} (in ${got.mate}).`)
  }
  if (best.mate !== null && best.mate > 0) return say(`${ref} leads to a forced mate; ${me} lets the opponent off the hook.`)

  const drop = winPct(best.cp) - winPct(got.cp)
  const g = grade(drop)
  if (!g) {
    if (drop <= -10) return say(`it rates ${me} at least as highly as ${ref}. This exercise is after one particular idea, so look for that.`)
    if (winPct(got.cp) >= 90) return say(`${me} keeps a winning position, so it isn’t a blunder, but ${ref} is cleaner.`)
    return say(`no tactical problem: it rates ${me} close to ${ref}. The difference is the plan, not tactics.`)
  }
  const { moves, text } = shorten(fen, got.pv, 'you')
  const pawns = ((best.cp - got.cp) / 100).toFixed(1)
  return say(`<b>${g}</b>, about ${pawns} pawns worse than ${ref}. Its line: ${text}.`, moves)
}

/** What a move cost, from the analysis of the position before it and after it. Null when it was fine. */
export const gradeMove = (before: Analysis, after: Analysis) => grade(winPct(before.lines[0].cp) - winPct(-after.lines[0].cp))

/** A sentence on a move from the analysis of the position before it and after it. */
export function commentOn(mv: Move, before: Analysis, after: Analysis, showBetter: boolean): string {
  const me = `<b>${moveHtml(mv)}</b>`
  if (before.lines[0].uci === uci(mv)) return `${me} is Stockfish’s top choice.`
  const g = gradeMove(before, after)
  if (!g) return `${me} is fine: Stockfish’s evaluation hardly changes.`
  const { pv, mate } = after.lines[0]
  const { text } = shorten(mv.before, [uci(mv), ...pv], mv.color === 'w' ? 'White' : 'Black')
  const better = showBetter ? ` Better was ${lineHtml(playUci(mv.before, before.lines[0].pv, 1), false)}.` : ''
  return `${me} is ${g === 'inaccuracy' ? 'an' : 'a'} <b>${g}</b>. ${mate !== null && mate > 0 ? `It allows mate in ${mate}. ` : ''}Stockfish’s line: ${text}.${better}`
}

/** White's winning chances in percent, and the score from White's side: "+0.3", "−1.2", "#3", "#−3". */
export function score({ cp, mate }: PvLine, turn: Color): { white: number; label: string } {
  const side = turn === 'w' ? 1 : -1
  const value = side * (mate ?? cp / 100)
  const minus = value < 0 ? '−' : ''
  const label = mate === null ? `${value > 0 ? '+' : minus}${Math.abs(value).toFixed(1)}` : `#${minus}${Math.abs(value)}`
  return { white: winPct(side * cp), label }
}
