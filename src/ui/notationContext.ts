import { createContext } from 'react'
import type { Token } from './notation'

export interface NotationCtx {
  /** When false, notation renders as plain text (e.g. while an exercise is unanswered). */
  enabled: boolean
  onHover: (tok: Token | null) => void
}

/** Lets coach text tell the board which square or move the learner is pointing at. */
export const NotationContext = createContext<NotationCtx | null>(null)
