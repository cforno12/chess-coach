import { Chess } from 'chess.js'
import { describe, expect, it } from 'vitest'
import { getChapter, lessons, ownLessons } from './index'
import { openings } from './openings'
import { stepProblems } from './validate'

describe('lesson content', () => {
  it('has unique lesson ids', () => {
    const ids = lessons.map((l) => l.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  // The lessons that follow a book have a format and checks of their own: book/book.test.ts.
  for (const l of ownLessons) {
    it(`ch${getChapter(l.chapterId)!.num} ${l.id}`, () => {
      expect(l.steps.length).toBeGreaterThan(2)
      l.steps.forEach((s, i) => expect(stepProblems(s), `${l.id}#${i}`).toEqual([]))
    })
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
