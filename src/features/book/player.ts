import { Chess, type Move } from 'chess.js'
import { linkText, moveHtml, playSan, splitMove, stepContext, wrongContext, type Context } from '../../content/book/movetext'
import { isPage, itemPage, type BookArrow, type BookColor, type BookItem, type BookMove, type BookSort } from '../../content/book/types'
import { lessonEngine } from '../../engine/stockfish'
import { uci, verdict } from '../../engine/verdict'
import { norm } from '../../ui/notation'
import { sound } from '../../ui/sound'
import { shuffle } from '../../ui/util'
import { after, playSound, Sandbox, tryMove, type Position, type SandboxState } from './sandbox'

/** What the coach says about the last answer. `html` has its moves and squares marked up. */
export interface Note {
  tone: 'info' | 'good' | 'bad'
  label?: string
  html: string
}

export interface PlayerState {
  /** How the step ended: solved, missed (one try only), or given away with "Show me". */
  outcome: 'solved' | 'missed' | 'shown' | null
  board: Position
  arrows: BookArrow[]
  marks: Record<string, BookColor>
  note: Note | null
  /** Stockfish's comment on the last move, shown under the note. */
  comment: string | null
  /** Moves are being played out on the board, or a refutation stays there until the learner resets it. */
  motion: 'playing' | 'held' | null
  sandbox: SandboxState | null
  /** The view picked, for steps with several. */
  view: number
  /** choice: the options ticked, or the ones tried when there is only one right answer. */
  picked: ReadonlySet<number>
  /** sort: the bin each item is in. */
  bins: ReadonlyMap<number, number>
  /** sort: the bins as they were at the last check. */
  checked: ReadonlyMap<number, number> | null
  /** sort: the item whose position is on the board, when each has its own. */
  shown: number
  /** square: the square tapped last. */
  tapped: string | null
  /** move: hints given for the move to find. */
  hints: number
  /** line: the variation shown, and how many of its moves have been played. */
  tab: number
  ply: number
}

/** What is on the board for one item of a sort step. */
type ItemBoard = Pick<PlayerState, 'board' | 'arrows' | 'marks'>

export interface LineMove {
  /** The move as the book writes it, and what it says about it. */
  text: string
  comment: string
  mv: Move
}

interface Options {
  /** One try, then the answer: for quizzes and reviews. */
  strict: boolean
  /** Show the step answered, for reading it again. */
  review: boolean
}

/** How long things stay on the board (ms). */
const PAUSE = { ply: 700, reply: 750, wrongMove: 800, judgedMove: 1100, alternative: 1400, beforeAnswer: 900, nextItem: 450 }

/**
 * Runs one step of a book lesson: takes the answers, plays moves out on the board and says what the lesson says about
 * them. It knows nothing about the page. BookStepView draws its state.
 */
export class BookPlayer {
  readonly item: BookItem
  /** The step's fixed texts, marked up. */
  readonly text: { body: string; q: string; views: string[]; options: string[]; items: { text: string; why: string }[] }
  /** choice: the options in the order they are shown. */
  readonly order: number[]
  /** line: the moves of each variation. */
  readonly variations: LineMove[][]
  /** sort: each item's position, when they are about different ones. The items are shown one at a time then. */
  readonly boards: ItemBoard[] | null

  private state: PlayerState
  private readonly strict: boolean
  private onResult?: (correct: boolean) => void
  /** What the texts are read against. For a line it follows the variation shown. */
  private ctx: Context
  /** The position to solve, which wrong moves go back to. */
  private at: Position
  /** move: which move of the sequence is next. */
  private turn = 0
  private misses = 0
  private reported = false
  private sandbox: Sandbox | null = null
  private timers = new Set<ReturnType<typeof setTimeout>>()
  /** Goes up when what is going on is called off, so that a late answer from Stockfish doesn't move the pieces. */
  private run = 0
  private listeners = new Set<() => void>()

  constructor(item: BookItem, { strict, review }: Options) {
    this.item = item
    this.strict = strict
    this.ctx = stepContext(item)
    this.at = opening(item)
    this.text = {
      body: this.link(item.body ?? ''),
      q: 'q' in item ? this.link(item.q) : '',
      views: (item.views ?? []).map((v) => this.link(v.text ?? '')),
      options: item.t === 'choice' ? item.opts.map((o) => linkText(o.x, this.ctx, this.at.fen, false)) : [],
      items: item.t === 'sort' ? item.items.map((_, i) => itemText(item, i)) : [],
    }
    this.order = item.t === 'choice' ? shuffle(item.opts.map((_, i) => i)) : []
    this.variations = item.t === 'line' ? item.lines.map((l) => playThrough(this.at.fen, l.moves)) : []
    this.boards = item.t === 'sort' && item.items.some(([, , , on]) => on) ? item.items.map((_, i) => itemBoard(itemPage(item, i))) : null
    const drawing = item.views?.[0].arrows || item.views?.[0].marks ? item.views[0] : item
    this.state = {
      outcome: null,
      board: this.at,
      arrows: drawing.arrows ?? [],
      marks: drawing.marks ?? {},
      note: null,
      comment: null,
      motion: null,
      sandbox: null,
      view: 0,
      picked: new Set(),
      bins: new Map(),
      checked: null,
      shown: 0,
      tapped: null,
      hints: 0,
      tab: 0,
      ply: 0,
      ...this.boards?.[0],
    }
    if (review && !isPage(item)) this.solve()
    else if (item.t === 'square') this.state.note = { tone: 'info', html: 'Tap a square on the board.' }
    else if (item.t === 'move') {
      const html = item.seq.length > 1 ? `Move 1 of ${item.seq.length}: drag or tap a piece.` : 'Drag or tap a piece to make your move.'
      this.state.note = { tone: 'info', html }
    }
  }

  /* ── for the page ── */

  readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener)
    return () => this.listeners.delete(listener)
  }
  readonly getState = () => this.state

  /** Names who to tell, once, whether the step was solved: as soon as it is known. */
  reportTo(onResult?: (correct: boolean) => void) {
    this.onResult = onResult
  }

  /** Nothing left to answer: the learner may go on. */
  get done() {
    return isPage(this.item) || this.state.outcome !== null
  }

  /** Solved without a mistake and without help. */
  get correct() {
    return this.done && !this.misses
  }

  /** Stops everything that is going on. */
  dispose() {
    this.cancel()
    this.sandbox?.close()
  }

  /* ── answers ── */

  /** choice: an option was clicked. */
  pick(i: number) {
    const { item } = this
    if (item.t !== 'choice' || this.done) return
    this.leave()
    const picked = new Set(this.state.picked)
    if (item.multi && picked.delete(i)) return this.set({ picked })
    this.set({ picked: picked.add(i) })
    if (item.multi) return
    const { ok, fb } = item.opts[i]
    if (ok) return this.finish('solved', this.link(fb ?? ''))
    this.miss()
    if (this.strict) this.finish('missed', `${this.link(fb ?? '')} The answer is highlighted.`)
    else this.say('bad', `<b>Not quite.</b> ${this.link(fb ?? 'Try another answer.')}`)
  }

  /** sort: an item was put in a bin. */
  put(i: number, bin: number) {
    if (this.done) return
    this.leave()
    this.set({ bins: new Map(this.state.bins).set(i, bin) })
    this.nextItem()
  }

  /** sort: puts the position an item is about on the board. */
  turnTo(i: number) {
    if (!this.boards) return
    this.cancel()
    this.leave()
    this.set({ shown: i, ...this.boards[i] })
  }

  /** choice with several answers, sort: the Check button. */
  check() {
    if (this.done) return
    this.leave()
    if (this.item.t === 'choice') {
      const { opts } = this.item
      const { picked } = this.state
      const extra = opts.filter((o, i) => !o.ok && picked.has(i))
      const missing = opts.filter((o, i) => o.ok && !picked.has(i)).length
      if (!extra.length && !missing) return this.finish('solved')
      this.miss()
      const notes = this.link(extra.flatMap((o) => o.fb ?? []).join(' '))
      if (this.lastTry) this.finish('missed', `Here’s the full answer: the green ones are correct. ${notes}`)
      else this.say('bad', `<b>Not quite.</b> ${notes} ${missing ? `You’ve missed ${missing === 1 ? 'one that is true' : `${missing} that are true`}.` : ''}`)
    }
    if (this.item.t === 'sort') {
      const { items } = this.item
      const { bins } = this.state
      const all = items.map((_, i) => i)
      if (bins.size < items.length) {
        this.turnTo(all.find((i) => !bins.has(i))!)
        return this.say('info', 'Choose a bin for every item first.')
      }
      this.set({ checked: bins })
      const wrong = all.filter((i) => bins.get(i) !== items[i][1])
      const right = items.length - wrong.length
      this.turnTo(wrong[0] ?? 0)
      if (!wrong.length) return this.finish('solved', this.boards ? NOTES : '')
      this.miss()
      if (this.lastTry) this.finish('missed', `<b>${right} of ${items.length} right.</b> ${this.boards ? NOTES : 'Read the notes under each item.'}`)
      else this.say('bad', `<b>${right} of ${items.length} right.</b> Fix the red ones and check again.`)
    }
  }

  /** square: a square was tapped. */
  tap(square: string) {
    const { item } = this
    if (item.t !== 'square' || this.done) return
    this.set({ tapped: square })
    if (item.ok.includes(square)) return this.finish('solved')
    this.miss()
    const why = this.link(item.near?.[square] ?? '')
    if (this.strict) this.finish('missed', `<b>${square}?</b> ${why} ${this.theSquare()}`)
    else this.say('bad', `<b>${square}?</b> ${why || this.link(item.nudge ?? 'Not that one.')}`)
  }

  /** A piece was moved on the board. */
  move(from: string, to: string, promotion?: string) {
    if (this.sandbox) return this.sandbox.move(from, to, promotion)
    if (this.item.t !== 'move' || this.done || this.state.motion) return
    const mv = tryMove(this.at.fen, from, to, promotion)
    if (!mv) return
    const { ok, okfb, alt = {}, wrong = {}, say } = this.item.seq[this.turn]
    const find = (sans: string[]) => sans.find((san) => norm(san) === norm(mv.san))
    const right = find(ok)
    if (right) return this.accept(mv, `<b>${moveHtml(mv, `${mv.san}!`)}</b> `, okfb?.[right] ?? say)
    const good = find(Object.keys(alt))
    if (good) return this.acceptAlternative(mv, alt[good])
    this.miss()
    const bad = find(Object.keys(wrong))
    if (bad) {
      const { fb, line } = wrong[bad]
      const said = linkText(fb, wrongContext(this.ctx, this.at.fen, line ?? [bad]), this.at.fen)
      this.say('bad', `<b>${moveHtml(mv, `${mv.san}?`)}</b> ${said}`)
      if (line && line.length > 1) this.playOut(line)
      else this.takeBack(mv)
    } else {
      this.say('bad', `<b>${moveHtml(mv)}</b> is legal, but not what the position asks for. ${this.link(this.item.nudge ?? '')}`)
      this.judge(mv)
    }
  }

  /* ── help ── */

  hint() {
    if (!this.settle()) return
    const { item } = this
    if (item.t === 'square') return this.say('info', this.link(item.nudge ?? 'Look again.'), 'Hint')
    if (item.t !== 'move') return
    const hints = item.seq[this.turn].hints ?? []
    const n = this.state.hints
    this.set({ hints: n + 1 })
    if (n < hints.length) return this.say('info', this.link(hints[n]), `Hint ${n + 1}`)
    this.set({ marks: { ...this.state.marks, [this.answer().from]: 'y' } })
    this.say('info', 'The piece to move is highlighted.', 'Last hint')
  }

  /** True once every hint for the move to find has been given. */
  get outOfHints() {
    return this.item.t === 'move' && this.state.hints > (this.item.seq[this.turn].hints?.length ?? 0)
  }

  async show() {
    if (!this.settle()) return
    const { item } = this
    this.misses++
    if (item.t === 'square') return this.finish('shown', this.theSquare())
    if (item.t !== 'move') return
    const mv = this.answer()
    this.set({ arrows: [[mv.from, mv.to, 'g']], motion: 'playing' })
    await this.pause(PAUSE.ply)
    const { ok, okfb, say } = item.seq[this.turn]
    this.accept(mv, `<b>${moveHtml(mv)}</b>. `, okfb?.[ok[0]] ?? say, 'shown')
  }

  /** Puts the position to solve back on the board. */
  reset() {
    this.cancel()
    this.set({ board: this.at, arrows: [], motion: null })
  }

  /* ── looking around ── */

  /** Picks one of the step's views. */
  view(i: number) {
    const v = this.item.views![i]
    if (v.arrows || v.marks) {
      this.leave()
      this.set({ view: i, arrows: v.arrows ?? [], marks: v.marks ?? {} })
    } else if (this.state.outcome) this.set({ view: i })
    else this.set({ view: i, arrows: this.item.arrows ?? [], marks: this.item.marks ?? {} })
  }

  /** line: shows the position after `ply` moves of the variation. */
  go(ply: number, tab = this.state.tab) {
    this.leave()
    if (tab !== this.state.tab) this.ctx = stepContext(this.item, tab)
    const moves = this.variations[tab]
    const n = Math.max(0, Math.min(moves.length, ply))
    const mv = n ? moves[n - 1].mv : null
    if (mv && tab === this.state.tab && n === this.state.ply + 1) playSound(mv)
    this.set({ tab, ply: n, board: mv ? after(mv) : this.at, arrows: (!mv && this.item.arrows) || [], marks: (!mv && this.item.marks) || {} })
  }

  /** line: what the book says about the move just played, marked up. */
  get lineComment(): string {
    const { tab, ply } = this.state
    const move = this.variations[tab]?.[ply - 1]
    return move ? this.link(move.comment, move.mv.after) : ''
  }

  /** "Try moves": opens the sandbox on the position on the board. */
  explore() {
    if (this.state.motion) this.reset()
    this.cancel()
    this.sandbox = new Sandbox(this.state.board, !this.done, (sandbox) => this.set({ sandbox }))
  }

  undo() {
    this.sandbox?.undo()
  }

  /** Closes the sandbox. The step is as it was. */
  leave() {
    if (!this.sandbox) return
    this.sandbox.close()
    this.sandbox = null
    this.set({ sandbox: null })
  }

  /* ── inside ── */

  private set(patch: Partial<PlayerState>) {
    this.state = { ...this.state, ...patch }
    for (const listener of this.listeners) listener()
  }

  /** Marks up a text about the position to solve, or another one. */
  private link(html: string, fen = this.at.fen) {
    return linkText(html, this.ctx, fen)
  }

  private say(tone: Note['tone'], html: string, label?: string) {
    this.set({ note: { tone, label, html }, comment: null })
  }

  private get lastTry() {
    return this.strict || this.misses >= 2
  }

  private miss() {
    this.misses++
    sound.wrong()
    if (this.strict) this.report(false)
  }

  private report(correct: boolean) {
    if (this.reported) return
    this.reported = true
    this.onResult?.(correct)
  }

  private finish(outcome: 'solved' | 'missed' | 'shown', html = '') {
    const { after: then } = this.item
    if (outcome === 'solved') sound.right()
    this.set({
      outcome,
      motion: null,
      arrows: then?.arrows ?? this.state.arrows,
      marks: then?.marks ?? this.state.marks,
      note: {
        tone: outcome === 'missed' ? 'bad' : 'good',
        label: outcome === 'shown' ? 'Here it is.' : outcome === 'missed' ? 'Missed.' : this.misses ? 'Got it.' : 'Correct!',
        html: html + this.closing(),
      },
    })
    this.report(this.correct)
  }

  /** What the lesson adds once the step is solved. */
  private closing() {
    const text = this.item.after?.text
    return text ? `<p>${this.link(text, this.ctx.spine.at(-1))}</p>` : ''
  }

  /** Answers the step without grading it. */
  private solve() {
    const { item } = this
    const s = this.state
    s.outcome = 'solved'
    let html = ''
    if (item.t === 'choice') {
      const right = item.opts.map((_, i) => i).filter((i) => item.opts[i].ok)
      s.picked = new Set(right)
      if (!item.multi) html = this.link(item.opts[right[0]].fb ?? '')
    } else if (item.t === 'sort') {
      s.bins = s.checked = new Map(item.items.map(([, bin], i) => [i, bin]))
      if (this.boards) html = NOTES
    } else if (item.t === 'move') {
      const g = new Chess(this.at.fen)
      for (const { ok, okfb, say, reply } of item.seq) {
        let mv = playSan(g, ok[0])!
        html += `<p><b>${moveHtml(mv, ok[0])}</b> ${this.link(okfb?.[ok[0]] ?? say ?? '', mv.after)}</p>`
        if (reply) {
          mv = playSan(g, reply)!
          html += `<p>${replies(mv)}</p>`
        }
        s.board = after(mv)
      }
    }
    s.arrows = item.after?.arrows ?? s.arrows
    s.marks = item.after?.marks ?? s.marks
    s.note = { tone: 'good', label: 'Answer', html: html + this.closing() }
  }

  /** sort: goes on to an item that still needs a bin, or a better one. A moment later, so that the choice is seen. */
  private async nextItem() {
    if (this.item.t !== 'sort' || !this.boards) return
    this.cancel()
    const { items } = this.item
    const { bins, checked, shown } = this.state
    const open = items.map((_, i) => (shown + 1 + i) % items.length).find((i) => !bins.has(i) || (bins.get(i) !== items[i][1] && checked?.get(i) === bins.get(i)))
    if (open === undefined || open === shown) return
    await this.pause(PAUSE.nextItem)
    this.turnTo(open)
  }

  /** The main answer to the move being asked for. */
  private answer(): Move {
    return playSan(new Chess(this.at.fen), (this.item as BookMove).seq[this.turn].ok[0])!
  }

  private theSquare() {
    const { ok } = this.item as Extract<BookItem, { t: 'square' }>
    return this.link(`The answer is <b>${ok.join('</b> or <b>')}</b>.`)
  }

  /** Resolves after a while, or never if everything is called off before that. */
  private pause(ms: number) {
    return new Promise<void>((resolve) => {
      const timer = setTimeout(() => {
        this.timers.delete(timer)
        resolve()
      }, ms)
      this.timers.add(timer)
    })
  }

  private cancel() {
    this.run++
    for (const timer of this.timers) clearTimeout(timer)
    this.timers.clear()
  }

  /** Clears the last wrong answer off the board, for a hint or the solution. False while moves are being played out. */
  private settle(): boolean {
    this.leave()
    if (this.state.motion === 'held') this.reset()
    this.set({ tapped: null })
    return !this.done && !this.state.motion
  }

  private play(mv: Move) {
    playSound(mv)
    this.set({ board: after(mv) })
  }

  private playNext(san: string): Move {
    const mv = playSan(new Chess(this.state.board.fen), san)!
    this.play(mv)
    return mv
  }

  /** The right move: says so, then plays the reply and asks for the next move, or finishes. */
  private async accept(mv: Move, lead: string, text = '', outcome: 'solved' | 'shown' = 'solved') {
    const { seq } = this.item as BookMove
    const { reply } = seq[this.turn]
    const said = lead + this.link(text, mv.after)
    this.play(mv)
    this.set({ arrows: [], marks: this.item.marks ?? {} })
    let answered = ''
    if (reply) {
      this.say('good', said)
      this.set({ motion: 'playing' })
      await this.pause(PAUSE.reply)
      answered = replies(this.playNext(reply))
    }
    if (this.turn + 1 === seq.length) return this.finish(outcome, said)
    this.turn++
    this.at = this.state.board
    this.say('good', `${said}<p>${answered} Move ${this.turn + 1} of ${seq.length}: your turn.</p>`)
    this.set({ motion: null, hints: 0 })
  }

  /** Another good move: praises it, then plays the main line instead. */
  private async acceptAlternative(mv: Move, text: string) {
    const said = `<b>${moveHtml(mv)}</b>: ${this.link(text)}`
    this.say('good', said)
    this.play(mv)
    this.set({ motion: 'playing' })
    await this.pause(PAUSE.alternative)
    const main = this.answer()
    this.accept(main, `${said} Main line: <b>${moveHtml(main)}</b>. `, (this.item as BookMove).seq[this.turn].say)
  }

  /** Shows a wrong move for a moment and takes it back. */
  private async takeBack(mv: Move, ms = PAUSE.wrongMove) {
    this.play(mv)
    this.set({ motion: 'playing' })
    await this.pause(ms)
    if (this.strict) this.giveAnswer()
    else this.reset()
  }

  /** Plays out what a wrong move runs into. It stays on the board until the learner resets it. */
  private async playOut(line: string[]) {
    this.set({ motion: 'playing' })
    for (const san of line) {
      this.playNext(san)
      await this.pause(PAUSE.ply)
    }
    if (!this.strict) return this.set({ motion: 'held' })
    await this.pause(PAUSE.beforeAnswer)
    this.giveAnswer()
  }

  /** One try only: puts the position back and shows the answer under what was said about the wrong move. */
  private giveAnswer() {
    const mv = this.answer()
    this.set({ board: this.at, arrows: [[mv.from, mv.to, 'g']] })
    this.finish('missed', `${this.state.note!.html}<p><b>The answer was ${moveHtml(mv)}.</b></p>`)
  }

  /** A move the lesson doesn't mention: shows it, and lets Stockfish compare it with the main answer. */
  private async judge(mv: Move) {
    const engine = lessonEngine()
    if (!engine) return this.takeBack(mv)
    const main = this.answer()
    const asked = engine.analyse(this.at.fen, { moves: [uci(main), uci(mv)], lines: 2 })
    // The answer comes first when there is only one try, because the comment names it.
    if (this.strict) await this.takeBack(mv)
    else {
      this.play(mv)
      this.set({ motion: 'held', comment: '<b>Stockfish</b> is checking this move…' })
    }
    const { run } = this
    const { note } = this.state
    const analysis = await asked
    if (note !== this.state.note) return // the learner has gone on to something else
    const v = analysis && verdict(analysis, main, mv, this.strict ? `<b>${moveHtml(main)}</b>` : 'the lesson’s move')
    this.set({ comment: v && v.html })
    if (this.strict || run !== this.run) return
    if (v && v.line.length > 1) return this.playOut(v.line.slice(1).map((m) => m.san))
    await this.pause(v ? PAUSE.judgedMove : 0)
    this.reset()
  }
}

/** Said when the items of a sort step are shown one at a time, each with its note. */
const NOTES = 'Tap a number to see its position and the note on it.'

const replies = (mv: Move) => `${mv.color === 'w' ? 'White' : 'Black'} replies <b>${moveHtml(mv)}</b>.`

/** The position a step opens on, with the move that led to it. */
function opening({ fen, pre = [] }: BookItem): Position {
  const g = new Chess(fen)
  const moves = pre.map((san) => playSan(g, san)!)
  return moves.length ? after(moves.at(-1)!) : { fen: g.fen() }
}

/** What a sort step says about one of its items, read against the position the item is about. */
function itemText(item: BookSort, i: number) {
  const [text, , why] = item.items[i]
  const page = itemPage(item, i)
  const ctx = stepContext(page)
  const { fen } = opening(page)
  return { text: linkText(text, ctx, fen), why: linkText(why, ctx, fen) }
}

/** The move that led to the position shows only if nothing is marked: it would stand out as much as the marked piece. */
function itemBoard(page: BookItem): ItemBoard {
  const board = opening(page)
  return { board: page.marks ? { fen: board.fen } : board, arrows: page.arrows ?? [], marks: page.marks ?? {} }
}

function playThrough(fen: string, moves: string[]): LineMove[] {
  const g = new Chess(fen)
  return moves.map((entry) => {
    const [text, comment] = splitMove(entry)
    return { text, comment, mv: playSan(g, text)! }
  })
}
