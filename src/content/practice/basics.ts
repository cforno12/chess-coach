import { Chess } from 'chess.js'
import { openings } from '../openings'
import {
  ALL, type Placement, VALUES, attempt, dist, drop, fr, int, join, onBoard, pick, pieceName, playable, plural, randomSquare, reach, sq, toFen,
} from './kit'
import type { PracticeDef } from './pools'
import { type Rng, shuffled } from './random'

const EMPTY = '8/8/8/8/8/8/8/8 w - - 0 1'

/* ---------- the board ---------- */

export function clickSquare(rng: Rng, fromBlack = false): PracticeDef {
  const s = randomSquare(rng)
  if (!fromBlack) return { type: 'squares', fen: EMPTY, text: `Click the square **${s}**.`, answer: [s], explain: `File ${s[0]}, rank ${s[1]}. Letter first, then number.` }
  return {
    type: 'squares',
    fen: EMPTY,
    orientation: 'black',
    text: `This is the board seen from **Black's side**: the files now run from h on the left to a on the right, and rank 8 is nearest to you.\n\nClick **${s}**.`,
    answer: [s],
    explain: `File ${s[0]}, rank ${s[1]}. A square keeps its name whichever side you sit on.`,
  }
}

export function clickTwoSquares(rng: Rng): PracticeDef {
  const [a, b] = shuffled(ALL, rng)
  return { type: 'squares', fen: EMPTY, text: `Click **${a}** and **${b}**.`, answer: [a, b] }
}

export function nameSquare(rng: Rng): PracticeDef {
  const s = randomSquare(rng)
  const [f, r] = fr(s)
  const options = shuffled([s, sq(7 - f, r), sq(f, 7 - r), sq(7 - f, 7 - r)], rng)
  return {
    type: 'choice',
    fen: EMPTY,
    marks: [s],
    text: 'What is the name of the marked square?',
    options,
    answer: options.indexOf(s),
    explain: `It is on the ${s[0]}-file and the ${ordinal(r + 1)} rank, so it is ${s}. Files are lettered from White's left, ranks are numbered from White's side.`,
  }
}

const ordinal = (n: number) => `${n}${['th', 'st', 'nd', 'rd'][n > 3 ? 0 : n]}`

/* ---------- how pieces move ---------- */

type Mover = 'r' | 'b' | 'q' | 'n'

/** Click every square a white piece can reach, on a board with pieces of both colours in its way. */
export function reachStep(rng: Rng, kind: Mover, where?: 'centre' | 'rim'): PracticeDef {
  return attempt(
    () => {
      const p: Placement = {}
      const from =
        where === 'centre' ? sq(int(rng, 2, 5), int(rng, 2, 5)) : where === 'rim' ? pick(rng, ALL.filter((s) => 'ah'.includes(s[0]) || '18'.includes(s[1]))) : randomSquare(rng)
      p[from] = kind.toUpperCase()
      const open = reach(p, from)
      for (let i = int(rng, 2, kind === 'q' ? 6 : 4); i > 0; i--) {
        const s = rng() < 0.75 ? pick(rng, open) : randomSquare(rng)
        if (p[s]) continue
        const edge = s[1] === '1' || s[1] === '8'
        p[s] = rng() < 0.45 ? (edge ? 'N' : pick(rng, ['P', 'P', 'N', 'B'])) : edge ? pick(rng, ['n', 'b', 'r']) : pick(rng, ['p', 'p', 'n', 'b', 'r'])
      }
      const answer = reach(p, from)
      if (answer.length < 2 || answer.length > (kind === 'q' ? 12 : 10) || answer.length === open.length) return null
      const captures = answer.filter((s) => p[s]).length
      const name = pieceName(kind)
      const count = `${plural(answer.length, 'square')}${captures ? `, ${captures === 1 ? 'one of them a capture' : `${captures} of them captures`}` : ''}.`
      return {
        type: 'squares',
        fen: toFen(p),
        text: `Click every square this white ${name} can move to. Squares where it captures count too.`,
        answer,
        explain:
          kind === 'n'
            ? `${count} A knight jumps over whatever is in its way. The only squares it loses are the ones its own pieces stand on.`
            : `${count} The ${name} slides until it meets a piece: it stops short of its own, and it may take the first enemy piece but never go past it.`,
      } satisfies PracticeDef
    },
    () => ({ type: 'squares', fen: '8/8/8/3p4/8/3R1P2/8/8 w - - 0 1', text: 'Click every square this white rook can move to. Squares where it captures count too.', answer: ['d1', 'd2', 'd4', 'd5', 'a3', 'b3', 'c3', 'e3'] }),
  )
}

/** One free black piece and one white piece that can take it. */
export function captureStep(rng: Rng, kind: Mover): PracticeDef {
  const name = pieceName(kind)
  return attempt(
    () => {
      const p: Placement = {}
      const wk = drop(rng, p, 'K')!
      const bk = drop(rng, p, 'k', (s) => dist(s, wk) >= 3)
      const from = bk && drop(rng, p, kind.toUpperCase(), (s) => dist(s, bk) >= 2)
      if (!bk || !from) return null
      const open = reach(p, from).filter((s) => !p[s] && s[1] !== '1' && s[1] !== '8')
      if (!open.length) return null
      const target = pick(rng, open)
      p[target] = pick(rng, ['n', 'b', 'r', 'p'])
      for (let i = int(rng, 1, 3); i > 0; i--) drop(rng, p, pick(rng, ['p', 'n', 'b', 'P']))
      const c = playable(p)
      if (!c || c.inCheck()) return null
      const caps = c.moves({ verbose: true }).filter((m) => m.captured)
      if (caps.length !== 1 || caps[0].from !== from || c.isAttacked(caps[0].to, 'b')) return null
      return {
        type: 'move',
        fen: c.fen(),
        text: `Exactly one black piece can be captured, and nothing protects it. Take it with your ${name}.`,
        solution: [caps[0].san],
        explain: `${caps[0].san}: the ${name} takes the ${pieceName(caps[0].captured!)} and stands on its square.`,
      } satisfies PracticeDef
    },
    () => ({ type: 'move', fen: '6k1/8/8/8/1b6/8/8/4Q1K1 w - - 0 1', text: 'Exactly one black piece can be captured, and nothing protects it. Take it with your queen.', solution: ['Qxb4'] }),
  )
}

/* ---------- pawns ---------- */

export function pawnReach(rng: Rng, white: boolean, home: boolean): PracticeDef {
  return attempt(
    () => {
      const p: Placement = {}
      const dir = white ? 1 : -1
      const f = int(rng, 0, 7)
      const r = home ? (white ? 1 : 6) : int(rng, 2, 5)
      const from = sq(f, r)
      p[from] = white ? 'P' : 'p'
      const own = (ch: string) => (white ? ch.toUpperCase() : ch.toLowerCase())
      const foe = (ch: string) => (white ? ch.toLowerCase() : ch.toUpperCase())
      const any = () => (rng() < 0.5 ? own : foe)(pick(rng, ['n', 'b', 'r']))
      const x = rng()
      if (x < 0.3) p[sq(f, r + dir)] = any()
      else if (home && x < 0.55) p[sq(f, r + 2 * dir)] = any()
      for (const df of [-1, 1]) {
        if (!onBoard(f + df, r + dir)) continue
        const y = rng()
        if (y < 0.5) p[sq(f + df, r + dir)] = foe(pick(rng, ['n', 'b', 'r', 'q']))
        else if (y < 0.65) p[sq(f + df, r + dir)] = own(pick(rng, ['n', 'b']))
      }
      const answer = reach(p, from)
      if (!answer.length) return null
      const ahead = p[sq(f, r + dir)]
      const captures = answer.filter((s) => p[s]).length
      const notes = [
        ahead ? 'A pawn cannot capture straight ahead, so the piece in front of it simply blocks it.' : home && answer.includes(sq(f, r + 2 * dir)) ? 'From its starting square a pawn may go one square or two.' : home ? 'The two-square jump is blocked, because a pawn cannot hop over a piece.' : 'Away from its starting square a pawn moves one square at a time.',
        captures ? 'It captures one square diagonally forward.' : 'Nothing of the enemy\'s stands on its forward diagonals, so there is nothing to capture.',
      ]
      return {
        type: 'squares',
        fen: toFen(p),
        text: `${white ? '' : 'Black pawns travel **down** the board. '}Click every square this ${white ? 'white' : 'black'} pawn can move to, captures included.`,
        answer,
        explain: `${plural(answer.length, 'square')}. ${notes.join(' ')}`,
      } satisfies PracticeDef
    },
    () => ({ type: 'squares', fen: '8/8/8/8/8/8/4P3/8 w - - 0 1', text: 'Click every square this white pawn can move to, captures included.', answer: ['e3', 'e4'] }),
  )
}

export function pawnCapture(rng: Rng): PracticeDef {
  return attempt(
    () => {
      const p: Placement = {}
      drop(rng, p, 'K', (s) => s[1] === '1')
      drop(rng, p, 'k', (s) => s[1] === '8')
      const f = int(rng, 0, 7)
      const r = int(rng, 1, 4)
      const df = f === 0 ? 1 : f === 7 ? -1 : pick(rng, [-1, 1])
      p[sq(f, r)] = 'P'
      p[sq(f + df, r + 1)] = pick(rng, ['n', 'b', 'r', 'p'])
      // A second pawn with a piece right in front of it: it looks like a capture and is not one.
      const f2 = pick(rng, [0, 1, 2, 3, 4, 5, 6, 7].filter((k) => Math.abs(k - f) > 1))
      const r2 = int(rng, 1, 4)
      p[sq(f2, r2)] = 'P'
      p[sq(f2, r2 + 1)] = pick(rng, ['n', 'b'])
      const c = playable(p)
      if (!c || c.inCheck()) return null
      const caps = c.moves({ verbose: true }).filter((m) => m.piece === 'p' && m.captured)
      if (!caps.length) return null
      return {
        type: 'move',
        fen: c.fen(),
        text: 'Capture a black piece with a pawn.',
        solution: caps.map((m) => m.san),
        explain: `${join(caps.map((m) => m.san))}. Pawns capture one square diagonally forward, never straight ahead, so the other pawn is stuck behind the piece in front of it.`,
      } satisfies PracticeDef
    },
    () => ({ type: 'move', fen: '6k1/8/8/3n4/4P3/8/8/6K1 w - - 0 1', text: 'Capture a black piece with a pawn.', solution: ['exd5'] }),
  )
}

/* ---------- the king and check ---------- */

/** A black piece placed so that, on an otherwise empty board, it attacks `target`. */
function aimAt(rng: Rng, p: Placement, kind: string, target: string): string | null {
  const from = ALL.filter((s) => !p[s] && dist(s, target) >= 2 && reach({ [s]: kind, [target]: 'K' }, s).includes(target))
  if (!from.length) return null
  const s = pick(rng, from)
  p[s] = kind
  return s
}

function between(a: string, b: string): string[] {
  const [af, ar] = fr(a)
  const [bf, br] = fr(b)
  const df = Math.sign(bf - af)
  const dr = Math.sign(br - ar)
  if (!(af === bf || ar === br || Math.abs(af - bf) === Math.abs(ar - br))) return []
  const out: string[] = []
  for (let f = af + df, r = ar + dr; f !== bf || r !== br; f += df, r += dr) out.push(sq(f, r))
  return out
}

export function kingReach(rng: Rng): PracticeDef {
  return attempt(
    () => {
      const p: Placement = {}
      const wk = drop(rng, p, 'K')!
      if (!drop(rng, p, 'k', (s) => dist(s, wk) >= 3)) return null
      for (let i = int(rng, 1, 2); i > 0; i--) drop(rng, p, pick(rng, ['r', 'b', 'n', 'q']), (s) => dist(s, wk) >= 2)
      if (rng() < 0.4) drop(rng, p, 'P', (s) => dist(s, wk) === 1)
      const c = playable(p)
      if (!c || c.inCheck()) return null
      const answer = c.moves({ verbose: true }).filter((m) => m.piece === 'k').map((m) => m.to as string)
      const byRule = reach(p, wk).length
      if (answer.length < 1 || answer.length >= byRule) return null
      const lost = byRule - answer.length
      return {
        type: 'squares',
        fen: c.fen(),
        text: 'Click every square the white king can legally move to. Remember: a king may never step onto a square an enemy piece attacks.',
        answer,
        explain: `${plural(answer.length, 'square')}. The king moves one step in any direction, but ${lost === 1 ? 'one of the squares next to it is' : `${lost} of the squares next to it are`} covered by Black, and moving there would be moving into check.`,
      } satisfies PracticeDef
    },
    () => ({ type: 'squares', fen: '7k/8/8/8/8/8/r7/4K3 w - - 0 1', text: 'Click every square the white king can legally move to.', answer: ['d1', 'f1'] }),
  )
}

export function isItCheck(rng: Rng): PracticeDef {
  return attempt(
    () => {
      const want = rng() < 0.5
      const p: Placement = {}
      const wk = drop(rng, p, 'K')!
      if (!drop(rng, p, 'k', (s) => dist(s, wk) >= 3)) return null
      const kind = pick(rng, ['r', 'b', 'q', 'n'])
      let at = aimAt(rng, p, kind, wk)
      if (!at) return null
      let why = `The ${pieceName(kind)} on ${at} attacks the king on ${wk}.`
      if (!want) {
        const gap = between(at, wk)
        if (kind !== 'n' && gap.length && rng() < 0.6) {
          const s = pick(rng, gap)
          p[s] = s[1] === '1' || s[1] === '8' ? 'N' : pick(rng, ['P', 'N', 'p'])
          why = `The ${pieceName(kind)} on ${at} points at the king, but the ${pieceName(p[s])} on ${s} is in the way. Pieces cannot see through other pieces.`
        } else {
          // Near miss: slide the attacker one square so it no longer lines up.
          delete p[at]
          const [f, r] = fr(at)
          const moved = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([df, dr]) => [f + df, r + dr]).filter(([a, b]) => onBoard(a, b)).map(([a, b]) => sq(a, b)).filter((s) => !p[s])
          if (!moved.length) return null
          at = pick(rng, moved)
          p[at] = kind
          why = kind === 'n' ? `The knight on ${at} is close, but ${wk} is not an L-shaped jump away from it.` : `The ${pieceName(kind)} on ${at} is not on a line that leads to ${wk}.`
        }
      }
      const c = playable(p)
      if (!c || c.inCheck() !== want) return null
      return { type: 'choice', fen: c.fen(), text: 'Is the white king in check?', options: ['Yes', 'No'], answer: want ? 0 : 1, explain: why } satisfies PracticeDef
    },
    () => ({ type: 'choice', fen: '7k/8/8/8/8/8/8/r3K3 w - - 0 1', text: 'Is the white king in check?', options: ['Yes', 'No'], answer: 0 }),
  )
}

export function escapeCheck(rng: Rng): PracticeDef {
  return attempt(
    () => {
      const p: Placement = {}
      const wk = drop(rng, p, 'K')!
      if (!drop(rng, p, 'k', (s) => dist(s, wk) >= 3)) return null
      if (!aimAt(rng, p, pick(rng, ['r', 'b', 'q', 'n']), wk)) return null
      drop(rng, p, pick(rng, ['R', 'B', 'N']))
      if (rng() < 0.5) drop(rng, p, pick(rng, ['r', 'b', 'n']))
      const c = playable(p)
      if (!c || !c.inCheck()) return null
      const moves = c.moves({ verbose: true })
      if (moves.length < 1 || moves.length > 5) return null
      const how = [
        moves.some((m) => m.piece === 'k' && !m.captured) && 'move the king',
        moves.some((m) => m.piece !== 'k' && !m.captured) && 'block',
        moves.some((m) => m.captured) && 'capture',
      ].filter(Boolean) as string[]
      return {
        type: 'move',
        fen: c.fen(),
        text: 'White is in check. Get out of it. There are only ever three ways: move the king, block the check, or capture the checking piece.',
        solution: moves.map((m) => m.san),
        explain: `${moves.length === 1 ? 'The only legal move here is' : `There are ${moves.length} legal moves here:`} ${join(moves.map((m) => m.san))}. That is every way to ${join(how)} in this position.`,
      } satisfies PracticeDef
    },
    () => ({ type: 'move', fen: 'R5k1/5ppp/8/8/8/8/3r4/6K1 b - - 0 1', text: 'You are in check. Get out of it.', solution: ['Rd8'] }),
  )
}

/* ---------- notation and values ---------- */

/** A position a few moves into a well-known opening, as the moves that reach it. */
function openingPosition(rng: Rng): { prefix: string[]; chess: Chess } {
  const all = pick(rng, openings).moves.trim().split(/\s+/)
  const prefix = all.slice(0, int(rng, 2, all.length - 1))
  const chess = new Chess()
  for (const san of prefix) chess.move(san)
  return { prefix, chess }
}

/** A legal move, chosen so that knights, bishops, pawns, castling and the rest all come up about equally often. */
function variedMove(rng: Rng, chess: Chess): string | null {
  const groups = new Map<string, string[]>()
  for (const san of chess.moves()) {
    if (san.endsWith('#')) continue
    const key = /^[NBRQKO]/.test(san) ? san[0] : 'pawn'
    groups.set(key, [...(groups.get(key) ?? []), san])
  }
  return groups.size ? pick(rng, pick(rng, [...groups.values()])) : null
}

export function describeSan(san: string): string {
  const clean = san.replace(/[+#]/g, '')
  const check = san.includes('+') ? ' The + at the end means check.' : ''
  if (clean === 'O-O') return 'O-O is castling on the king\'s side: the king goes two squares towards the rook, and the rook hops over it.' + check
  if (clean === 'O-O-O') return 'O-O-O is castling on the queen\'s side, the long way.' + check
  const dest = clean.match(/[a-h][1-8]/g)!.pop()!
  const takes = clean.includes('x')
  if (!/^[NBRQK]/.test(clean)) {
    return (takes ? `A pawn capture starts with the file the pawn comes from: the ${clean[0]}-pawn takes (x) on ${dest}.` : `No capital letter means a pawn: it moves to ${dest}.`) + check
  }
  const name = pieceName(clean[0])
  const extra = clean.replace('x', '').length === 4 ? ` The extra "${clean[1]}" says which ${name}, because two of them could go there.` : ''
  return `${clean[0]} is the ${name}${takes ? ', x means it captures' : ''}, and ${dest} is the square it lands on.${extra}${check}`
}

export function playTheMove(rng: Rng): PracticeDef {
  return attempt(
    () => {
      const { prefix, chess } = openingPosition(rng)
      const san = variedMove(rng, chess)
      if (!san) return null
      return {
        type: 'move',
        moves: prefix.join(' '),
        text: `Notation drill (not opening advice). Play **${san}**.`,
        solution: [san],
        explain: describeSan(san),
      } satisfies PracticeDef
    },
    () => ({ type: 'move', moves: 'e4 e5', text: 'Notation drill. Play **Nf3**.', solution: ['Nf3'] }),
  )
}

export function nameTheMove(rng: Rng): PracticeDef {
  return attempt(
    () => {
      const { prefix, chess } = openingPosition(rng)
      const san = variedMove(rng, chess)
      if (!san) return null
      const dest = san.match(/[a-h][1-8]/g)?.pop()
      const others = chess.moves().filter((m) => m !== san)
      // Wrong answers that share the piece or the square, since those are the ones a learner mixes up.
      const close = shuffled(others.filter((m) => m[0] === san[0] || (dest && m.includes(dest))), rng)
      const options = shuffled([san, ...new Set([...close, ...shuffled(others, rng)])].slice(0, 4), rng)
      if (options.length < 3) return null
      return {
        type: 'choice',
        moves: [...prefix, san].join(' '),
        text: 'The highlighted move was just played. How is it written?',
        options,
        answer: options.indexOf(san),
        explain: describeSan(san),
      } satisfies PracticeDef
    },
    () => ({ type: 'choice', moves: 'e4 e5 Nf3', text: 'The highlighted move was just played. How is it written?', options: ['Nf3', 'Nh3', 'f3'], answer: 0 }),
  )
}

const BASKETS: [string, string][] = [
  ['a pawn', 'p'], ['two pawns', 'pp'], ['three pawns', 'ppp'], ['a knight', 'n'], ['a bishop', 'b'], ['a rook', 'r'], ['a queen', 'q'],
  ['a bishop and a knight', 'bn'], ['two bishops', 'bb'], ['a rook and a pawn', 'rp'], ['a rook and two pawns', 'rpp'], ['a knight and two pawns', 'npp'],
  ['a bishop and two pawns', 'bpp'], ['two rooks', 'rr'], ['a rook and a knight', 'rn'], ['a rook and a bishop', 'rb'], ['two knights', 'nn'], ['three knights', 'nnn'],
]
const worth = (pieces: string) => [...pieces].reduce((n, ch) => n + VALUES[ch], 0)
const cap = (s: string) => s[0].toUpperCase() + s.slice(1)

export function whichIsWorthMore(rng: Rng): PracticeDef {
  const [a, b] = shuffled(BASKETS, rng)
  const [va, vb] = [worth(a[1]), worth(b[1])]
  return {
    type: 'choice',
    text: 'Counting points, which is worth more?',
    options: [cap(a[0]), cap(b[0]), 'They are worth the same'],
    answer: va > vb ? 0 : vb > va ? 1 : 2,
    explain: `${cap(a[0])} is ${plural(va, 'point')} and ${b[0]} is ${plural(vb, 'point')}. Pawn 1, knight 3, bishop 3, rook 5, queen 9.`,
  }
}

export function howManyPoints(rng: Rng): PracticeDef {
  const [name, pieces] = pick(rng, BASKETS.filter(([, p]) => p.length > 1))
  const v = worth(pieces)
  const options = shuffled([v, v + 1, v - 1, v + 2].filter((n) => n > 0), rng).map(String)
  return {
    type: 'choice',
    text: `How many points is ${name} worth altogether?`,
    options,
    answer: options.indexOf(String(v)),
    explain: `${[...pieces].map((ch) => VALUES[ch]).join(' + ')} = ${v}. Pawn 1, knight 3, bishop 3, rook 5, queen 9.`,
  }
}


