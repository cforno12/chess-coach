import { Chess, type Move } from 'chess.js'
import { mkdirSync, writeFileSync } from 'node:fs'
import { it } from 'vitest'
import { playSan, splitMove } from '../src/content/book/movetext'
import { chapters, isBookStep, ownLessons, testCards } from '../src/content/index'
import { resolveStep } from '../src/content/position'
import { hasPractice, practiceRound } from '../src/content/practice'
import { seeded } from '../src/content/practice/random'
import type { BookStep, OwnStep } from '../src/content/types'
import { norm } from '../src/ui/notation'

/** The seed the browser tests store, so practice rounds hold the same positions there as here. */
const SEED = 7

const squares = 'abcdefgh'.split('').flatMap((f) => [1, 2, 3, 4, 5, 6, 7, 8].map((r) => f + r))
const drag = (m: Move) => ({ from: m.from, to: m.to, promotion: m.promotion })

/** The steps that follow the book: how to get them right and, where there is a question, how to miss them. */
function bookAnswerFor({ item }: BookStep) {
  const base = { type: `book-${item.t}`, orientation: item.orient === 'b' ? 'black' : 'white' }
  const c = new Chess(item.fen)
  for (const san of item.pre ?? []) playSan(c, san)
  if (item.t === 'line') {
    const last = item.lines.map(({ moves }) => {
      const line = new Chess(c.fen())
      for (const m of moves) playSan(line, splitMove(m)[0])
      return line.fen()
    })
    return { ...base, last }
  }
  if (item.t === 'choice') {
    const indices = (right: boolean) => item.opts.flatMap((o, i) => (!!o.ok === right ? [i] : []))
    return { ...base, multi: !!item.multi, answer: indices(true), wrong: indices(false) }
  }
  if (item.t === 'square') return { ...base, answer: item.ok, wrong: squares.filter((sq) => !item.ok.includes(sq)) }
  if (item.t === 'sort') return { ...base, answer: item.items.map(([, bin]) => bin), bins: item.bins.length }
  if (item.t === 'read') return base

  // Two ways to miss it: a wrong move the lesson has an answer to, and one that only Stockfish can comment on.
  const { ok, alt = {}, wrong = {} } = item.seq[0]
  const known = [...ok, ...Object.keys(alt), ...Object.keys(wrong)].map(norm)
  const legal = c.moves({ verbose: true })
  const listed = legal.find((m) => Object.keys(wrong).map(norm).includes(norm(m.san)))
  const unlisted = legal.find((m) => !known.includes(norm(m.san)))!
  const moves = item.seq.map((turn) => {
    const m = playSan(c, turn.ok[0])!
    if (turn.reply) playSan(c, turn.reply)
    return drag(m)
  })
  return { ...base, moves, listed: listed && drag(listed), unlisted: drag(unlisted) }
}

function answerFor(s: OwnStep) {
  const r = resolveStep(s)
  const orientation = s.orientation ?? (s.type === 'move' || s.type === 'sequence' || s.type === 'drill' ? r.turn : 'white')
  if (s.type === 'explain' || s.type === 'drill') return { type: s.type, orientation }
  if (s.type === 'choice') return { type: s.type, orientation, answer: s.answer, options: s.options.length }
  if (s.type === 'squares') return { type: s.type, orientation, answer: s.answer }
  const c = new Chess(r.fen)
  const sans = s.type === 'move' ? [s.solution[0]] : s.line
  const moves = sans.map((san) => drag(c.move(san)))
  return { type: s.type, orientation, moves: s.type === 'move' ? moves : moves.filter((_, i) => i % 2 === 0) }
}

/** Writes an answer key the browser tests use to play through lessons, practice rounds and quizzes. */
it('writes e2e/.answers.json', () => {
  const steps: Record<string, unknown> = {}
  const own = ownLessons.map((l) => {
    const round = hasPractice(l.id) ? practiceRound(l.id, seeded(SEED)) : []
    for (const s of [...l.steps, ...round]) steps[s.id] = answerFor(s)
    if (round.length) steps[`${l.id}#practice`] = { type: 'explain', orientation: 'white' }
    return { id: l.id, steps: l.steps.map((s) => s.id), practice: round.map((s) => s.id) }
  })
  const book = chapters
    .filter((c) => c.test)
    .map((c) => {
      const test = testCards(c)!
      for (const s of [...c.lessons.flatMap((l) => l.steps), ...test]) if (isBookStep(s)) steps[s.id] = bookAnswerFor(s)
      return { id: c.id, lessons: c.lessons.map((l) => ({ id: l.id, title: l.title, steps: l.steps.map((s) => s.id) })), test: test.map((s) => s.id) }
    })
  mkdirSync('e2e', { recursive: true })
  writeFileSync('e2e/.answers.json', JSON.stringify({ seed: SEED, steps, lessons: own, book }))
})
