import { Chess, type Move, type Square } from 'chess.js'
import { type Placement, VALUES, attempt, dist, drop, fr, int, isWhite, join, onBoard, pick, pieceName, playable, reach, sq, toFen } from './kit'
import type { PracticeDef } from './pools'
import type { Rng } from './random'

const after = (c: Chess, m: Move | string) => {
  const t = new Chess(c.fen())
  t.move(m)
  return t
}
const blackPieces = (p: Placement) => Object.keys(p).filter((s) => !isWhite(p[s]) && p[s] !== 'k')
const whitePieces = (p: Placement) => Object.keys(p).filter((s) => isWhite(p[s]) && p[s] !== 'K')
const kings = (rng: Rng, p: Placement) => {
  const wk = drop(rng, p, 'K')!
  return drop(rng, p, 'k', (s) => dist(s, wk) >= 3)
}

/** Captures of a piece worth more than the capturer, or of one that cannot be taken back. */
function winsMaterial(c: Chess, x: Move): boolean {
  if (!x.captured) return false
  if (x.piece !== 'k' && VALUES[x.captured] > VALUES[x.piece]) return true
  const t = after(c, x)
  return !t.moves({ verbose: true }).some((r) => r.to === x.to)
}

/** After `m`, whatever the opponent replies, a follow-up from `from` (the piece that moved) still wins material. */
function stillWins(c: Chess, m: Move, from: string[] = [m.to]): boolean {
  const t = after(c, m)
  const replies = t.moves({ verbose: true })
  return replies.length > 0 && replies.every((r) => {
    const u = after(t, r)
    return u.moves({ verbose: true }).some((x) => from.includes(x.from) && winsMaterial(u, x))
  })
}

/** No checks for either side apart from the answer: the position is about the one idea, with no counter-tactics. */
const quietFor = (c: Chess) => !c.moves().some((m) => m.includes('+'))

/* ---------- piece vision ---------- */

/** Click every black piece one white piece attacks, with blockers that hide some of them. */
export function attackedPieces(rng: Rng): PracticeDef {
  return attempt(
    () => {
      const p: Placement = {}
      if (!kings(rng, p)) return null
      const kind = pick(rng, ['R', 'B', 'Q', 'N'])
      const from = drop(rng, p, kind)
      if (!from) return null
      const open = reach(p, from).filter((s) => !p[s] && s[1] !== '1' && s[1] !== '8')
      for (let i = int(rng, 3, 5); i > 0; i--) {
        const s = rng() < 0.7 && open.length ? pick(rng, open) : null
        const ch = pick(rng, ['n', 'b', 'r', 'p', 'p', 'P'])
        if (s && !p[s]) p[s] = ch
        else drop(rng, p, ch)
      }
      const c = playable(p)
      if (!c || c.inCheck()) return null
      const answer = reach(p, from).filter((s) => p[s] && p[s] !== 'k')
      const unseen = blackPieces(p).length - answer.length
      if (answer.length < 1 || answer.length > 4 || unseen < 1) return null
      return {
        type: 'squares',
        fen: c.fen(),
        text: `Click every black piece the white ${pieceName(kind)} is attacking.`,
        answer,
        explain: `${answer.length === 1 ? 'Just one' : answer.length}: ${join(answer).replace(' or ', ' and ')}. The ${pieceName(kind)} sees along its lines until the first piece in the way${kind === 'N' ? ' (a knight jumps, so nothing blocks it, but it only sees its eight landing squares)' : ''}; the other black pieces are out of its sight.`,
      } satisfies PracticeDef
    },
    () => ({ type: 'squares', fen: '3n2k1/8/8/8/1p1R2p1/8/3b4/6K1 w - - 0 1', text: 'Click every black piece the white rook is attacking.', answer: ['d8', 'd2', 'b4', 'g4'] }),
  )
}

/** Exactly one black piece is attacked and undefended. Other attacked pieces are protected. */
export function hangingPiece(rng: Rng): PracticeDef {
  return attempt(
    () => {
      const p: Placement = {}
      if (!kings(rng, p)) return null
      for (const ch of [pick(rng, ['Q', 'R']), pick(rng, ['B', 'N', 'R'])]) drop(rng, p, ch)
      for (let i = int(rng, 4, 6); i > 0; i--) drop(rng, p, pick(rng, ['n', 'b', 'r', 'p', 'p', 'p']))
      for (let i = int(rng, 0, 2); i > 0; i--) drop(rng, p, 'P')
      const c = playable(p)
      if (!c || c.inCheck()) return null
      // Nothing of White's is under attack, so the only question is what to take.
      if (whitePieces(p).some((s) => c.isAttacked(s as Square, 'b'))) return null
      const attacked = blackPieces(p).filter((s) => c.isAttacked(s as Square, 'w'))
      const hanging = attacked.filter((s) => !c.isAttacked(s as Square, 'b'))
      if (hanging.length !== 1 || attacked.length < 2 || p[hanging[0]] === 'p') return null
      const takes = c.moves({ verbose: true }).filter((m) => m.to === hanging[0])
      if (!takes.length || takes.some((m) => whitePieces(p).some((s) => after(c, m).isAttacked((s === m.from ? m.to : s) as Square, 'b')))) return null
      // Nothing more forcing than the capture for White, and no counter-check for Black afterwards.
      if (c.moves().some((m) => m.includes('+')) || takes.some((m) => !quietFor(after(c, m)))) return null
      return {
        type: 'move',
        fen: c.fen(),
        text: 'One black piece is **hanging**: attacked, and defended by nothing. Find it and take it.',
        solution: takes.map((m) => m.san),
        explain: `${join(takes.map((m) => m.san))} wins the ${pieceName(p[hanging[0]])} for free. You attack ${attacked.length - 1 === 1 ? 'another black piece' : 'other black pieces'} too, but ${attacked.length - 1 === 1 ? 'it is' : 'they are'} protected, so taking there would only be a trade or worse.`,
      } satisfies PracticeDef
    },
    () => ({ type: 'move', fen: '5rk1/pp3ppp/5n2/8/1b6/8/PPP2PPP/4Q1K1 w - - 0 1', text: 'One black piece is **hanging**. Take it.', solution: ['Qxb4'] }),
  )
}

/* ---------- forks ---------- */

const JUMPS = [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]]
const jumpsFrom = (s: string) => {
  const [f, r] = fr(s)
  return JUMPS.map(([a, b]) => [f + a, r + b]).filter(([a, b]) => onBoard(a, b)).map(([a, b]) => sq(a, b))
}
const BIG = ['k', 'q', 'r']

export function knightFork(rng: Rng): PracticeDef {
  return attempt(
    () => {
      const p: Placement = {}
      const forkSq = sq(int(rng, 1, 6), int(rng, 1, 6))
      const around = jumpsFrom(forkSq).sort(() => rng() - 0.5)
      if (around.length < 3) return null
      const [t1, t2, start] = around
      const pair = pick(rng, [['k', 'q'], ['k', 'q'], ['k', 'r'], ['q', 'r'], ['r', 'r']])
      p[t1] = pair[0]
      p[t2] = pair[1]
      p[start] = 'N'
      if (!drop(rng, p, 'K', (s) => dist(s, t1) >= 3)) return null
      if (pair[0] !== 'k' && !drop(rng, p, 'k', (s) => Object.keys(p).every((o) => p[o] !== 'K' || dist(s, o) >= 3))) return null
      for (let i = int(rng, 1, 3); i > 0; i--) drop(rng, p, pick(rng, ['p', 'p', 'P', 'b']))
      const c = playable(p)
      if (!c || c.inCheck()) return null
      const moves = c.moves({ verbose: true })
      // No capture already on offer and nothing of White's hanging: the fork is the point.
      if (moves.some((m) => m.captured) || whitePieces(p).some((s) => c.isAttacked(s as Square, 'b'))) return null
      const forks = moves.filter((m) => {
        if (m.piece !== 'n') return false
        const t = after(c, m)
        if (t.isAttacked(m.to, 'b')) return false
        return jumpsFrom(m.to).filter((s) => p[s] && BIG.includes(p[s])).length >= 2
      })
      // The expensive check last, once there is exactly one candidate.
      if (forks.length !== 1 || !stillWins(c, forks[0])) return null
      const names = jumpsFrom(forks[0].to).filter((s) => p[s] && BIG.includes(p[s])).map((s) => pieceName(p[s]))
      const both = names[0] === names[1] ? `both ${names[0]}s` : `the ${names[0]} and the ${names[1]}`
      return {
        type: 'move',
        fen: c.fen(),
        text: 'Find the knight fork: one jump that attacks two valuable pieces at once, on a square where the knight cannot be taken.',
        solution: [forks[0].san],
        explain: `${forks[0].san} attacks ${both}. ${names.includes('king') ? 'Black has to answer the check, and then you take the other piece.' : 'Black can only move one of them out of the way.'}`,
      } satisfies PracticeDef
    },
    () => ({ type: 'move', fen: '4k3/8/8/3N3q/8/8/8/4K3 w - - 0 1', text: 'Find the knight fork.', solution: ['Nf6+'] }),
  )
}

export function pawnFork(rng: Rng): PracticeDef {
  return attempt(
    () => {
      // Both kings castled behind their pawns (White's rook guards the back rank), so the side being forked has no
      // easy check to wriggle out with. The fork itself happens on the queenside.
      const p: Placement = { g1: 'K', f1: 'R', f2: 'P', g2: 'P', h2: 'P', g8: 'k', f7: 'p', g7: 'p', h7: 'p' }
      const f = int(rng, 1, 4)
      const r = int(rng, 2, 3)
      p[sq(f, r)] = 'P'
      const pair = pick(rng, [['n', 'r'], ['r', 'n'], ['n', 'n'], ['r', 'r'], ['b', 'r'], ['n', 'b']])
      p[sq(f - 1, r + 2)] = pair[0]
      p[sq(f + 1, r + 2)] = pair[1]
      if (rng() < 0.7) p.f8 = 'r'
      for (let i = int(rng, 1, 3); i > 0; i--) drop(rng, p, pick(rng, ['p', 'P', 'b', 'N']), (s) => s[0] < 'f')
      const c = playable(p)
      if (!c || c.inCheck()) return null
      const moves = c.moves({ verbose: true })
      if (moves.some((m) => m.captured) || whitePieces(p).some((s) => c.isAttacked(s as Square, 'b'))) return null
      const forks = moves.filter((m) => {
        if (m.piece !== 'p') return false
        const [mf, mr] = fr(m.to)
        const hit = [-1, 1].map((d) => (onBoard(mf + d, mr + 1) ? p[sq(mf + d, mr + 1)] : '')).filter((ch) => ch && ['n', 'b', 'r', 'q'].includes(ch))
        return hit.length === 2 && !after(c, m).isAttacked(m.to, 'b')
      })
      if (forks.length !== 1 || !quietFor(after(c, forks[0])) || !stillWins(c, forks[0])) return null
      return {
        type: 'move',
        fen: c.fen(),
        text: 'Even a pawn can fork. Find the pawn move that attacks two pieces at once.',
        solution: [forks[0].san],
        explain: `${forks[0].san} attacks ${pair[0] === pair[1] ? `both ${pieceName(pair[0])}s` : `the ${pieceName(pair[0])} and the ${pieceName(pair[1])}`} at once. Each is worth far more than a pawn, and only one of them can run.`,
      } satisfies PracticeDef
    },
    () => ({ type: 'move', fen: '6k1/8/8/2n1r3/8/3P4/8/6K1 w - - 0 1', text: 'Find the pawn fork.', solution: ['d4'] }),
  )
}

/* ---------- pins and skewers ---------- */

const LINES: Record<string, number[][]> = { R: [[1, 0], [-1, 0], [0, 1], [0, -1]], B: [[1, 1], [1, -1], [-1, 1], [-1, -1]] }

/** King in front, something valuable behind it on the same line, and a white piece that can check along that line. */
export function skewer(rng: Rng): PracticeDef {
  return attempt(
    () => {
      const p: Placement = {}
      const kind = pick(rng, ['R', 'B'])
      const [df, dr] = pick(rng, LINES[kind])
      const bk = sq(int(rng, 0, 7), int(rng, 0, 7))
      const [kf, kr] = fr(bk)
      const gap = int(rng, 1, 2)
      if (!onBoard(kf + gap * df, kr + gap * dr)) return null
      const back = sq(kf + gap * df, kr + gap * dr)
      p[bk] = 'k'
      p[back] = kind === 'B' ? pick(rng, ['q', 'r']) : 'q'
      if (!drop(rng, p, 'K', (s) => dist(s, bk) >= 3)) return null
      if (!drop(rng, p, kind)) return null
      for (let i = int(rng, 0, 2); i > 0; i--) drop(rng, p, pick(rng, ['p', 'P']))
      const c = playable(p)
      if (!c || c.inCheck()) return null
      const moves = c.moves({ verbose: true })
      if (moves.some((m) => m.captured) || whitePieces(p).some((s) => c.isAttacked(s as Square, 'b'))) return null
      const wins = moves.filter((m) => {
        if (m.piece !== kind.toLowerCase() || !m.san.includes('+')) return false
        const t = after(c, m)
        const replies = t.moves({ verbose: true })
        // Every answer is a king move, and after each the checking piece takes what stood behind.
        return replies.length > 0 && replies.every((r) => r.piece === 'k' && !r.captured && after(t, r).moves({ verbose: true }).some((x) => x.from === m.to && x.to === back))
      })
      if (wins.length < 1 || wins.length > 2) return null
      const victim = pieceName(p[back])
      return {
        type: 'move',
        fen: c.fen(),
        text: `The black king and ${victim} stand on the same line. Skewer them: check the king, and when it steps aside, the ${victim} behind it is yours.`,
        solution: wins.map((m) => m.san),
        explain: `${join(wins.map((m) => m.san))} checks the king along the line it shares with the ${victim}. The king must move, and then the ${pieceName(kind)} takes the ${victim}.`,
      } satisfies PracticeDef
    },
    () => ({ type: 'move', fen: '3k4/8/8/3q4/8/8/8/R5K1 w - - 0 1', text: 'Skewer the king and queen.', solution: ['Rd1'] }),
  )
}

/** Find the black piece that cannot move without exposing its king. */
export function pinnedPiece(rng: Rng): PracticeDef {
  return attempt(
    () => {
      const p: Placement = {}
      const kind = pick(rng, ['R', 'B', 'Q'])
      const [df, dr] = pick(rng, kind === 'Q' ? [...LINES.R, ...LINES.B] : LINES[kind])
      const bk = sq(int(rng, 0, 7), int(rng, 0, 7))
      const [kf, kr] = fr(bk)
      const a = int(rng, 1, 2)
      const b = a + int(rng, 1, 3)
      if (!onBoard(kf + b * df, kr + b * dr)) return null
      const mid = sq(kf + a * df, kr + a * dr)
      const pinner = sq(kf + b * df, kr + b * dr)
      p[bk] = 'k'
      p[mid] = pick(rng, ['n', 'n', 'b', 'r'])
      p[pinner] = kind
      if (!drop(rng, p, 'K', (s) => dist(s, bk) >= 3)) return null
      for (let i = int(rng, 2, 4); i > 0; i--) drop(rng, p, pick(rng, ['n', 'b', 'r', 'p', 'p', 'P']))
      const c = playable(p)
      if (!c || c.inCheck()) return null
      const pinned = blackPieces(p).filter((s) => {
        const q = { ...p }
        delete q[s]
        try {
          return new Chess(toFen(q, 'b')).inCheck()
        } catch {
          return false
        }
      })
      if (pinned.length !== 1 || pinned[0] !== mid || blackPieces(p).length < 3) return null
      return {
        type: 'squares',
        fen: c.fen(),
        text: 'One black piece is **pinned to its king**: if it moved off the line, the king would be in check. Click it.',
        answer: [mid],
        explain: `The ${pieceName(p[mid])} on ${mid} stands between the white ${pieceName(kind)} on ${pinner} and its own king on ${bk}. It is stuck on that line, which makes it a target: attack it again and it cannot run away.`,
      } satisfies PracticeDef
    },
    () => ({ type: 'squares', fen: '4k3/8/4n3/8/8/8/8/4R1K1 w - - 0 1', text: 'One black piece is pinned to its king. Click it.', answer: ['e6'] }),
  )
}



/* ---------- discovered attacks ---------- */

/** A white piece stands between a white rook, bishop or queen and the black king: moving it gives check. */
function discoverySetup(rng: Rng): { p: Placement; bk: string; blocker: string; slider: string } | null {
  const p: Placement = {}
  const kind = pick(rng, ['R', 'B', 'Q'])
  const [df, dr] = pick(rng, kind === 'Q' ? [...LINES.R, ...LINES.B] : LINES[kind])
  const bk = sq(int(rng, 0, 7), int(rng, 0, 7))
  const [kf, kr] = fr(bk)
  const a = int(rng, 1, 3)
  const b = a + int(rng, 1, 3)
  if (!onBoard(kf + b * df, kr + b * dr)) return null
  const blocker = sq(kf + a * df, kr + a * dr)
  const slider = sq(kf + b * df, kr + b * dr)
  p[bk] = 'k'
  p[blocker] = pick(rng, ['N', 'N', 'B', 'R'].filter((ch) => ch !== kind))
  p[slider] = kind
  // Nothing else on the line between them.
  for (let k = 1; k < b; k++) if (k !== a && p[sq(kf + k * df, kr + k * dr)]) return null
  if (!drop(rng, p, 'K', (s) => dist(s, bk) >= 3)) return null
  return { p, bk, blocker, slider }
}

export function discoveredCheck(rng: Rng): PracticeDef {
  return attempt(
    () => {
      const d = discoverySetup(rng)
      if (!d) return null
      const { p, blocker, slider } = d
      const q = drop(rng, p, 'q', (s) => dist(s, d.bk) >= 2)
      if (!q) return null
      for (let i = int(rng, 1, 3); i > 0; i--) drop(rng, p, pick(rng, ['p', 'p', 'n', 'b', 'P']))
      const c = playable(p)
      if (!c || c.inCheck()) return null
      const moves = c.moves({ verbose: true })
      // No mate on the board and no plain way to take the queen: the discovery has to be the point.
      if (moves.some((m) => m.san.endsWith('#'))) return null
      if (moves.some((m) => m.to === q && m.from !== blocker)) return null
      if (whitePieces(p).some((s) => s !== blocker && c.isAttacked(s as Square, 'b') && !c.isAttacked(s as Square, 'w'))) return null
      const wins = moves.filter((m) => {
        if (m.from !== blocker || !m.san.includes('+')) return false
        if (m.to === q) return true
        const t = after(c, m)
        // The piece that moves must not simply be lost: a discovery that gives back a piece is not the clean win.
        if (t.isAttacked(m.to as Square, 'b')) return false
        // Whatever Black does about the check, the queen falls, and not just for a queen in return.
        return t.moves({ verbose: true }).every((r) => {
          const u = after(t, r)
          return u.moves({ verbose: true }).some((x) => x.to === q && (x.from === m.to || x.from === slider) && winsMaterial(u, x))
        })
      })
      if (wins.length < 1 || wins.length > 2) return null
      const taker = pieceName(p[blocker])
      return {
        type: 'move',
        fen: c.fen(),
        text: `Your ${pieceName(p[slider])} on ${slider} is lined up with the black king, and only your own ${taker} is in the way. Move the ${taker} with **discovered check** so that the black queen is lost.`,
        solution: wins.map((m) => m.san),
        explain: `${join(wins.map((m) => m.san))}: the ${taker} steps aside and the ${pieceName(p[slider])} gives check. Black has to answer the check, and then the queen falls.`,
      } satisfies PracticeDef
    },
    () => ({ type: 'move', fen: '4k3/ppp2ppp/8/1q6/4N3/8/PPP2PPP/4R1K1 w - - 0 1', text: 'Discovered check that wins the queen.', solution: ['Nc3+', 'Nd6+'] }),
  )
}

/** Spot the piece that would uncover a check if it moved. */
export function spotDiscovery(rng: Rng): PracticeDef {
  return attempt(
    () => {
      const d = discoverySetup(rng)
      if (!d) return null
      const { p, blocker } = d
      // Mostly pawns, so the position looks like a game and not a pile of bishops.
      for (let i = int(rng, 2, 4); i > 0; i--) drop(rng, p, pick(rng, ['p', 'p', 'P', 'P', 'n', 'b']))
      const c = playable(p)
      if (!c || c.inCheck()) return null
      // Exactly one white piece shields the black king from a line piece.
      const shields = whitePieces(p).filter((s) => {
        const q = { ...p }
        delete q[s]
        try {
          return new Chess(toFen(q, 'b')).inCheck()
        } catch {
          return false
        }
      })
      if (shields.length !== 1 || shields[0] !== blocker) return null
      if (!c.moves({ verbose: true }).some((m) => m.from === blocker)) return null
      return {
        type: 'squares',
        fen: c.fen(),
        text: 'One of your pieces is hiding a check: if it moved, a white piece behind it would be checking the black king. Click it.',
        answer: [blocker],
        explain: `The ${pieceName(p[blocker])} on ${blocker}. Behind it, the ${pieceName(p[d.slider])} on ${d.slider} looks straight at the king on ${d.bk}. Wherever the ${pieceName(p[blocker])} goes, it gives a discovered check.`,
      } satisfies PracticeDef
    },
    () => ({ type: 'squares', fen: '4k3/8/8/8/4N3/8/8/4R1K1 w - - 0 1', text: 'Click the piece that hides a check.', answer: ['e4'] }),
  )
}
