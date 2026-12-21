import { Chess } from 'chess.js'
import { mkdirSync, writeFileSync } from 'node:fs'
import { it } from 'vitest'
import { lessons } from '../src/content/index'
import { resolveStep } from '../src/content/position'
import { hasPractice, practiceRound } from '../src/content/practice'
import { seeded } from '../src/content/practice/random'
import type { Step } from '../src/content/types'

/** The seed the browser tests store, so practice rounds hold the same positions there as here. */
const SEED = 7

function answerFor(s: Step) {
  const r = resolveStep(s)
  const orientation = s.orientation ?? (s.type === 'move' || s.type === 'sequence' || s.type === 'drill' ? r.turn : 'white')
  if (s.type === 'explain' || s.type === 'drill') return { type: s.type, orientation }
  if (s.type === 'choice') return { type: s.type, orientation, answer: s.answer, options: s.options.length }
  if (s.type === 'squares') return { type: s.type, orientation, answer: s.answer }
  const c = new Chess(r.fen)
  const sans = s.type === 'move' ? [s.solution[0]] : s.line
  const moves = sans.map((san) => {
    const m = c.move(san)
    return { from: m.from, to: m.to, promotion: m.promotion }
  })
  return { type: s.type, orientation, moves: s.type === 'move' ? moves : moves.filter((_, i) => i % 2 === 0) }
}

/** Writes an answer key the browser tests use to play through lessons, practice rounds and quizzes. */
it('writes e2e/.answers.json', () => {
  const steps: Record<string, unknown> = {}
  const out = lessons.map((l) => {
    const round = hasPractice(l.id) ? practiceRound(l.id, seeded(SEED)) : []
    for (const s of [...l.steps, ...round]) steps[s.id] = answerFor(s)
    if (round.length) steps[`${l.id}#practice`] = { type: 'explain', orientation: 'white' }
    return { id: l.id, steps: l.steps.map((s) => s.id), practice: round.map((s) => s.id) }
  })
  mkdirSync('e2e', { recursive: true })
  writeFileSync('e2e/.answers.json', JSON.stringify({ seed: SEED, steps, lessons: out }))
})
