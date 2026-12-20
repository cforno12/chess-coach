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

export type StepDef = ExplainStep | MoveStep | SequenceStep | SquaresStep | ChoiceStep | DrillStep
export type Step = StepDef & { id: string }
export type CardStep = Exclude<Step, { type: 'explain' }>

export interface LessonDef {
  id: string
  title: string
  steps: StepDef[]
}
export interface ChapterDef {
  id: string
  /** 0 = intro module. */
  num: number
  part: 0 | 1 | 2
  title: string
  blurb: string
  lessons: LessonDef[]
}
export interface Lesson extends Omit<LessonDef, 'steps'> {
  chapterId: string
  steps: Step[]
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
