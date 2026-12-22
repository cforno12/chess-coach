import type { BookPage, BookQuestion } from './book/types'

export type Brush = 'green' | 'red' | 'blue' | 'yellow'
/** "e2e4" draws an arrow, "e4" a circle. Optional ":brush" suffix, e.g. "e2e4:red". */
export type ShapeSpec = string

interface Base {
  /** Coach text. Supports **bold** and blank-line paragraphs. */
  text: string
  /** Starting position (FEN). Defaults to the initial position. */
  fen?: string
  /** SAN moves played from `fen` to reach the position shown, e.g. "e4 e5 Nf3". */
  moves?: string
  orientation?: 'white' | 'black'
  shapes?: ShapeSpec[]
  /** Squares to tint. */
  marks?: string[]
}

export interface ExplainStep extends Base {
  type: 'explain'
}
/** Find one move. */
export interface MoveStep extends Base {
  type: 'move'
  /** Accepted moves in SAN. */
  solution: string[]
  hint?: string
  /** Shown after solving. */
  explain?: string
  /** The move is checkmate. The validator then requires every mating move to be accepted. */
  mate?: boolean
}
/** Play a line; the app answers for the opponent. `line` starts with the learner's move. */
export interface SequenceStep extends Base {
  type: 'sequence'
  line: string[]
  hint?: string
  explain?: string
  /** The line ends in checkmate. */
  mate?: boolean
}
/** Click every square that answers the question. */
export interface SquaresStep extends Base {
  type: 'squares'
  answer: string[]
  explain?: string
}
export interface ChoiceStep extends Base {
  type: 'choice'
  options: string[]
  answer: number
  explain?: string
}

/** Free play against a simple defender: deliver checkmate within `maxMoves` of your own moves. */
export interface DrillStep extends Base {
  type: 'drill'
  maxMoves: number
  hint?: string
  explain?: string
}

/** The step kinds of the lessons written for this app. */
export type StepDef = ExplainStep | MoveStep | SequenceStep | SquaresStep | ChoiceStep | DrillStep

/** A page of a book lesson, to read or step through. Like `explain`, it is never a review card. */
export interface BookPageStep {
  type: 'book-page'
  item: BookPage
}
/** A question of a book lesson or test. */
export interface BookQuestionStep {
  type: 'book'
  item: BookQuestion
}
export type BookStepDef = BookPageStep | BookQuestionStep

export type OwnStep = StepDef & { id: string }
export type BookStep = BookStepDef & { id: string }
export type Step = OwnStep | BookStep
/** The steps that become review cards: everything there is something to answer in. */
export type OwnCard = Exclude<OwnStep, { type: 'explain' }>
export type BookCard = BookQuestionStep & { id: string }
export type CardStep = OwnCard | BookCard

export interface LessonDef {
  id: string
  title: string
  steps: (StepDef | BookStepDef)[]
  /** Book pages a book lesson covers, e.g. "pp. 5–6". */
  pages?: string
  /** Which of the ten imbalances the lesson is about. */
  n?: number
}
export interface ChapterDef {
  id: string
  /** 0 = intro module. */
  num: number
  part: 0 | 1 | 2 | 3
  title: string
  blurb: string
  lessons: LessonDef[]
  /** Set on chapters that follow "How to Reassess Your Chess": the pages of the book they cover. */
  pages?: string
  /** Open from the start, without passing the previous chapter's quiz. */
  open?: true
  /** The book's own test, taken in order. Without one, the quiz draws on the exercises of the chapter's lessons. */
  test?: {
    title: string
    pages: string
    pass: string
    /** Each question with the lesson it goes back to. */
    questions: { lessonId: string; step: BookQuestionStep }[]
  }
}
export interface Lesson extends Omit<LessonDef, 'steps'> {
  chapterId: string
  steps: Step[]
}
/** A lesson written for this app. */
export interface OwnLesson extends Lesson {
  steps: OwnStep[]
}
export interface Chapter extends Omit<ChapterDef, 'lessons'> {
  lessons: Lesson[]
}

export interface OpeningLine {
  id: string
  name: string
  group: string
  /** Side the learner plays. */
  side: 'white' | 'black'
  /** Full line in SAN from the starting position. */
  moves: string
  idea: string
}
