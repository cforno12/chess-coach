/** Leitner boxes: days until a card comes back after a correct answer in that box. */
export const BOX_DAYS = [0, 1, 3, 7, 16, 35]
export const MAX_BOX = BOX_DAYS.length - 1

export interface CardState {
  box: number
  /** Day (YYYY-MM-DD) the card is next due. */
  due: string
  seen: number
  correct: number
}

export function dayKey(d: Date = new Date()): string {
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${m}-${day}`
}

export function addDays(day: string, n: number): string {
  const [y, m, d] = day.split('-').map(Number)
  return dayKey(new Date(y, m - 1, d + n))
}

export function daysBetween(a: string, b: string): number {
  const p = (s: string) => {
    const [y, m, d] = s.split('-').map(Number)
    return Date.UTC(y, m - 1, d)
  }
  return Math.round((p(b) - p(a)) / 86400000)
}

/** Correct answers move a card up one box; a miss sends it back to box 1, due tomorrow. */
export function grade(prev: CardState | undefined, correct: boolean, today: string): CardState {
  const seen = (prev?.seen ?? 0) + 1
  const right = (prev?.correct ?? 0) + (correct ? 1 : 0)
  if (!correct) return { box: 1, due: addDays(today, 1), seen, correct: right }
  const box = Math.min((prev?.box ?? 0) + 1, MAX_BOX)
  return { box, due: addDays(today, BOX_DAYS[box]), seen, correct: right }
}

export function isDue(card: CardState, today: string): boolean {
  return card.due <= today
}

export interface Streak {
  count: number
  best: number
  last: string | null
}

/** Call once per activity. Same day keeps the count, next day extends it, a gap restarts it. */
export function bumpStreak(s: Streak, today: string): Streak {
  if (s.last === today) return s
  const gap = s.last ? daysBetween(s.last, today) : Infinity
  const count = gap === 1 ? s.count + 1 : 1
  return { count, best: Math.max(s.best, count), last: today }
}

/** The streak as it should be displayed today (0 once a day has been missed). */
export function currentStreak(s: Streak, today: string): number {
  if (!s.last) return 0
  return daysBetween(s.last, today) <= 1 ? s.count : 0
}
