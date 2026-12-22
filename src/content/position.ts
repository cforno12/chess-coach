import { Chess } from 'chess.js'
import type { ShapeSpec, StepDef } from './types'

export const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'

export interface Resolved {
  fen: string
  lastMove?: [string, string]
  /** null when the position is illustrative only (e.g. no kings) and cannot be played. */
  chess: Chess | null
  turn: 'white' | 'black'
}

/** Builds the position a step shows: `fen` (or the start) plus any `moves`. */
export function resolveStep(step: Pick<StepDef, 'fen' | 'moves'>): Resolved {
  const fen = step.fen ?? START_FEN
  let chess: Chess
  try {
    chess = new Chess(fen)
  } catch (err) {
    if (step.moves) throw err
    const turn = fen.split(' ')[1] === 'b' ? 'black' : 'white'
    return { fen, chess: null, turn }
  }
  let lastMove: [string, string] | undefined
  if (step.moves) {
    for (const san of step.moves.trim().split(/\s+/)) {
      const m = chess.move(san)
      lastMove = [m.from, m.to]
    }
  }
  return { fen: chess.fen(), lastMove, chess, turn: chess.turn() === 'w' ? 'white' : 'black' }
}

/**
 * Splits a step's shapes around the learner's moves. A shape that starts where one of those moves lands shows
 * what the move achieves, so drawing it any earlier would give the answer away. It belongs on the solved board.
 */
export function splitShapes(step: StepDef): { before: ShapeSpec[]; after: ShapeSpec[] } {
  const shapes = step.shapes ?? []
  const { chess } = resolveStep(step)
  const landing = new Set<string>()
  if (chess && step.type === 'move') for (const san of step.solution) landing.add(new Chess(chess.fen()).move(san).to)
  if (chess && step.type === 'sequence') {
    step.line.forEach((san, k) => {
      const m = chess.move(san)
      if (k % 2 === 0) landing.add(m.to)
    })
  }
  const spoils = (s: ShapeSpec) => landing.has(s.slice(0, 2))
  return { before: shapes.filter((s) => !spoils(s)), after: shapes.filter(spoils) }
}
