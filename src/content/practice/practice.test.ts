import { describe, expect, it } from 'vitest'
import { lessons, poolCards } from '../index'
import { stepProblems } from '../validate'
import { generators } from './generators'
import { hasPractice, practiceRound, ROUND_SIZE } from './index'
import { pools } from './pools'
import { seeded } from './random'

describe('generated practice', () => {
  it('only names real lessons', () => {
    const ids = new Set(lessons.map((l) => l.id))
    for (const id of [...Object.keys(generators), ...Object.keys(pools)]) expect(ids, id).toContain(id)
  })

  for (const [id, gen] of Object.entries(generators)) {
    it(`${id}: every generated exercise is sound`, () => {
      const rng = seeded(id.length * 7919)
      const seen = new Set<string>()
      // Opening lines are replayed move by move to check them, which is slow, and they vary less anyway.
      const rounds = id in generators && /^ch(2-[ed]4|3-|10-|11-|12-)/.test(id) ? 8 : 50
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
