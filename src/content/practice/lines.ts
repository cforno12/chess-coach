import { Chess } from 'chess.js'
import { lessons } from '../index'
import { openings } from '../openings'
import { attempt, int, pick } from './kit'
import type { PracticeDef } from './pools'
import { type Rng, shuffled } from './random'

interface Line {
  name: string
  side: 'white' | 'black'
  moves: string[]
  idea?: string
}

const numbered = (moves: string[]) => moves.map((m, i) => (i % 2 === 0 ? `${i / 2 + 1}. ${m}` : m)).join(' ')

/** The lines a lesson teaches: the trainer lines named for it, plus the lines the lesson itself has you play from move one. */
function linesFor(lessonId: string, ids: string[]): Line[] {
  const out: Line[] = ids.map((id) => {
    const o = openings.find((x) => x.id === id)!
    return { name: o.name, side: o.side, moves: o.moves.trim().split(/\s+/), idea: o.idea }
  })
  const lesson = lessons.find((l) => l.id === lessonId)
  for (const s of lesson?.steps ?? []) {
    if (s.type !== 'sequence' || s.fen) continue
    const prefix = s.moves ? s.moves.trim().split(/\s+/) : []
    const moves = [...prefix, ...s.line]
    if (moves.length < 5 || out.some((l) => l.moves.join(' ').startsWith(moves.join(' ')))) continue
    out.push({ name: lesson!.title, side: prefix.length % 2 === 0 ? 'white' : 'black', moves, idea: s.hint })
  }
  return out
}

/** Continue a line from memory, starting somewhere in the middle of it. */
function continueLine(rng: Rng, lines: Line[]): PracticeDef | null {
  const l = pick(rng, lines)
  const mine = l.moves.map((_, i) => i).filter((i) => i % 2 === (l.side === 'white' ? 0 : 1))
  const first = pick(rng, mine)
  const n = Math.min(int(rng, 1, 3), mine.filter((i) => i >= first).length)
  const line = l.moves.slice(first, first + 2 * n - 1)
  return {
    type: 'sequence',
    ...(first > 0 ? { moves: l.moves.slice(0, first).join(' ') } : {}),
    text: `**${l.name}**, from memory. ${first === 0 ? 'Start the line' : 'The game has reached this position'}: play your next ${n === 1 ? 'move' : `${n} moves`}.`,
    line,
    hint: l.idea,
    explain: `The whole line: ${numbered(l.moves)}.`,
    ...(line[line.length - 1].endsWith('#') ? { mate: true } : {}),
  }
}

/** Recognise a line from the position it leads to. */
function nameTheLine(rng: Rng, lines: Line[]): PracticeDef | null {
  const l = pick(rng, lines)
  const names = [...new Set([...shuffled(lines.map((x) => x.name), rng), ...shuffled(openings.map((o) => o.name), rng)])].filter((n) => n !== l.name)
  const shown = l.moves.slice(0, int(rng, Math.min(6, l.moves.length), l.moves.length))
  // Another line may reach the same position: then the question has two right answers, so skip it.
  if (openings.some((o) => o.name !== l.name && o.moves.startsWith(shown.join(' ')))) return null
  const options = shuffled([l.name, ...names.slice(0, 3)], rng)
  const c = new Chess()
  for (const m of shown) c.move(m)
  return {
    type: 'choice',
    moves: shown.join(' '),
    orientation: l.side,
    text: 'Which line has been played here?',
    options,
    answer: options.indexOf(l.name),
    explain: `${l.name}: ${numbered(shown)}.${l.idea ? ` ${l.idea}` : ''}`,
  }
}

/** Practice for an opening lesson: mostly replaying its lines from different starting points. */
export const openingPractice = (lessonId: string, ids: string[]) => {
  let lines: Line[] | undefined
  return (rng: Rng, slot: number): PracticeDef => {
    lines ??= linesFor(lessonId, ids)
    const named = lines.filter((l) => l.idea && openings.some((o) => o.name === l.name))
    return attempt(
      () => (slot % 3 === 2 && named.length ? nameTheLine(rng, named) : continueLine(rng, lines!)),
      () => continueLine(rng, lines!)!,
    )
  }
}
