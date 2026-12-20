import { Chess } from 'chess.js'
import { mkdirSync, writeFileSync } from 'node:fs'
import { it } from 'vitest'
import { lessons } from '../src/content/index'
import { resolveStep } from '../src/content/position'

/** Writes an answer key the browser tests use to play through lessons and quizzes. */
it('writes e2e/.answers.json', () => {
  const out: Record<string, unknown> = {}
  for (const l of lessons) {
    for (const s of l.steps) {
      const r = resolveStep(s)
      const orientation = s.orientation ?? (s.type === 'move' || s.type === 'sequence' || s.type === 'drill' ? r.turn : 'white')
      if (s.type === 'explain' || s.type === 'drill') out[s.id] = { type: s.type, orientation }
      else if (s.type === 'choice') out[s.id] = { type: s.type, orientation, answer: s.answer, options: s.options.length }
      else if (s.type === 'squares') out[s.id] = { type: s.type, orientation, answer: s.answer }
      else {
        const c = new Chess(r.fen)
        const sans = s.type === 'move' ? [s.solution[0]] : s.line
        const moves = sans.map((san) => {
          const m = c.move(san)
          return { from: m.from, to: m.to, promotion: m.promotion }
        })
        out[s.id] = { type: s.type, orientation, moves: s.type === 'move' ? moves : moves.filter((_, i) => i % 2 === 0) }
      }
    }
  }
  mkdirSync('e2e', { recursive: true })
  writeFileSync('e2e/.answers.json', JSON.stringify({ steps: out, lessons: lessons.map((l) => ({ id: l.id, steps: l.steps.map((s) => s.id) })) }))
})
