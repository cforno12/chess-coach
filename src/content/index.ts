import { pools } from './practice/pools'
import type { BookCard, BookStep, CardStep, Chapter, ChapterDef, Lesson, OwnCard, OwnLesson, Step } from './types'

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

export const isBookStep = (s: Step): s is BookStep => s.type === 'book' || s.type === 'book-page'
const isCard = (s: Step): s is CardStep => s.type !== 'explain' && s.type !== 'book-page'
const cardById = new Map<string, CardStep>()
for (const l of lessons) for (const s of l.steps) if (isCard(s)) cardById.set(s.id, s)

/** The lessons written for this app. The others follow a book, and the book, not the engine, decides what is right in them. */
export const ownLessons = lessons.filter((l): l is OwnLesson => !l.steps.some(isBookStep))

/** Hand-written practice exercises per lesson. They are review cards too, but stay out of the chapter quizzes. */
export const poolCards: Record<string, OwnCard[]> = {}
for (const [lessonId, defs] of Object.entries(pools)) {
  poolCards[lessonId] = defs.map((d, i) => ({ ...d, id: `${lessonId}#p${i}` }) as OwnCard)
  for (const s of poolCards[lessonId]) cardById.set(s.id, s)
}

/** The questions of each chapter that has a test of its own. They are review cards too. */
const testById = new Map<string, BookCard[]>()
/** Test question -> the lesson it goes back to. */
const lessonIdOfTest = new Map<string, string>()
for (const c of chapters) {
  if (!c.test) continue
  const cards = c.test.questions.map(({ step }, i) => ({ ...step, id: `${c.id}-test#${i}` }))
  testById.set(c.id, cards)
  cards.forEach((s, i) => {
    cardById.set(s.id, s)
    lessonIdOfTest.set(s.id, c.test!.questions[i].lessonId)
  })
}

export const getLesson = (id: string) => lessonById.get(id)
export const getChapter = (id: string) => chapterById.get(id)
export const getCard = (id: string) => cardById.get(id)
export const chapterCards = (c: Chapter): CardStep[] => c.lessons.flatMap((l) => l.steps.filter(isCard))
/** The chapter's own test, in order. Undefined when its quiz is drawn from the lessons. */
export const testCards = (c: Chapter): CardStep[] | undefined => testById.get(c.id)
export const lessonOfCard = (cardId: string) => lessonById.get(lessonIdOfTest.get(cardId) ?? cardId.split('#')[0])

/**
 * What to reread when a card stumps you: the lesson's steps that come before it (the whole lesson for a practice
 * card or a test question), and which of them to open on, the most recent explanation slide.
 */
export function lessonContext(cardId: string): { slides: Step[]; start: number } {
  const lesson = lessonOfCard(cardId)
  if (!lesson) return { slides: [], start: 0 }
  const at = lesson.steps.findIndex((s) => s.id === cardId)
  const slides = at > 0 ? lesson.steps.slice(0, at) : at === 0 ? lesson.steps.slice(0, 1) : lesson.steps
  const lastExplain = slides.findLastIndex((s) => s.type === 'explain' || (s.type === 'book-page' && s.item.t === 'read'))
  return { slides, start: lastExplain >= 0 ? lastExplain : slides.length - 1 }
}

export function nextLesson(id: string): Lesson | undefined {
  const l = lessonById.get(id)
  if (!l) return undefined
  const c = chapterById.get(l.chapterId)!
  return c.lessons[c.lessons.indexOf(l) + 1]
}

