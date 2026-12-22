import { describe, expect, it } from 'vitest'
import { ownLessons } from './index'
import { splitShapes } from './position'

const step = (id: string) => ownLessons.flatMap((l) => l.steps).find((s) => s.id === id)!

describe('splitShapes', () => {
  it('holds back arrows from the square a move lands on', () => {
    expect(splitShapes(step('ch8-weaknesses#2'))).toEqual({ before: [], after: ['a5b7:red', 'a5c6:red'] })
    expect(splitShapes(step('ch7-forks#4')).before).toEqual([])
  })

  it('holds them back for the later moves of a sequence too', () => {
    expect(splitShapes(step('ch10-vienna#4'))).toEqual({ before: [], after: ['g4g7:red'] })
  })

  it('keeps arrows that describe the position before the move', () => {
    expect(splitShapes(step('ch3-traditional#2'))).toEqual({ before: ['f3e5:red'], after: [] })
  })
})
