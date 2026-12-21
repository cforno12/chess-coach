import { type Placement, attempt, dist, fr, int, join, pick, playable, sq } from './kit'
import type { PracticeDef } from './pools'
import { type Rng, shuffled } from './random'

/* ---------- king and pawn endings (chapter 13) ---------- */

/** A lone white pawn, the black king somewhere near, and the white king far out of the way. */
function race(rng: Rng): { p: Placement; pawn: string; bk: string; steps: number; promo: string } | null {
  const f = int(rng, 0, 7)
  const r = int(rng, 2, 5) // ranks 3-6 (index 2-5)
  const pawn = sq(f, r)
  const promo = sq(f, 7)
  const steps = 7 - r
  const p: Placement = { [pawn]: 'P' }
  const bk = sq(int(rng, 0, 7), int(rng, 3, 7))
  if (bk === pawn || dist(bk, pawn) < 2 || fr(bk)[0] === f) return null
  p[bk] = 'k'
  // The white king sits in a far corner, nowhere near the race.
  const wk = pick(rng, ['a1', 'h1', 'a2', 'h2'].filter((s) => dist(s, pawn) >= 5 && dist(s, bk) >= 5))
  if (!wk) return null
  p[wk] = 'K'
  return { p, pawn, bk, steps, promo }
}

export function squareCorners(rng: Rng): PracticeDef {
  return attempt(
    () => {
      const g = race(rng)
      if (!g) return null
      const [f, r] = fr(g.pawn)
      // The square stretches towards the black king's side of the board, if it fits there.
      const towards = fr(g.bk)[0] >= f ? 1 : -1
      const dir = f + towards * g.steps >= 0 && f + towards * g.steps <= 7 ? towards : -towards
      const f2 = f + dir * g.steps
      if (f2 < 0 || f2 > 7) return null
      const answer = [g.pawn, sq(f, 7), sq(f2, r), sq(f2, 7)]
      const c = playable(g.p)
      if (!c) return null
      return {
        type: 'squares',
        fen: c.fen(),
        text: `The pawn on ${g.pawn} is ${g.steps} steps from promotion. Click the four corners of its **square**, on the side where the black king is.`,
        answer,
        explain: `A square ${g.steps} by ${g.steps}: from the pawn up to its promotion square, and the same distance sideways. If the defending king can step inside it, it catches the pawn.`,
      } satisfies PracticeDef
    },
    () => ({ type: 'squares', fen: '8/8/8/8/P4k2/8/8/7K w - - 0 1', text: 'Click the four corners of the pawn\'s square.', answer: ['a4', 'a8', 'e4', 'e8'] }),
  )
}

/** Pawn against king, white king far away: the rule of the square decides it. */
export function ruleOfSquare(rng: Rng): PracticeDef {
  return attempt(
    () => {
      const g = race(rng)
      if (!g) return null
      const want = rng() < 0.5
      const turn = rng() < 0.5 ? 'w' : 'b'
      const d = dist(g.bk, g.promo)
      // The king is inside the pawn's square when it is within `steps` of the promotion square (it only has to stand
      // next to that square when the pawn arrives, to take the new queen). With Black to move it may step in first.
      const reach = turn === 'b' ? g.steps + 1 : g.steps
      const catches = d <= reach
      // Stay away from cases a single square either way would flip, unless it is exactly on the edge of the square.
      if (Math.abs(d - reach) > 2 || catches !== want) return null
      const c = playable(g.p, turn)
      if (!c || c.inCheck()) return null
      return {
        type: 'choice',
        fen: c.fen(),
        text: `${turn === 'w' ? 'White' : 'Black'} to move. The white king is too far away to help. Does the pawn promote, or does the black king catch it?`,
        options: ['The pawn promotes', 'The king catches it'],
        answer: catches ? 1 : 0,
        explain: catches
          ? `The king catches it. ${turn === 'w' ? 'After the pawn moves, the' : 'The'} black king can step into the pawn's square, and from inside the square it always gets there in time.`
          : `The pawn promotes. ${turn === 'w' ? 'Once the pawn moves, its square shrinks and the' : 'The'} black king cannot step into it, so it is one move too slow.`,
      } satisfies PracticeDef
    },
    () => ({ type: 'choice', fen: '8/8/8/8/P4k2/8/8/7K w - - 0 1', text: 'White to move. Does the pawn promote?', options: ['The pawn promotes', 'The king catches it'], answer: 0 }),
  )
}

/** Kings facing each other with one square between: the side that does NOT have to move has the opposition. */
export function opposition(rng: Rng): PracticeDef {
  return attempt(
    () => {
      const vertical = rng() < 0.7
      const f = int(rng, 0, 7)
      const r = int(rng, 0, 5)
      const [a, b] = vertical ? [sq(f, r), sq(f, r + 2)] : [sq(Math.min(f, 5), int(rng, 0, 7)), '']
      const second = vertical ? b : sq(fr(a)[0] + 2, fr(a)[1])
      const [wk, bk] = rng() < 0.75 ? [a, second] : [second, a]
      const p: Placement = { [wk]: 'K', [bk]: 'k' }
      // Sometimes a pawn, to make it look like a real ending.
      if (rng() < 0.6) {
        const s = sq(int(rng, 0, 7), int(rng, 1, 5))
        if (!p[s] && dist(s, bk) >= 2 && dist(s, wk) >= 1) p[s] = 'P'
      }
      const turn = rng() < 0.5 ? 'w' : 'b'
      const c = playable(p, turn)
      if (!c || c.inCheck()) return null
      const has = turn === 'w' ? 'Black' : 'White'
      return {
        type: 'choice',
        fen: c.fen(),
        text: `${turn === 'w' ? 'White' : 'Black'} to move. The kings stand face to face with one square between them. Who **has the opposition**?`,
        options: ['White', 'Black'],
        answer: has === 'White' ? 0 : 1,
        explain: `${has}. Whoever has to move must give way, so the side that is **not** to move has the opposition.`,
      } satisfies PracticeDef
    },
    () => ({ type: 'choice', fen: '4k3/8/4K3/4P3/8/8/8/8 b - - 0 1', text: 'Black to move. Who has the opposition?', options: ['White', 'Black'], answer: 0 }),
  )
}

/* ---------- pawn structure (chapter 15) ---------- */

/**
 * A believable pawn structure: White's pawns on ranks 2-4 and Black's on 5-7, so they never pass each other, at most
 * one pawn per file and side, plus a doubled pair for White when asked.
 */
function structure(rng: Rng, doubled = false): { p: Placement; white: string[]; black: string[] } {
  const p: Placement = { e1: 'K', e8: 'k' }
  const white: string[] = []
  const black: string[] = []
  const put = (s: string, ch: string, list: string[]) => {
    if (p[s]) return false
    p[s] = ch
    list.push(s)
    return true
  }
  for (const f of shuffled([0, 1, 2, 3, 4, 5, 6, 7], rng).slice(0, int(rng, 4, 6))) put(sq(f, rng() < 0.6 ? 1 : int(rng, 2, 3)), 'P', white)
  for (const f of shuffled([0, 1, 2, 3, 4, 5, 6, 7], rng).slice(0, int(rng, 4, 6))) put(sq(f, rng() < 0.6 ? 6 : int(rng, 4, 5)), 'p', black)
  if (doubled) {
    const base = pick(rng, white)
    const f = fileOf(base)
    const other = rankOf(base) === 1 ? 2 : rankOf(base) - 1
    put(sq(f, other), 'P', white)
  }
  return { p, white, black }
}

const fileOf = (s: string) => fr(s)[0]
const rankOf = (s: string) => fr(s)[1]

export function isolatedPawns(rng: Rng): PracticeDef {
  return attempt(
    () => {
      const { p, white } = structure(rng)
      const answer = white.filter((s) => !white.some((o) => Math.abs(fileOf(o) - fileOf(s)) === 1))
      if (answer.length < 1 || answer.length > 3) return null
      const c = playable(p)
      if (!c || c.inCheck() || c.isGameOver()) return null
      return {
        type: 'squares',
        fen: c.fen(),
        text: 'Click every **isolated** white pawn: a pawn with no white pawn on either neighbouring file.',
        answer,
        explain: `${join(answer).replace(' or ', ' and ')}. No pawn can ever protect ${answer.length === 1 ? 'it' : 'them'}, so ${answer.length === 1 ? 'it needs' : 'they need'} pieces to guard ${answer.length === 1 ? 'it' : 'them'}, and the square in front is a fine outpost for the opponent.`,
      } satisfies PracticeDef
    },
    () => ({ type: 'squares', fen: '4k3/pp3ppp/4p3/8/3P4/8/PP4PP/4K3 w - - 0 1', text: 'Click every isolated white pawn.', answer: ['d4'] }),
  )
}

export function doubledPawns(rng: Rng): PracticeDef {
  return attempt(
    () => {
      const { p, white } = structure(rng, true)
      const answer = white.filter((s) => white.some((o) => o !== s && fileOf(o) === fileOf(s)))
      if (answer.length < 2) return null
      const c = playable(p)
      if (!c || c.inCheck() || c.isGameOver()) return null
      return {
        type: 'squares',
        fen: c.fen(),
        text: 'Click every white pawn that is **doubled**: two or more white pawns on the same file.',
        answer,
        explain: `${join(answer).replace(' or ', ' and ')}. Doubled pawns cannot protect each other, and the one in front blocks the one behind.`,
      } satisfies PracticeDef
    },
    () => ({ type: 'squares', fen: '4k3/ppp2ppp/8/8/8/2P5/P1P2PPP/4K3 w - - 0 1', text: 'Click White\'s doubled pawns.', answer: ['c2', 'c3'] }),
  )
}

export function passedPawns(rng: Rng): PracticeDef {
  return attempt(
    () => {
      const { p, white, black } = structure(rng)
      const forWhite = rng() < 0.6
      const mine = forWhite ? white : black
      const theirs = forWhite ? black : white
      const ahead = (s: string, o: string) => (forWhite ? rankOf(o) > rankOf(s) : rankOf(o) < rankOf(s))
      const answer = mine.filter((s) => !theirs.some((o) => Math.abs(fileOf(o) - fileOf(s)) <= 1 && ahead(s, o)))
      if (answer.length < 1 || answer.length > 2) return null
      const c = playable(p)
      if (!c || c.inCheck() || c.isGameOver()) return null
      const who = forWhite ? 'White' : 'Black'
      return {
        type: 'squares',
        fen: c.fen(),
        text: `Click every **passed** pawn ${who} has: no enemy pawn in front of it, on its own file or the files beside it.`,
        answer,
        explain: `${join(answer).replace(' or ', ' and ')}. Only pieces can stop ${answer.length === 1 ? 'it' : 'them'} now. A passed pawn grows stronger the further it advances and the fewer pieces are left.`,
      } satisfies PracticeDef
    },
    () => ({ type: 'squares', fen: '4k3/5ppp/8/P7/8/8/5PPP/4K3 w - - 0 1', text: 'Click White\'s passed pawn.', answer: ['a5'] }),
  )
}
