import { poolCards } from '../index'
import type { Step } from '../types'
import { generators } from './generators'
import { type Rng, seeded, shuffled } from './random'

export const ROUND_SIZE = 6

export const hasPractice = (lessonId: string) => lessonId in generators || (poolCards[lessonId]?.length ?? 0) > 0

/** Random, unless a seed is stored: the browser tests pin it so they know which positions a round will hold. */
function dice(): Rng {
  try {
    const seed = localStorage.getItem('chess-coach-seed')
    if (seed) return seeded(Number(seed))
  } catch {
    /* no storage */
  }
  return Math.random
}

/** Six fresh exercises on a lesson's idea: generated where the idea allows it, otherwise drawn from the lesson's pool. */
export function practiceRound(lessonId: string, rng: Rng = dice()): Step[] {
  const gen = generators[lessonId]
  if (gen) {
    const seen = new Set<string>()
    return Array.from({ length: ROUND_SIZE }, (_, slot) => {
      // Never the same exercise twice in one round.
      for (let tries = 0; ; tries++) {
        const def = gen(rng, slot)
        const key = JSON.stringify(def)
        if (tries < 20 && seen.has(key)) continue
        seen.add(key)
        return { ...def, id: `${lessonId}#g${slot}` } as Step
      }
    })
  }
  return shuffled(poolCards[lessonId] ?? [], rng).slice(0, ROUND_SIZE)
}
