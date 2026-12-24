/**
 * Step format of the lessons that follow Jeremy Silman's "How to Reassess Your Chess" (chapters 16 to 18). It is the
 * format of cforno12/reassess-chess, so that content files can be copied from there as they are.
 *
 * Moves are written the way the book writes them, with their marks ("Nh5!", "Rg1?"). Text is HTML; the few tags it
 * may use are listed in book.test.ts.
 */

/** Colour of an arrow or a square mark: green, red, blue or yellow. */
export type BookColor = 'g' | 'r' | 'b' | 'y'
export type BookArrow = [from: string, to: string, color?: BookColor]

export interface Drawing {
  arrows?: BookArrow[]
  /** Square -> colour. */
  marks?: Record<string, BookColor>
}

/** One way of looking at the step's position, picked with a button. Its arrows and marks replace the step's. */
export interface BookView extends Drawing {
  label: string
  text?: string
  overlay?: 'territory'
}

interface ItemBase extends Drawing {
  title?: string
  /** Shown above the question. */
  body?: string
  /** Starting position (FEN). Its move number follows the book, because moves in the text are matched by number. */
  fen: string
  /** Moves played from `fen` to reach the step's position. */
  pre?: string[]
  /** Show the board from Black's side. */
  orient?: 'b'
  views?: BookView[]
  /** Shown once the step is solved. Its arrows and marks replace the step's. */
  after?: Drawing & { text: string }
}

export interface BookRead extends ItemBase {
  t: 'read'
}

export interface BookVariation {
  /** Tab label, when there are several. */
  name?: string
  /** "Nf3", or "Nf3|comment on the move". */
  moves: string[]
}
/** A line to step through. */
export interface BookLine extends ItemBase {
  t: 'line'
  lines: BookVariation[]
}

export interface BookOption {
  x: string
  ok?: true
  /** Why this option is right or wrong. */
  fb?: string
}
export interface BookChoice extends ItemBase {
  t: 'choice'
  q: string
  /** Tick all that apply. */
  multi?: true
  opts: BookOption[]
}

/** Click one square. */
export interface BookSquare extends ItemBase {
  t: 'square'
  q: string
  ok: string[]
  /** Square -> what to say when it is picked. */
  near?: Record<string, string>
  /** What to say for any other square. Also the hint. */
  nudge?: string
}

export interface BookTurn {
  /** Accepted moves. The first one is the main line. */
  ok: string[]
  /** Accepted move -> what to say about it, instead of `say`. */
  okfb?: Record<string, string>
  /** Good moves the book mentions too: they are praised, then the main line is played. */
  alt?: Record<string, string>
  /** Wrong move -> why, and the line that refutes it (starting with the move itself). */
  wrong?: Record<string, { fb: string; line?: string[] }>
  /** The opponent's answer. */
  reply?: string
  say?: string
  hints?: string[]
}
/** Find one move or several in a row. */
export interface BookMove extends ItemBase {
  t: 'move'
  q: string
  seq: BookTurn[]
  /** Added when a legal move is not what the position asks for. */
  nudge?: string
}

/** Put every item in the right bin. */
export interface BookSort extends ItemBase {
  t: 'sort'
  q: string
  bins: string[]
  /**
   * An item about another position than the step's brings its own (`on`). The items are then shown one at a time, each
   * with its position on the board.
   */
  items: [text: string, bin: number, why: string, on?: Drawing & Pick<ItemBase, 'fen' | 'pre'>][]
}

/** Pages to read or step through: nothing to answer. */
export type BookPage = BookRead | BookLine
export type BookQuestion = BookChoice | BookSquare | BookMove | BookSort
export type BookItem = BookPage | BookQuestion

/** The position an item of a sort step is about, as a step of its own. */
export const itemPage = ({ fen, pre, arrows, marks, items }: BookSort, i: number): BookRead => ({ t: 'read', ...(items[i][3] ?? { fen, pre, arrows, marks }) })

export const isPage = (item: BookItem): item is BookPage => item.t === 'read' || item.t === 'line'
