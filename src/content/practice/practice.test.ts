import { describe, expect, it } from 'vitest'
import { ownLessons, poolCards } from '../index'
import { stepProblems } from '../validate'
import { generators } from './generators'
import { hasPractice, practiceRound, ROUND_SIZE } from './index'
import { pools } from './pools'
import { seeded } from './random'
import { Chess } from 'chess.js'
import { matingFirstMoves } from './variants'

describe('generated practice', () => {
  it('only names real lessons', () => {
    const ids = new Set(ownLessons.map((l) => l.id))
    for (const id of [...Object.keys(generators), ...Object.keys(pools)]) expect(ids, id).toContain(id)
  })

  for (const [id, gen] of Object.entries(generators)) {
    it(`${id}: every generated exercise is sound`, () => {
      const rng = seeded(id.length * 7919)
      const seen = new Set<string>()
      // Opening lines are replayed move by move to check them, which is slow, and they vary less anyway.
      const rounds = id in generators && /^ch(2-[ed]4|3-|10-|11-|12-)/.test(id) ? 8 : 30
      for (let n = 0; n < rounds; n++) {
        for (let slot = 0; slot < ROUND_SIZE; slot++) {
          const def = gen(rng, slot)
          expect(stepProblems(def), `${id} slot ${slot}: ${JSON.stringify(def)}`).toEqual([])
          expect(def.type).not.toBe('explain')
          seen.add(JSON.stringify(def))
        }
      }
      // Fresh positions, not the same handful over and over.
      expect(seen.size).toBeGreaterThan(25)
    }, 60_000)

    it(`${id}: a round has ${ROUND_SIZE} exercises`, () => {
      expect(hasPractice(id)).toBe(true)
      const round = practiceRound(id, seeded(1))
      expect(round).toHaveLength(ROUND_SIZE)
      expect(new Set(round.map((s) => s.id)).size).toBe(ROUND_SIZE)
    })
  }
})

describe('coverage', () => {
  it('every lesson written for this app ends with a practice round', () => {
    expect(ownLessons.filter((l) => !hasPractice(l.id)).map((l) => l.id)).toEqual([])
  })
})

/** True if every defence to the line's first move still allows mate, searching only checks for the attacker. */
function forcedByChecks(c: Chess, n: number): boolean {
  if (n <= 0) return false
  for (const m of c.moves({ verbose: true }).filter((x) => x.san.includes('+') || x.san.includes('#'))) {
    c.move(m)
    const ok = c.isCheckmate() || (n > 1 && !c.isGameOver() && c.moves({ verbose: true }).every((r) => {
      c.move(r)
      const f = forcedByChecks(c, n - 1)
      c.undo()
      return f
    }))
    c.undo()
    if (ok) return true
  }
  return false
}

describe('forced mates in the practice pools', () => {
  for (const id of ['ch5-next-level', 'ch14-mate3-defender']) {
    for (const s of pools[id] ?? []) {
      if (s.type !== 'sequence' || !s.mate || !s.fen) continue
      const fen = s.fen
      const n = (s.line.length + 1) / 2
      it(`${id}: ${s.fen}`, () => {
        // The scripted first move forces mate against every defence.
        const c = new Chess(fen)
        c.move(s.line[0])
        expect(c.moves({ verbose: true }).every((r) => {
          c.move(r)
          const f = c.isCheckmate() || forcedByChecks(c, n - 1)
          c.undo()
          return f
        }), `${s.line[0]} does not force mate`).toBe(true)
        // And no other first move does, so the learner is never told a working move is wrong.
        if (n === 2) expect(matingFirstMoves(fen, 2)).toEqual([s.line[0]])
        // The last move is the only mate in the scripted line, for the same reason.
        const end = new Chess(fen)
        for (const san of s.line.slice(0, -1)) end.move(san)
        expect(end.moves().filter((m) => m.endsWith('#'))).toEqual([s.line[s.line.length - 1]])
      }, 60_000)
    }
  }
})

describe('practice pools', () => {
  it('only holds exercises, never slides', () => {
    for (const cards of Object.values(poolCards)) for (const c of cards) expect(c.type).not.toBe('explain')
  })
  for (const [id, cards] of Object.entries(poolCards)) {
    it(id, () => {
      expect(cards.length, `${id}: a pool needs more exercises than a round uses`).toBeGreaterThan(ROUND_SIZE)
      for (const c of cards) expect(stepProblems(c), c.id).toEqual([])
      expect(practiceRound(id, seeded(2))).toHaveLength(ROUND_SIZE)
    })
  }
})
