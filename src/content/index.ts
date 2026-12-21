import { pools } from './practice/pools'
import type { CardStep, Chapter, ChapterDef, Lesson, Step } from './types'

const modules = import.meta.glob<{ default: ChapterDef }>('./chapters/*.ts', { eager: true })

export const chapters: Chapter[] = Object.values(modules)
  .map((m) => m.default)
  .sort((a, b) => a.num - b.num)
  .map((c) => ({
    ...c,
    lessons: c.lessons.map((l) => ({
      ...l,
      chapterId: c.id,
      steps: l.steps.map((s, i) => ({ ...s, id: `${l.id}#${i}` }) as Step),
    })),
  }))

export const lessons: Lesson[] = chapters.flatMap((c) => c.lessons)
const lessonById = new Map(lessons.map((l) => [l.id, l]))
const chapterById = new Map(chapters.map((c) => [c.id, c]))
const cardById = new Map<string, CardStep>()
for (const l of lessons) for (const s of l.steps) if (s.type !== 'explain') cardById.set(s.id, s)

/** Hand-written practice exercises per lesson. They are review cards too, but stay out of the chapter quizzes. */
export const poolCards: Record<string, CardStep[]> = {}
for (const [lessonId, defs] of Object.entries(pools)) {
  poolCards[lessonId] = defs.map((d, i) => ({ ...d, id: `${lessonId}#p${i}` }) as CardStep)
  for (const s of poolCards[lessonId]) cardById.set(s.id, s)
}

export const getLesson = (id: string) => lessonById.get(id)
export const getChapter = (id: string) => chapterById.get(id)
export const getCard = (id: string) => cardById.get(id)
export const chapterCards = (c: Chapter): CardStep[] =>
  c.lessons.flatMap((l) => l.steps.filter((s): s is CardStep => s.type !== 'explain'))
export const lessonOfCard = (cardId: string) => lessonById.get(cardId.split('#')[0])

/** The explanation slides that lead up to a card, oldest first: what to reread when the card stumps you. */
export function lessonContext(cardId: string): Step[] {
  const lesson = lessonOfCard(cardId)
  if (!lesson) return []
  const at = lesson.steps.findIndex((s) => s.id === cardId)
  const before = (at < 0 ? lesson.steps : lesson.steps.slice(0, at)).filter((s) => s.type === 'explain')
  return before.length ? before : lesson.steps.slice(0, 1)
}

export function nextLesson(id: string): Lesson | undefined {
  const l = lessonById.get(id)
  if (!l) return undefined
  const c = chapterById.get(l.chapterId)!
  return c.lessons[c.lessons.indexOf(l) + 1]
}

