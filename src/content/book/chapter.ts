import type { ChapterDef } from '../types'
import { isPage, type BookItem, type BookQuestion } from './types'

interface BookLessonDef {
  /** Unique within the chapter. */
  id: string
  title: string
  /** Book pages the lesson covers. */
  pages: string
  /** For the lessons on the ten imbalances: which one it is. */
  n?: number
  steps: BookItem[]
}

interface BookChapterDef extends Pick<ChapterDef, 'id' | 'num' | 'part' | 'title' | 'blurb'> {
  pages: string
  lessons: BookLessonDef[]
  test: {
    title: string
    pages: string
    /** Shown when the test is passed. */
    pass: string
    /** `ref` names the lesson to go back to when the question is missed. */
    questions: (BookQuestion & { ref: string })[]
  }
}

/** Turns a chapter in the book format into a chapter of the course. Lesson ids get the chapter id in front. */
export function bookChapter({ lessons, test, ...chapter }: BookChapterDef): ChapterDef {
  const full = (lessonId: string) => `${chapter.id}-${lessonId}`
  return {
    ...chapter,
    open: true,
    lessons: lessons.map((l) => ({
      ...l,
      id: full(l.id),
      steps: l.steps.map((item) => (isPage(item) ? { type: 'book-page', item } : { type: 'book', item })),
    })),
    test: { ...test, questions: test.questions.map(({ ref, ...item }) => ({ lessonId: full(ref), step: { type: 'book', item } })) },
  }
}
