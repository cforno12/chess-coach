import type { Chapter } from '../content/types'
import { QUIZ_PASS, type Progress } from '../store/progress'

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export function chapterDone(c: Chapter, p: Progress): number {
  return c.lessons.filter((l) => p.lessons[l.id]).length
}

/** A chapter opens once the previous chapter's quiz is passed (or everything is unlocked), unless it is always open. */
export function isUnlocked(chapters: Chapter[], index: number, p: Progress): boolean {
  if (index === 0 || chapters[index].open || p.settings.unlockAll) return true
  return (p.quizzes[chapters[index - 1].id] ?? 0) >= QUIZ_PASS
}

export const stars = (n: number) => '★'.repeat(n) + '☆'.repeat(3 - n)

const words = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty']

/** "Chapter one", as a printed chapter opener would set it; chapter 0 is the basics. */
export const chapterLabel = (num: number) => (num === 0 ? 'Before chapter one' : `Chapter ${words[num] ?? num}`)
