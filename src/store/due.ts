import { getCard } from '../content'
import type { CardStep } from '../content/types'
import { getProgress } from './progress'
import { dayKey, isDue } from './srs'

/** Review cards whose next review day has come. */
export function dueCards(): CardStep[] {
  const today = dayKey()
  return Object.entries(getProgress().cards)
    .filter(([, c]) => isDue(c, today))
    .map(([id]) => getCard(id))
    .filter((c): c is CardStep => !!c)
}
