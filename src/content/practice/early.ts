import { Chess, type Move } from 'chess.js'
import { VALUES, attempt, join, pick } from './kit'
import type { PracticeDef } from './pools'
import { type Rng, shuffled } from './random'

/** Plays the moves in order; null if any is illegal or a check or capture slips in before the end. */
function playOut(moves: string[], quietUntil = moves.length): Chess | null {
  const c = new Chess()
  for (const [i, san] of moves.entries()) {
    let m: Move
    try {
      m = c.move(san)
    } catch {
      return null
    }
    if (i < quietUntil && (m.captured || c.inCheck())) return null
  }
  return c
}

/** Alternates two move lists into one game, White first. */
const interleave = (white: string[], black: string[]) => white.flatMap((w, i) => (black[i] !== undefined ? [w, black[i]] : [w]))

const NAIVE_BLACK = ['Nc6', 'a6', 'h6', 'd6', 'Nf6', 'b6', 'a5', 'Na6', 'Bc5', 'Be7', 'Nh6', 'Qe7', 'g6']
const NAIVE_WHITE = ['a3', 'h3', 'Nc3', 'd3', 'b3', 'Nf3', 'g3', 'a4', 'Nh3', 'c3']

type Pattern = 'scholar' | 'scholar-black' | 'fool' | 'fool-white'

function fastGame(rng: Rng, pattern: Pattern): string[] {
  if (pattern === 'scholar') {
    const q = pick(rng, ['Qh5', 'Qf3'])
    return interleave(['e4', ...shuffled(['Bc4', q], rng)], ['e5', ...shuffled(NAIVE_BLACK, rng).slice(0, 2)])
  }
  if (pattern === 'scholar-black') {
    const q = pick(rng, ['Qh4', 'Qf6'])
    // White needs one move more than Black, so that it is Black's turn at the end.
    return interleave(shuffled(NAIVE_WHITE, rng).slice(0, 4), ['e5', ...shuffled(['Bc5', q], rng)])
  }
  if (pattern === 'fool') {
    const w = shuffled([pick(rng, ['f3', 'f4']), 'g4'], rng)
    if (rng() < 0.5) w.unshift(pick(rng, ['a3', 'h3', 'Nc3', 'b3', 'a4']))
    return interleave(w, [pick(rng, ['e5', 'e6']), ...shuffled(['a6', 'h6', 'Nc6', 'b6', 'a5'], rng)].slice(0, w.length - 1))
  }
  const b = shuffled([pick(rng, ['f6', 'f5']), 'g5'], rng)
  if (rng() < 0.5) b.unshift(pick(rng, ['a6', 'h6', 'Nc6', 'b6', 'a5']))
  // As many White moves as Black ones, so that it is White's turn at the end.
  return interleave([pick(rng, ['e4', 'e3']), ...shuffled(['a3', 'Nc3', 'b3', 'h3', 'a4'], rng)].slice(0, b.length), b)
}

const FAST_EXPLAIN: Record<Pattern, string> = {
  scholar: 'The queen takes on f7 with check. f7 was guarded by the king alone, and the king cannot recapture because the bishop on c4 protects the queen. This is the Scholar\'s Mate.',
  'scholar-black': 'The same Scholar\'s Mate with the colours reversed: f2 is White\'s weak spot, guarded only by the king, and the bishop on c5 protects the queen.',
  fool: 'White has opened the diagonal from h4 to the king by pushing the f- and g-pawns. Nothing can block it and nothing can take the queen. This is the Fool\'s Mate.',
  'fool-white': 'The Fool\'s Mate the other way round: Black pushed the f- and g-pawns and opened the diagonal from h5 to the king.',
}

/** A quick opening mate: one of the patterns in "The fastest checkmates", reached by a slightly different move order each time. */
export function fastMate(rng: Rng, patterns: Pattern[] = ['scholar', 'scholar-black', 'fool', 'fool-white']): PracticeDef {
  const pattern = pick(rng, patterns)
  return attempt(
    () => {
      const moves = fastGame(rng, pattern)
      const c = playOut(moves)
      if (!c || c.isGameOver()) return null
      const mates = c.moves().filter((m) => m.endsWith('#'))
      // Against the Scholar's set-up the bishop can sometimes take on f7 (or f2) with mate too: both count.
      const key = pattern.startsWith('scholar') ? /^[QB]xf[27]#$/ : /^Qh[45]#$/
      if (mates.length < 1 || mates.length > 2 || !mates.every((m) => key.test(m)) || !mates.some((m) => m.startsWith('Q'))) return null
      return {
        type: 'move',
        moves: moves.join(' '),
        text: `${c.turn() === 'w' ? 'White' : 'Black'} to move. Your opponent has just made a mistake in the opening. Checkmate in one.`,
        solution: mates,
        mate: true,
        explain: `${join(mates).replace(' or ', ' (or ')}${mates.length > 1 ? ')' : ''}. ${FAST_EXPLAIN[pattern]}`,
      } satisfies PracticeDef
    },
    () => ({ type: 'move', moves: 'e4 e5 Qh5 Nc6 Bc4 Nf6', text: 'Checkmate in one.', solution: ['Qxf7#'], mate: true }),
  )
}

/** The same position with the other side to move, to ask "what would they do if it were their turn?". */
function passTurn(c: Chess): Chess | null {
  const parts = c.fen().split(' ')
  parts[1] = parts[1] === 'w' ? 'b' : 'w'
  parts[3] = '-'
  try {
    const t = new Chess(parts.join(' '))
    return t.inCheck() ? null : t
  } catch {
    return null
  }
}

/**
 * True if the side to move can win material straight away: take something worth more than the taker, or take
 * something that cannot be taken back (an undefended piece, or one whose only defender is a king that may not recapture).
 */
function losesMaterial(c: Chess): boolean {
  return c.moves({ verbose: true }).some((m) => {
    if (!m.captured) return false
    if (m.piece !== 'k' && VALUES[m.captured] > VALUES[m.piece]) return true
    const t = new Chess(c.fen())
    t.move(m)
    return !t.moves({ verbose: true }).some((r) => r.to === m.to)
  })
}

/** Black to move, and White threatens the Scholar's Mate. Any sound defence is accepted. */
export function stopScholar(rng: Rng): PracticeDef {
  return attempt(
    () => {
      const q = pick(rng, ['Qh5', 'Qf3'])
      const white = ['e4', ...shuffled(['Bc4', q], rng)]
      const black = ['e5', 'Nc6']
      const c = playOut(interleave(white, black))
      if (!c || c.turn() !== 'b') return null
      const threat = passTurn(c)
      if (!threat || !threat.moves().some((m) => m.endsWith('#')) || losesMaterial(c)) return null
      const good = c.moves({ verbose: true }).filter((m) => {
        if (m.piece === 'k') return false
        const t = new Chess(c.fen())
        t.move(m)
        return !t.moves().some((x) => x.endsWith('#')) && !losesMaterial(t)
      })
      if (!good.length) return null
      const best = good.filter((m) => (q === 'Qh5' ? m.san === 'g6' : m.san === 'Nf6'))
      const tip = best.length
        ? q === 'Qh5'
          ? 'g6 is the neatest: it blocks the queen\'s diagonal to f7 and attacks her at the same time.'
          : 'Nf6 is the neatest: it blocks the queen\'s path to f7 with a developing move.'
        : ''
      return {
        type: 'move',
        moves: interleave(white, black).join(' '),
        text: `You are Black. White's queen and bishop both aim at f7, and Qxf7 would be checkmate. Stop the mate without giving away material.`,
        solution: good.map((m) => m.san),
        explain: `Good defences here: ${join(good.map((m) => m.san))}. ${tip}`.trim(),
      } satisfies PracticeDef
    },
    () => ({ type: 'move', moves: 'e4 e5 Qh5 Nc6 Bc4', text: 'Stop the mate on f7.', solution: ['g6', 'Qe7', 'Qf6'] }),
  )
}

/* ---------- repertoire setups (chapter 9) ---------- */

/**
 * Plays `setup` for one side while the other side makes random quiet moves from `pool`, as a sequence exercise.
 * Every move must stay legal and quiet, so the setup really can be played whatever the opponent does.
 */
function setupLine(rng: Rng, side: 'w' | 'b', first: string[], setup: string[], pool: string[]): { prefix: string[]; line: string[] } | null {
  const opp = shuffled(pool, rng)
  const moves = [...first]
  const c = playOut(moves)
  if (!c) return null
  const line: string[] = []
  let k = 0
  for (const s of setup) {
    if (c.turn() !== side) {
      // opponent's quiet move
      let played = false
      while (k < opp.length && !played) {
        const san = opp[k++]
        try {
          const m = c.move(san)
          if (m.captured || c.inCheck() || !c.moves().includes(s)) c.undo()
          else {
            line.push(m.san)
            played = true
          }
        } catch {
          /* not legal now */
        }
      }
      if (!played) return null
    }
    try {
      const m = c.move(s)
      if (m.captured || c.inCheck()) return null
      line.push(m.san)
    } catch {
      return null
    }
  }
  return { prefix: moves, line }
}

export function londonSetup(rng: Rng): PracticeDef {
  return attempt(
    () => {
      const r = setupLine(rng, 'w', [], ['d4', 'Bf4', 'e3', 'Nf3', 'c3', 'Nbd2', 'Bd3'], ['d5', 'Nf6', 'e6', 'g6', 'Bg7', 'c6', 'b6', 'Bb7', 'd6', 'Nbd7', 'h6', 'a6', 'Be7', 'Bd6'])
      if (!r) return null
      const start = pick(rng, [0, 2, 4])
      const prefix = r.line.slice(0, start)
      const line = r.line.slice(start, start + 7)
      return {
        type: 'sequence',
        ...(prefix.length ? { moves: prefix.join(' ') } : {}),
        text: `London System, whatever Black plays. ${prefix.length ? 'Carry on with' : 'Play'} your setup: d4, bishop f4 **before** e3, then e3, knight f3, c3, knight to d2 and bishop d3.`,
        line,
        hint: 'd4, Bf4, e3, Nf3, c3, Nbd2, Bd3. The bishop goes out before e3 shuts it in.',
        explain: 'The same seven moves against almost anything Black does. That is what makes the London easy to learn.',
      } satisfies PracticeDef
    },
    () => ({ type: 'sequence', text: 'London System.', line: ['d4', 'd5', 'Bf4', 'Nf6', 'e3'] }),
  )
}

export function kingsIndianSetup(rng: Rng): PracticeDef {
  return attempt(
    () => {
      const first = pick(rng, ['d4', 'c4', 'Nf3', 'g3', 'b3', 'd3', 'e3'])
      const r = setupLine(rng, 'b', [first], ['Nf6', 'g6', 'Bg7', 'O-O', 'd6'], ['d4', 'c4', 'Nf3', 'g3', 'Bg2', 'Nc3', 'e3', 'b3', 'Bb2', 'd3', 'h3', 'a3', 'Be2', 'O-O'])
      if (!r) return null
      return {
        type: 'sequence',
        moves: r.prefix.join(' '),
        orientation: 'black',
        text: `White opened with ${first}. As a setup player you do not mind: knight f6, g6, bishop g7, castle, d6.`,
        line: r.line,
        hint: 'Nf6, g6, Bg7, O-O, d6.',
        explain: 'Five moves and your king is safe and your pieces are out, whatever White chose. That is the appeal of a setup-based opening.',
      } satisfies PracticeDef
    },
    () => ({ type: 'sequence', moves: 'd4', orientation: 'black', text: 'King\'s Indian setup.', line: ['Nf6', 'c4', 'g6'] }),
  )
}

/* ---------- draws by rule (chapter 6) ---------- */

/** Which move would reset the 50-move count? One capture or pawn move among quiet piece moves. */
export function fiftyMoveReset(rng: Rng): PracticeDef {
  return attempt(
    () => {
      const lines = [
        'e4 e5 Nf3 Nc6 Bc4 Bc5 O-O Nf6 d3 d6 c3 O-O',
        'd4 d5 Bf4 Nf6 e3 e6 Nf3 Bd6 Bd3 O-O Nbd2 c5',
        'e4 c6 d4 d5 exd5 cxd5 Bd3 Nc6 c3 Nf6 Bf4 Bg4',
        'd4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5',
        'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5',
      ]
      const all = pick(rng, lines).split(' ')
      const prefix = all.slice(0, 6 + 2 * Math.floor(rng() * 4))
      const c = new Chess()
      for (const m of prefix) c.move(m)
      const moves = c.moves({ verbose: true })
      const resets = moves.filter((m) => m.piece === 'p' || m.captured)
      const quiet = shuffled(moves.filter((m) => m.piece !== 'p' && !m.captured), rng)
      // Checks and castling look important, which is exactly why they make good wrong answers.
      const tempting = [...quiet.filter((m) => m.san.includes('+') || m.san.startsWith('O-O')), ...quiet]
      if (!resets.length || quiet.length < 3) return null
      const right = pick(rng, resets)
      const options = shuffled([right.san, ...new Set(tempting.map((m) => m.san))].slice(0, 4), rng)
      return {
        type: 'choice',
        moves: prefix.join(' '),
        text: 'Which of these moves would reset the 50-move count to zero?',
        options,
        answer: options.indexOf(right.san),
        explain: `${right.san} is a ${right.captured ? 'capture' : 'pawn move'}, so the count starts again. ${right.captured && right.piece === 'p' ? 'It is both, in fact. ' : ''}Checks, castling and other piece moves do not reset it.`,
      } satisfies PracticeDef
    },
    () => ({ type: 'choice', moves: 'e4 e5 Nf3', text: 'Which move resets the 50-move count?', options: ['Nc6', 'd6', 'Bc5'], answer: 1 }),
  )
}

type Side = { name: string; pieces: string }
const ENOUGH: Side[] = [
  { name: 'a rook', pieces: 'R' },
  { name: 'a queen', pieces: 'Q' },
  { name: 'a pawn', pieces: 'P' },
  { name: 'a bishop and a knight', pieces: 'BN' },
  { name: 'two bishops', pieces: 'BB' },
]
const NOT_ENOUGH: Side[] = [
  { name: '', pieces: '' },
  { name: 'a bishop', pieces: 'B' },
  { name: 'a knight', pieces: 'N' },
]

/** A bare position that is, or is not, a draw by insufficient material, checked against chess.js. */
export function insufficientMaterial(rng: Rng): PracticeDef {
  return attempt(
    () => {
      const draw = rng() < 0.5
      const side = pick(rng, draw ? NOT_ENOUGH : ENOUGH)
      const p: Record<string, string> = {}
      const free = shuffled(
        Array.from({ length: 64 }, (_, i) => `${'abcdefgh'[i % 8]}${Math.floor(i / 8) + 1}`),
        rng,
      )
      const take = (ok: (s: string) => boolean = () => true) => {
        const i = free.findIndex((s) => !p[s] && ok(s))
        return i < 0 ? null : free.splice(i, 1)[0]
      }
      const wk = take()!
      p[wk] = 'K'
      const far = (s: string) => Math.max(Math.abs(s.charCodeAt(0) - wk.charCodeAt(0)), Math.abs(Number(s[1]) - Number(wk[1]))) >= 2
      const bk = take(far)!
      p[bk] = 'k'
      let lastBishop = -1
      for (const ch of side.pieces) {
        const colour = (t: string) => (t.charCodeAt(0) + Number(t[1])) % 2
        const s = take((t) => {
          if (ch === 'P') return t[1] !== '1' && t[1] !== '8'
          // Two bishops only count as mating material on opposite colours.
          if (ch === 'B') return lastBishop < 0 || colour(t) !== lastBishop
          return true
        })
        if (!s) return null
        if (ch === 'B') lastBishop = colour(s)
        p[s] = ch
      }
      const rows: string[] = []
      for (let r = 8; r >= 1; r--) {
        let row = ''
        let gap = 0
        for (const f of 'abcdefgh') {
          const ch = p[`${f}${r}`]
          if (!ch) gap++
          else {
            row += (gap || '') + ch
            gap = 0
          }
        }
        rows.push(row + (gap || ''))
      }
      let c: Chess
      try {
        c = new Chess(`${rows.join('/')} w - - 0 1`)
      } catch {
        return null
      }
      if (c.isGameOver() !== c.isInsufficientMaterial() || c.inCheck() || passTurn(c) === null) return null
      if (c.isInsufficientMaterial() !== draw) return null
      const clock = rng() < 0.4
      if (clock) {
        return {
          type: 'choice',
          fen: c.fen(),
          text: `You are White, with ${side.pieces ? `${side.name} besides your king` : 'only your king left'}. Your opponent has only a king, and **their clock runs out**. What is the result?`,
          options: ['You win on time', 'A draw: you could never checkmate with that material'],
          answer: draw ? 1 : 0,
          explain: draw
            ? `A king ${side.pieces ? `with ${side.name}` : 'on its own'} can never give checkmate, so running out of time cannot lose: it is a draw.`
            : `With ${side.name} a checkmate is possible, so the flag counts: you win on time.`,
        } satisfies PracticeDef
      }
      return {
        type: 'choice',
        fen: c.fen(),
        text: 'Is this an immediate draw because there is not enough material left to checkmate?',
        options: ['Yes, the game is drawn', 'No, the game goes on'],
        answer: draw ? 0 : 1,
        explain: draw
          ? `Yes. ${side.pieces ? `White has only ${side.name}` : 'Only the two kings are left'}, and no position exists where that gives checkmate.`
          : side.pieces === 'P'
            ? 'No. The pawn can still become a queen, so checkmate is possible.'
            : `No. King and ${side.name} can checkmate a lone king, so play on.`,
      } satisfies PracticeDef
    },
    () => ({ type: 'choice', fen: '8/8/4k3/8/8/3BK3/8/8 w - - 0 1', text: 'Is this an immediate draw?', options: ['Yes, the game is drawn', 'No, the game goes on'], answer: 0 }),
  )
}


