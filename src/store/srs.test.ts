import { describe, expect, it } from 'vitest'
import { addDays, bumpStreak, currentStreak, daysBetween, grade, isDue, MAX_BOX } from './srs'

describe('dates', () => {
  it('adds days across month and year ends', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28')
    expect(daysBetween('2026-12-30', '2027-01-02')).toBe(3)
  })
})

describe('grade', () => {
  it('promotes on success with growing intervals', () => {
    let c = grade(undefined, true, '2026-01-01')
    expect(c).toMatchObject({ box: 1, due: '2026-01-02', seen: 1, correct: 1 })
    c = grade(c, true, '2026-01-02')
    expect(c).toMatchObject({ box: 2, due: '2026-01-05' })
    c = grade(c, true, '2026-01-05')
    expect(c).toMatchObject({ box: 3, due: '2026-01-12' })
  })
  it('drops to box 1 on a miss', () => {
    const c = grade({ box: 4, due: '2026-01-01', seen: 5, correct: 5 }, false, '2026-01-01')
    expect(c).toMatchObject({ box: 1, due: '2026-01-02', seen: 6, correct: 5 })
  })
  it('caps at the last box', () => {
    const c = grade({ box: MAX_BOX, due: '2026-01-01', seen: 9, correct: 9 }, true, '2026-01-01')
    expect(c.box).toBe(MAX_BOX)
    expect(c.due).toBe('2026-02-05')
  })
  it('knows what is due', () => {
    const c = grade(undefined, true, '2026-01-01')
    expect(isDue(c, '2026-01-01')).toBe(false)
    expect(isDue(c, '2026-01-02')).toBe(true)
    expect(isDue(c, '2026-02-01')).toBe(true)
  })
})

describe('streak', () => {
  const empty = { count: 0, best: 0, last: null }
  it('starts, holds, extends and resets', () => {
    let s = bumpStreak(empty, '2026-01-01')
    expect(s).toEqual({ count: 1, best: 1, last: '2026-01-01' })
    expect(bumpStreak(s, '2026-01-01')).toBe(s)
    s = bumpStreak(s, '2026-01-02')
    s = bumpStreak(s, '2026-01-03')
    expect(s.count).toBe(3)
    s = bumpStreak(s, '2026-01-06')
    expect(s).toEqual({ count: 1, best: 3, last: '2026-01-06' })
  })
  it('shows zero after a missed day', () => {
    const s = { count: 4, best: 4, last: '2026-01-03' }
    expect(currentStreak(s, '2026-01-03')).toBe(4)
    expect(currentStreak(s, '2026-01-04')).toBe(4)
    expect(currentStreak(s, '2026-01-05')).toBe(0)
  })
})
