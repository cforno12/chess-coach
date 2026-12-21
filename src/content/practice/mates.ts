import { Chess } from 'chess.js'
import { ALL, type Placement, attempt, dist, drop, flipColours, int, join, mirror, pick, pieceName, playable, reach, sq } from './kit'
import type { PracticeDef } from './pools'
import type { Rng } from './random'

const EDGE = ALL.filter((s) => 'ah'.includes(s[0]) || '18'.includes(s[1]))

/** Shows a White-to-move position as it is, mirrored, or with colours swapped, so a pattern never looks the same twice. */
function vary(rng: Rng, p: Placement, allowFlip = true): Chess | null {
  let q = rng() < 0.5 ? mirror(p) : p
  const flip = allowFlip && rng() < 0.4
  if (flip) q = flipColours(q)
  return playable(q, flip ? 'b' : 'w')
}

function mateStep(c: Chess | null, explain: (mates: string[]) => string, maxMates = 2, text = 'Checkmate in one move.'): PracticeDef | null {
  if (!c || c.inCheck()) return null
  const mates = c.moves().filter((m) => m.endsWith('#'))
  if (mates.length < 1 || mates.length > maxMates) return null
  return { type: 'move', fen: c.fen(), text, solution: mates, mate: true, explain: explain(mates) }
}

const FALLBACK: PracticeDef = { type: 'move', fen: '7k/8/6K1/8/8/8/8/5Q2 w - - 0 1', text: 'Checkmate in one move.', solution: ['Qf8#'], mate: true }
const either = (mates: string[]) => (mates.length > 1 ? `${join(mates).replace(' or ', ' and ')} are ${mates.length === 2 ? 'both' : 'all'} checkmate` : `${mates[0]} is checkmate`)

/** King plus the given pieces against a lone king near the edge. */
function bare(rng: Rng, pieces: string[]): Placement | null {
  const p: Placement = {}
  const bk = rng() < 0.85 ? pick(rng, EDGE) : pick(rng, ALL)
  p[bk] = 'k'
  const near = ALL.filter((s) => dist(s, bk) === 2)
  const wk = rng() < 0.7 ? pick(rng, near) : drop(rng, p, 'K', (s) => dist(s, bk) >= 2)
  if (!wk) return null
  p[wk] = 'K'
  for (const ch of pieces) if (!drop(rng, p, ch, (s) => dist(s, bk) >= 2)) return null
  return p
}

export function bareMate(rng: Rng, pieces: string[]): PracticeDef {
  return attempt(() => {
    const p = bare(rng, pieces)
    return p && mateStep(vary(rng, p), (m) => `${either(m)}: the king is in check, every square next to it is covered, and the checking piece can be neither blocked nor captured.`)
  }, () => FALLBACK)
}

/** A queen move mates, and another queen move would be stalemate: the classic way to throw away a won game. */
export function mateNotStalemate(rng: Rng): PracticeDef {
  return attempt(() => {
    const p: Placement = {}
    const bk = pick(rng, rng() < 0.6 ? ['a8', 'h8', 'a1', 'h1'] : EDGE)
    p[bk] = 'k'
    p[pick(rng, ALL.filter((s) => dist(s, bk) === 2))] = 'K'
    if (!drop(rng, p, 'Q', (s) => dist(s, bk) >= 2)) return null
    const c = playable(p)
    const step = mateStep(c, () => '', 2, 'Careful. One move here is checkmate, and another is stalemate, which throws the win away. Play the checkmate.')
    if (!c || !step || step.type !== 'move') return null
    const traps = c.moves({ verbose: true }).filter((m) => m.piece === 'q' && !m.san.includes('+')).filter((m) => {
      const t = new Chess(c.fen())
      t.move(m)
      return t.isStalemate()
    })
    if (!traps.length) return null
    const names = traps.slice(0, 3).map((m) => m.san)
    return { ...step, explain: `${either(step.solution)}. But ${join(names)} would be stalemate: the king would not be in check and would have no move, and the game would be a draw.` }
  }, () => FALLBACK)
}

const castledBlack = (): Placement => ({ g8: 'k', f7: 'p', g7: 'p', h7: 'p' })
const castledWhite = (p: Placement) => {
  for (const [s, ch] of [['g1', 'K'], ['f2', 'P'], ['g2', 'P'], ['h2', 'P']]) if (!p[s]) p[s] = ch
}
/** Black pieces scattered where they do not matter, so the board looks like a game. */
function scatter(rng: Rng, p: Placement, n: number) {
  for (let i = 0; i < n; i++) drop(rng, p, pick(rng, ['q', 'r', 'n', 'b', 'p', 'p']), (s) => s[1] !== '8' && s[1] !== '1' && s[0] < 'f')
}

/** The king is shut in behind its own pawns. With `hatch`, one pawn has moved but a bishop covers the escape square. */
export function backRank(rng: Rng, piece: 'R' | 'Q', hatch = false): PracticeDef {
  return attempt(() => {
    const p = castledBlack()
    let cover = ''
    if (hatch) {
      const which = rng() < 0.5
      delete p[which ? 'g7' : 'h7']
      p[which ? 'g6' : 'h6'] = 'p'
      cover = pick(rng, which ? ['f6', 'h6'] : ['d3', 'c2', 'b1', 'e4'])
      p[cover] = 'B'
    }
    const from = sq(int(rng, 0, 4), int(rng, 0, 5))
    if (p[from]) return null
    p[from] = piece
    castledWhite(p)
    scatter(rng, p, int(rng, 1, 3))
    const c = vary(rng, p)
    const step = mateStep(c, (m) =>
      hatch
        ? `${either(m)}. Black made an escape square, but your bishop covers it, so the back rank is still fatal.`
        : `${either(m)}. The king is shut in behind its own pawns, nothing can block on the back rank, and nothing can take the ${pieceName(piece)}. That is a back-rank mate.`,
    )
    if (!step || step.type !== 'move') return null
    // Only the back-rank idea, not some accidental other mate.
    return step.solution.every((m) => /[18]#$/.test(m)) ? step : null
  }, () => FALLBACK)
}

export function smothered(rng: Rng): PracticeDef {
  return attempt(() => {
    const p: Placement = { h8: 'k', g8: 'r', g7: 'p', h7: 'p' }
    p[pick(rng, ['d6', 'd8', 'e5', 'g5', 'h6'])] = 'N'
    castledWhite(p)
    scatter(rng, p, int(rng, 1, 3))
    const step = mateStep(vary(rng, p), (m) => `${either(m)}. A knight's check cannot be blocked, the king's own pieces fill every escape square, and nothing can take the knight. That is a smothered mate.`, 1)
    return step && step.type === 'move' && step.solution[0].startsWith('N') ? step : null
  }, () => FALLBACK)
}

/** The queen lands next to the king on a square another piece protects. */
export function queenWithHelper(rng: Rng, helper: 'B' | 'N' | 'R'): PracticeDef {
  return attempt(() => {
    const p = castledBlack()
    if (rng() < 0.7) p.f8 = 'r'
    const target = helper === 'N' ? 'h7' : pick(rng, ['g7', 'h7'])
    const aims = (ch: string) => ALL.filter((s) => !p[s] && s[1] !== '8' && s[1] !== '7' && reach({ ...p, [s]: ch }, s).includes(target))
    const hs = pick(rng, aims(helper))
    if (!hs) return null
    p[hs] = helper
    const qs = pick(rng, aims('Q'))
    if (!qs) return null
    p[qs] = 'Q'
    castledWhite(p)
    scatter(rng, p, int(rng, 0, 2))
    const step = mateStep(vary(rng, p), (m) => `${either(m)}. The queen lands right next to the king, and he cannot take her because the ${pieceName(helper)} protects her. Two pieces aimed at one square beside the king is a mating signal.`)
    return step && step.type === 'move' && step.solution.every((m) => m.startsWith('Qx')) ? step : null
  }, () => FALLBACK)
}

/** Queen and rook doubled on an open file next to the king. */
export function fileBattery(rng: Rng): PracticeDef {
  return attempt(() => {
    const p: Placement = { g8: 'k', f7: 'p', g7: 'p' }
    if (rng() < 0.6) p.f8 = 'r'
    const [a, b] = [int(rng, 0, 4), int(rng, 0, 4)]
    if (a === b) return null
    p[sq(7, a)] = 'Q'
    p[sq(7, b)] = 'R'
    for (const [s, ch] of [['g1', 'K'], ['f2', 'P'], ['g2', 'P']]) if (!p[s]) p[s] = ch
    scatter(rng, p, int(rng, 0, 2))
    return mateStep(vary(rng, p), (m) => `${either(m)}. Queen and rook on the same open file make a battery: the one in front gives the check and the one behind protects it.`, 3)
  }, () => FALLBACK)
}

/* ---------- free-play mating drills against the running king ---------- */

function drill(rng: Rng, pieces: string[], edge: boolean, maxMoves: number, text: string, hint: string): PracticeDef {
  return attempt(
    () => {
      const p: Placement = {}
      const bk = edge ? pick(rng, EDGE) : sq(int(rng, 2, 5), int(rng, 2, 5))
      p[bk] = 'k'
      if (!drop(rng, p, 'K', (s) => (edge ? dist(s, bk) >= 2 && dist(s, bk) <= 3 : dist(s, bk) >= 3))) return null
      for (const ch of pieces) if (!drop(rng, p, ch, (s) => dist(s, bk) >= 2)) return null
      const c = playable(p)
      // No mate already on the board: there has to be something to do.
      if (!c || c.isGameOver() || c.moves().some((m) => m.endsWith('#'))) return null
      return { type: 'drill', fen: c.fen(), text: text.replace('{n}', String(maxMoves)), maxMoves, hint } satisfies PracticeDef
    },
    () => ({ type: 'drill', fen: '8/8/8/4k3/8/8/R7/1R5K w - - 0 1', text: 'Checkmate the king with your two rooks.', maxMoves: 12, hint }),
  )
}

export const ladderDrill = (rng: Rng, withQueen = false) =>
  drill(
    rng,
    withQueen ? ['Q', 'R'] : ['R', 'R'],
    false,
    withQueen ? 10 : 12,
    withQueen ? 'A new ladder, this time with a queen and a rook. Checkmate the king within {n} of your own moves.' : 'A new ladder. Checkmate the king with your two rooks within {n} of your own moves.',
    'One piece fences off a line, the other checks on the next one. If the king comes close, slide your pieces far away along the same line. Watch for stalemate with the queen.',
  )

export const queenDrill = (rng: Rng, edge: boolean) =>
  drill(
    rng,
    ['Q'],
    edge,
    edge ? 12 : 22,
    edge ? 'The king is already on the edge. Trap it there with the queen, walk your king up, and mate within {n} moves. Do not stalemate.' : 'King and queen from scratch. Box the king in, stop before stalemate, bring your king, and mate within {n} moves.',
    'Queen a knight\'s move away from the king, copy his moves until he is on the edge, then leave the queen alone and walk your king up.',
  )

export const rookDrill = (rng: Rng, edge: boolean) =>
  drill(
    rng,
    ['R'],
    edge,
    edge ? 18 : 40,
    edge ? 'The king is already on the edge. Keep it there with the rook, bring your king opposite his, and mate within {n} moves.' : 'King and rook from scratch. Fence the king in, follow with your king, check when the kings face each other, and mate within {n} moves.',
    'The rook cuts off a line. Your king stays a knight\'s move from his. Make a waiting move with the rook if you need to, and check when the kings face each other.',
  )

/* ---------- checkmate, stalemate or neither ---------- */

export function mateOrStalemate(rng: Rng): PracticeDef {
  const want = pick(rng, ['mate', 'stale', 'stale', 'on', 'on'] as const)
  return attempt(
    () => {
      const p: Placement = {}
      const bk = rng() < 0.6 ? pick(rng, ['a8', 'h8', 'a1', 'h1']) : pick(rng, EDGE)
      p[bk] = 'k'
      const piece = pick(rng, ['Q', 'Q', 'R'])
      if (!drop(rng, p, 'K', (s) => dist(s, bk) >= 2 && dist(s, bk) <= 3)) return null
      if (!drop(rng, p, piece, (s) => dist(s, bk) >= 1 && dist(s, bk) <= 3)) return null
      // Sometimes Black also has a pawn: blocked (it changes nothing) or free (then it is never stalemate).
      const x = rng()
      let pawn = ''
      if (x < 0.45) {
        const s = drop(rng, p, 'p', (t) => dist(t, bk) >= 2)
        if (!s) return null
        pawn = s
        if (x < 0.25) {
          const front = `${s[0]}${Number(s[1]) - 1}`
          if (p[front]) return null
          p[front] = 'P'
        }
      }
      const c = playable(p, 'b')
      if (!c) return null
      const got = c.isCheckmate() ? 'mate' : c.isStalemate() ? 'stale' : 'on'
      if (got !== want) return null
      const moves = c.moves()
      const pawnMoves = moves.filter((m) => /^[a-h]/.test(m))
      const explain =
        got === 'mate'
          ? 'Checkmate. The king is in check, it has no safe square, and the check cannot be blocked or captured.'
          : got === 'stale'
            ? `Stalemate. The king is **not** in check, yet Black has no legal move${pawn ? ', because the pawn is blocked too' : ''}. The game is a draw.`
            : c.inCheck()
              ? `The game goes on. Black is in check but can still play ${join(moves.slice(0, 3))}.`
              : pawnMoves.length && pawnMoves.length === moves.length
                ? `The game goes on. The king has no move, but the pawn does (${pawnMoves[0]}), so it is not stalemate. Stalemate means no legal move with any piece.`
                : `The game goes on. Black is not in check and still has a legal move: ${join(moves.slice(0, 3))}.`
      return {
        type: 'choice',
        fen: c.fen(),
        text: 'It is **Black\'s turn**. What is the result?',
        options: ['Checkmate', 'Stalemate (a draw)', 'The game goes on'],
        answer: got === 'mate' ? 0 : got === 'stale' ? 1 : 2,
        explain,
      } satisfies PracticeDef
    },
    () => ({ type: 'choice', fen: '7k/5Q2/6K1/8/8/8/8/8 b - - 0 1', text: 'It is **Black\'s turn**. What is the result?', options: ['Checkmate', 'Stalemate (a draw)', 'The game goes on'], answer: 1 }),
  )
}
