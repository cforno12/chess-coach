import { Chess } from 'chess.js'
import { tokenize, type Token } from '../ui/notation'
import { resolveStep } from './position'
import type { StepDef } from './types'

const SQ = /^[a-h][1-8]$/
const norm = (s: string) => s.replace(/[+#?!]/g, '')

/** Everything wrong with a step: illegal positions or solutions, "mates" that are not mate, bad squares. Empty when sound. */
export function stepProblems(s: StepDef): string[] {
  const out: string[] = []
  const need = (ok: unknown, msg: string) => {
    if (!ok) out.push(msg)
  }
  let r
  try {
    r = resolveStep(s)
  } catch (e) {
    return [`cannot build position: ${e}`]
  }
  for (const sh of s.shapes ?? []) {
    const body = sh.split(':')[0]
    need((body.length === 2 || body.length === 4) && SQ.test(body.slice(0, 2)) && (body.length === 2 || SQ.test(body.slice(2))), `bad shape ${sh}`)
  }
  for (const m of s.marks ?? []) need(SQ.test(m), `bad mark ${m}`)

  // Numbered lines in the text ("1. e4 e5 2. Nf3") light up on the board, so they must be legal.
  for (const prose of [s.text, 'explain' in s ? s.explain : undefined]) {
    for (const tok of tokenize(prose ?? '').filter((p): p is Token => typeof p !== 'string' && !!p.line)) {
      const c = new Chess()
      for (const san of tok.line!) {
        if (!c.moves().map(norm).includes(norm(san))) {
          out.push(`"${tok.line!.join(' ')}" is not a legal line`)
          break
        }
        c.move(san)
      }
    }
  }
  if (s.type === 'squares') {
    need(s.answer.length > 0, 'empty answer')
    for (const a of s.answer) need(SQ.test(a), `bad square ${a}`)
    need(new Set(s.answer).size === s.answer.length, 'duplicate squares')
  }
  if (s.type === 'choice') {
    need(s.options.length > 1, 'needs options')
    need(s.answer >= 0 && s.answer < s.options.length, 'answer out of range')
    need(new Set(s.options).size === s.options.length, 'duplicate options')
  }
  if (s.type === 'move') {
    if (!r.chess) return [...out, 'position is not playable']
    const legal = r.chess.moves().map(norm)
    need(s.solution.length > 0, 'no solution')
    for (const sol of s.solution) need(legal.includes(norm(sol)), `${sol} is not legal in ${r.fen}`)
    const mates = r.chess.moves().filter((m) => m.endsWith('#')).map(norm)
    const given = s.solution.map(norm)
    if (s.mate) need(JSON.stringify([...given].sort()) === JSON.stringify([...mates].sort()), `mating moves are ${mates.join(', ') || 'none'}`)
    // Never reject a checkmate the learner finds.
    else for (const m of mates) need(given.includes(m), `${m} is mate but not accepted`)
  }
  if (s.type === 'drill') {
    if (!r.chess) return [...out, 'position is not playable']
    need(!r.chess.isGameOver(), 'drill starts finished')
    need(s.maxMoves > 0, 'no move budget')
  }
  if (s.type === 'sequence') {
    if (!r.chess) return [...out, 'position is not playable']
    need(s.line.length > 0, 'empty line')
    const c = new Chess(r.fen)
    for (const [k, san] of s.line.entries()) {
      if (!c.moves().map(norm).includes(norm(san))) {
        out.push(`line move ${k + 1} (${san}) is not legal in ${c.fen()}`)
        return out
      }
      c.move(san)
    }
    if (s.mate) need(c.isCheckmate(), 'line does not end in mate')
  }
  return out
}
