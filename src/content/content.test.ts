import { Chess } from 'chess.js'
import { describe, expect, it } from 'vitest'
import { chapters, lessons } from './index'
import { openings } from './openings'
import { resolveStep } from './position'
import { tokenize, type Token } from '../ui/notation'

const SQ = /^[a-h][1-8]$/
const norm = (s: string) => s.replace(/[+#?!]/g, '')

describe('lesson content', () => {
  it('has unique lesson ids', () => {
    const ids = lessons.map((l) => l.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  for (const c of chapters) {
    for (const l of c.lessons) {
      it(`ch${c.num} ${l.id}`, () => {
        expect(l.steps.length).toBeGreaterThan(2)
        l.steps.forEach((s, i) => {
          const at = `${l.id}#${i}`
          let r
          try {
            r = resolveStep(s)
          } catch (e) {
            throw new Error(`${at}: cannot build position: ${e}`)
          }
          for (const sh of s.shapes ?? []) {
            const body = sh.split(':')[0]
            expect(body.length === 2 || body.length === 4, `${at}: bad shape ${sh}`).toBe(true)
            expect(SQ.test(body.slice(0, 2)) && (body.length === 2 || SQ.test(body.slice(2))), `${at}: bad shape ${sh}`).toBe(true)
          }
          for (const m of s.marks ?? []) expect(SQ.test(m), `${at}: bad mark ${m}`).toBe(true)

          // Numbered lines in the text ("1. e4 e5 2. Nf3") light up on the board, so they must be legal.
          for (const prose of [s.text, 'explain' in s ? s.explain : undefined]) {
            for (const tok of tokenize(prose ?? '').filter((p): p is Token => typeof p !== 'string' && !!p.line)) {
              const c = new Chess()
              for (const san of tok.line!) {
                expect(c.moves().map(norm), `${at}: "${tok.line!.join(' ')}" is not a legal line`).toContain(norm(san))
                c.move(san)
              }
            }
          }
          if (s.type === 'squares') {
            expect(s.answer.length, `${at}: empty answer`).toBeGreaterThan(0)
            for (const a of s.answer) expect(SQ.test(a), `${at}: bad square ${a}`).toBe(true)
            expect(new Set(s.answer).size, `${at}: duplicate squares`).toBe(s.answer.length)
          }
          if (s.type === 'choice') {
            expect(s.options.length, `${at}: needs options`).toBeGreaterThan(1)
            expect(s.answer >= 0 && s.answer < s.options.length, `${at}: answer out of range`).toBe(true)
          }
          if (s.type === 'move') {
            expect(r.chess, `${at}: position is not playable`).not.toBeNull()
            const legal = r.chess!.moves().map(norm)
            for (const sol of s.solution) expect(legal, `${at}: ${sol} is not legal in ${r.fen}`).toContain(norm(sol))
            if (s.mate) {
              const mates = r.chess!.moves().filter((m) => m.endsWith('#')).map(norm)
              expect([...s.solution].map(norm).sort(), `${at}: mating moves are ${mates.join(', ')}`).toEqual(mates.sort())
            } else {
              // Never reject a checkmate the learner finds.
              const mates = r.chess!.moves().filter((m) => m.endsWith('#')).map(norm)
              for (const m of mates) expect(s.solution.map(norm), `${at}: ${m} is mate but not accepted`).toContain(m)
            }
          }
          if (s.type === 'drill') {
            expect(r.chess, `${at}: position is not playable`).not.toBeNull()
            expect(r.chess!.isGameOver(), `${at}: drill starts finished`).toBe(false)
            expect(s.maxMoves).toBeGreaterThan(0)
          }
          if (s.type === 'sequence') {
            expect(r.chess, `${at}: position is not playable`).not.toBeNull()
            const c2 = new Chess(r.fen)
            s.line.forEach((san, k) => {
              const legal = c2.moves().map(norm)
              expect(legal, `${at}: line move ${k + 1} (${san}) is not legal in ${c2.fen()}`).toContain(norm(san))
              c2.move(san)
            })
            if (s.mate) expect(c2.isCheckmate(), `${at}: line does not end in mate`).toBe(true)
          }
        })
      })
    }
  }
})

describe('opening lines', () => {
  it('has unique ids', () => {
    expect(new Set(openings.map((o) => o.id)).size).toBe(openings.length)
  })
  for (const o of openings) {
    it(o.id, () => {
      const c = new Chess()
      for (const san of o.moves.trim().split(/\s+/)) {
        expect(c.moves(), `${o.id}: ${san} is not legal`).toContain(san)
        c.move(san)
      }
    })
  }
})
