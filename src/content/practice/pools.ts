import type { StepDef } from '../types'
import { early } from './pools/early'
import { late } from './pools/late'

/** A practice exercise is always something to answer, never a slide. */
export type PracticeDef = Exclude<StepDef, { type: 'explain' }>

/** Hand-written practice positions, by lesson id. A round draws six at random. */
export const pools: Record<string, PracticeDef[]> = { ...early, ...late }
