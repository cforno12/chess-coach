import { Chess, type Move, type Square } from 'chess.js'
import type { BookItem } from './types'

/**
 * Moves and squares in the text of a book lesson. `linkText` finds the moves a text mentions (29.h7+, …Rde8, "Nd3, Nf4
 * and Ne6") and works out the position each one is played in, and it finds the squares and routes the text names, so
 * that pointing at one can show it on the board. The text stays as the book writes it: a move that fits no position
 * stays plain text.
 *
 * How a move is placed: the first position it is legal in wins. The text has to agree: a bare … is a Black move, and
 * a + or # has to give check or mate.
 *   with a number   the position the previous move left, if it is that move's turn (1.Kb4 Be8 2.Ka5); any known
 *                   position at that move, newest first; the previous position with the turn passed (a threat:
 *                   "20.Nd8! … threat of 21.Nf7+")
 *   without one     straight on from the previous move, if only spaces or a bare … are between them; the position the
 *                   text talks about, with either side to move, unless the move is legal for both there and nothing
 *                   says whose it is; on from the previous move with the turn passed (one side's plan: "Nd3, Nf4 and
 *                   Ne6"); from where the previous move started (alternatives); any position of the step's main line
 * What is in parentheses is an aside. The text goes on from the move before it ("15.f4 Nd7 (15…Ng4 was better) 16.f5"),
 * and from then on the positions it reached are the last ones to be tried.
 * Move numbers are read against the FEN's, so a FEN has to carry the book's.
 *
 * A bare pawn square ("e5") is a move only inside a run of moves; anywhere else it names a square ("the knight on f7").
 */

/** The positions a step knows, as FENs. */
export interface Context {
  /** The step's `fen`, each move of `pre`, then the main line: the accepted moves and replies, or a tab's moves. */
  spine: string[]
  /** Positions of the wrong moves' refutations and of the other tabs. */
  extra: string[]
  /** spine[start] is the position the step opens on. */
  start: number
}

const SAN = String.raw`(?:O-O-O|O-O|0-0-0|0-0|[KQRBN][a-h]?[1-8]?x?[a-h][1-8]|[a-h]x[a-h][1-8](?:=[QRBN])?|[a-h][1-8](?:=[QRBN])?)[+#]?[!?]*`
const MOVE = new RegExp(String.raw`(?<![\w–-])(?:(\d+)(\.\.\.|…|\.)\s?|(…|\.\.\.))?(${SAN})(?![\w–-])`, 'g')
/** A square on its own, or the first square of a route, whose piece letter stays out of the link. */
const SQUARE = /(?<![A-Za-z0-9])(?:[KQRBN][a-h]?(?=[a-h][1-8][–-][a-h][1-8]))?([a-h][1-8])(?![A-Za-z0-9])/g
/** Squares joined by dashes, after a piece letter or not: "Nd3–f4–e6", "Rab1–b7", "a1–h8". */
const ROUTE = /(?<![A-Za-z0-9])(?:([KQRBN])([a-h])?)?([a-h][1-8](?:[–-][a-h][1-8])+)(?![A-Za-z0-9])/g
/** Tags that don't interrupt a sentence. Any other tag reads as a space. */
const INLINE = /^<\/?(?:b|i|em|strong)\b/i

const escape = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`)

/** "Nf3!|comment" -> the move and the comment. */
export function splitMove(entry: string): [san: string, comment: string] {
  const bar = entry.indexOf('|')
  return bar < 0 ? [entry, ''] : [entry.slice(0, bar), entry.slice(bar + 1)]
}

/** Strips the marks chess.js doesn't know. */
export const bare = (san: string) => san.replace(/[!?]+$/, '')

/**
 * Plays a move as the book writes it. Null, with the board unchanged, if it isn't legal.
 *
 * chess.js reads "Nac4" as Nc4 even when only one knight can go there. In running text that would place a move in a
 * position it doesn't belong to, so naming more than needed is accepted only when a second piece bears on the square
 * and is pinned: the book writes 35…Rcb8 then.
 */
export function playSan(g: Chess, san: string): Move | null {
  const text = bare(san).replace(/0/g, 'O')
  try {
    return g.move(text, { strict: true })
  } catch {
    // not standard notation for a legal move
  }
  const before = new Chess(g.fen())
  try {
    const mv = g.move(text)
    if (before.attackers(mv.to, mv.color).filter((sq) => before.get(sq)?.type === mv.piece).length > 1) return mv
    g.undo()
  } catch {
    // not legal at all
  }
  return null
}

const ply = (fen: string) => {
  const f = fen.split(' ')
  return 2 * (Number(f[5]) - 1) + (f[1] === 'b' ? 1 : 0)
}

/** The same position with the other side to move, or null while the side to move is in check. */
function pass(fen: string): string | null {
  if (new Chess(fen).inCheck()) return null
  const f = fen.split(' ')
  f[1] = f[1] === 'w' ? 'b' : 'w'
  f[3] = '-'
  if (f[1] === 'w') f[5] = String(Number(f[5]) + 1)
  return f.join(' ')
}

interface Placed {
  /** The position before the move, and after it. */
  from: string
  to: string
  mv: Move
}

function place(fen: string, san: string, side: 'b' | null): Placed | null {
  const g = new Chess(fen)
  const mv = playSan(g, san)
  if (!mv || (side && mv.color !== side)) return null
  if (san.includes('#') ? !g.isCheckmate() : san.includes('+') && !g.inCheck()) return null
  return { from: fen, to: g.fen(), mv }
}

/** The positions after each of these moves, up to the first one that isn't legal. */
function positions(fen: string, sans: string[]): string[] {
  const g = new Chess(fen)
  const out: string[] = []
  for (const san of sans) {
    if (!playSan(g, san)) break
    out.push(g.fen())
  }
  return out
}

/** The positions of a step. `tab` picks the variation that counts as the main line. */
export function stepContext(item: BookItem, tab = 0): Context {
  const g = new Chess(item.fen)
  const spine = [g.fen()]
  const extra: string[] = []
  const run = (sans: string[], into: string[]) => void into.push(...positions(g.fen(), sans))
  for (const san of item.pre ?? []) {
    if (!playSan(g, san)) break
    spine.push(g.fen())
  }
  const start = spine.length - 1
  if (item.t === 'line') item.lines.forEach((l, i) => run(l.moves.map((m) => splitMove(m)[0]), i === tab ? spine : extra))
  if (item.t === 'move') {
    for (const turn of item.seq) {
      for (const wrong of Object.values(turn.wrong ?? {})) if (wrong.line) run(wrong.line, extra)
      if (!playSan(g, turn.ok[0])) break
      spine.push(g.fen())
      if (!turn.reply) continue
      if (!playSan(g, turn.reply)) break
      spine.push(g.fen())
    }
  }
  return { spine, extra, start }
}

/**
 * The same step for what is said about a wrong move: there the main line goes on from `at`, the position to solve, with
 * the wrong move and its refutation, not with the right answer.
 */
export function wrongContext({ spine, extra, start }: Context, at: string, line: string[]): Context {
  const here = spine.indexOf(at) + 1
  return { spine: [...spine.slice(0, here), ...positions(at, line)], extra: [...spine.slice(here), ...extra], start }
}

/** The text without tags, and for each of its characters the index in the HTML (-1 for the space a tag left). */
function flatten(html: string): { plain: string; map: number[] } {
  let plain = ''
  let last = 0
  const map: number[] = []
  const copy = (to: number) => {
    plain += html.slice(last, to)
    for (let i = last; i < to; i++) map.push(i)
  }
  for (const m of html.matchAll(/<[^>]*>/g)) {
    copy(m.index)
    if (!INLINE.test(m[0])) {
      plain += ' '
      map.push(-1)
    }
    last = m.index + m[0].length
  }
  copy(html.length)
  return { plain, map }
}

export interface MoveInText {
  index: number
  text: string
  /** Null when it fits no position. */
  placed: Placed | null
  /** It fits none because either side could play it. */
  ambiguous: boolean
}

function findMoves(plain: string, ctx: Context, at: string): MoveInText[] {
  const known = new Map<number, string[]>()
  const list = (p: number) => known.get(p) ?? known.set(p, []).get(p)!
  for (const fen of [...ctx.spine, ...ctx.extra]) list(ply(fen)).push(fen)

  const out: MoveInText[] = []
  let prev = null as Placed | null
  let prevEnd = 0
  /** The text since the previous move, without the parentheses closed in it. */
  let gap = ''
  /** For each parenthesis that is still open: what `prev` and `gap` were where it began, and how many moves came before. */
  const open: { prev: Placed | null; gap: string; moves: number }[] = []
  const close = () => {
    const before = open.pop()!
    ;({ prev, gap } = before)
    for (const { placed } of out.slice(before.moves)) {
      if (!placed) continue
      const fens = list(ply(placed.to))
      fens.push(...fens.splice(fens.indexOf(placed.to), 1))
    }
  }
  for (const m of plain.matchAll(MOVE)) {
    const [text, num, dots, ellipsis, san] = m
    for (const c of plain.slice(prevEnd, m.index)) {
      if (c === '(') open.push({ prev, gap, moves: out.length })
      if (c === ')' && open.length) close()
      else gap += c
    }
    const joined = !!prev && /^[\s(]*$/.test(gap)
    const pawn = !num && !ellipsis && !/^[KQRBNO0]|x/.test(san)
    prevEnd = m.index + text.length
    gap = ''
    if (pawn && !joined) {
      prev = null // a square's name
      continue
    }
    const side = !num && ellipsis ? 'b' : null
    let r = null as Placed | null
    let ambiguous = false
    const attempt = (fen: string | null) => {
      if (!r && fen) r = place(fen, san, side)
    }
    if (num) {
      const p = 2 * (Number(num) - 1) + (dots === '.' ? 0 : 1)
      if (prev && ply(prev.to) === p) attempt(prev.to)
      for (const fen of known.get(p) ?? []) attempt(fen)
      if (!r && prev && ply(prev.to) === p - 1) attempt(pass(prev.to))
    } else {
      if (prev && (joined || ellipsis)) attempt(prev.to)
      if (!pawn && !r) {
        const passed = pass(at)
        const mine = place(at, san, side)
        const theirs = passed ? place(passed, san, side) : null
        ambiguous = !!mine && !!theirs
        if (!ambiguous) r = mine ?? theirs
        if (!r && prev) attempt(pass(prev.to))
        if (prev) attempt(prev.from)
        if (!ambiguous) for (const fen of ctx.spine) attempt(fen)
      }
    }
    out.push({ index: m.index, text, placed: r, ambiguous: !r && ambiguous })
    if (r) list(ply(r.to)).unshift(r.to)
    prev = r
  }
  return out
}

const inMove = (moves: MoveInText[], a: number, b: number) => moves.some((t) => t.index < b && t.index + t.text.length > a)

/** The squares that aren't part of a move, placed or not. */
function findSquares(plain: string, moves: MoveInText[]): { index: number; square: string }[] {
  return [...plain.matchAll(SQUARE)]
    .map((m) => ({ index: m.index + m[0].length - 2, square: m[1] }))
    .filter((s) => !inMove(moves, s.index, s.index + 1))
}

/** The routes that aren't part of a move, with the squares they go through. */
function findRoutes(plain: string, moves: MoveInText[], at: string): { index: number; text: string; squares: string[] }[] {
  return [...plain.matchAll(ROUTE)]
    .filter((m) => !inMove(moves, m.index, m.index + m[0].length))
    .map((m) => {
      const [text, piece, file, path] = m
      const squares = path.split(/[–-]/)
      const from = piece ? routeStart(piece.toLowerCase(), file, squares[0], at) : null
      return { index: m.index, text, squares: from ? [from, ...squares] : squares }
    })
}

/**
 * The book writes a piece's route from where it stands ("Ra1–b1–b7") or from its first stop ("Ng4–e5–d3" for a knight
 * on h2). For the second kind: the one square from which such a piece can move to `first`. Null if the piece stands on
 * `first`, or if several could be meant.
 */
function routeStart(type: string, file: string | undefined, first: string, at: string): string | null {
  if (new Chess(at).get(first as Square)?.type === type) return null
  const from = new Set<string>()
  for (const fen of [at, pass(at)]) {
    if (!fen) continue
    for (const m of new Chess(fen).moves({ verbose: true })) {
      if (m.to === first && m.piece === type && (!file || m.from[0] === file)) from.add(m.from)
    }
  }
  return from.size === 1 ? [...from][0] : null
}

/** Everything in a text that can be shown on the board. `at` is the position the text talks about. */
export function scanText(html: string, ctx: Context, at: string) {
  const { plain, map } = flatten(html)
  const moves = findMoves(plain, ctx, at)
  return { map, moves, squares: findSquares(plain, moves), routes: findRoutes(plain, moves, at) }
}

const moveTag = (fen: string, mv: Move) => `data-fen="${escape(fen)}" data-uci="${mv.from}${mv.to}${mv.promotion ?? ''}"`

/** Markup for a move that was played on the board, the same as `linkText` makes. */
export const moveHtml = (mv: Move, text = mv.san) => `<span class="coord" tabindex="0" ${moveTag(mv.before, mv)}>${escape(text)}</span>`

/** Markup for moves played one after the other. */
export const lineHtml = (moves: Move[], numbered = true) =>
  moves
    .map((mv, i) => {
      const number = mv.before.split(' ')[5]
      return moveHtml(mv, (!numbered ? '' : mv.color === 'w' ? `${number}.` : i === 0 ? `${number}…` : '') + mv.san)
    })
    .join(' ')

/**
 * The text with every placed move, square and route marked up for pointing at. Inside a button nothing in it can take
 * the keyboard focus, so `focusable` is false there.
 */
export function linkText(html: string, ctx: Context, at: string, focusable = true): string {
  const { map, moves, squares, routes } = scanText(html, ctx, at)
  const tab = focusable ? ' tabindex="0"' : ''
  const wraps: { index: number; length: number; open: string }[] = []
  for (const { index, text, placed } of moves) if (placed) wraps.push({ index, length: text.length, open: `<span class="coord"${tab} ${moveTag(placed.from, placed.mv)}>` })
  for (const { index, square } of squares) wraps.push({ index, length: 2, open: `<span class="coord"${tab} data-spot="${square}">` })
  for (const { index, text, squares: path } of routes) wraps.push({ index, length: text.length, open: `<span class="route"${tab} data-route="${path.join(' ')}">` })

  // Moves and squares never overlap; a route holds its squares. Tags at the same place: closing ones first, then the
  // outer of two opening ones.
  const tags: { at: number; opens: boolean; length: number; tag: string }[] = []
  for (const { index, length, open } of wraps) {
    const a = map[index]
    const b = map[index + length - 1]
    if (a < 0 || b - a !== length - 1) continue // a tag runs through it
    tags.push({ at: a, opens: true, length, tag: open }, { at: b + 1, opens: false, length, tag: '</span>' })
  }
  tags.sort((x, y) => x.at - y.at || Number(x.opens) - Number(y.opens) || (x.opens ? y.length - x.length : x.length - y.length))
  let out = ''
  let last = 0
  for (const t of tags) {
    out += html.slice(last, t.at) + t.tag
    last = t.at
  }
  return out + html.slice(last)
}
