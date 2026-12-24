import { Chess, type Square } from 'chess.js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { chapters, isBookStep, testCards } from '../../content'
import { playSan } from '../../content/book/movetext'
import { isPage, type BookItem, type BookMove, type BookQuestion, type BookSort } from '../../content/book/types'
import { BookPlayer } from './player'

// Without a browser there is no Stockfish either, so this also covers lessons without the engine.
beforeEach(() => void vi.useFakeTimers())
afterEach(() => void vi.useRealTimers())

const items: [id: string, item: BookItem][] = chapters
  .filter((c) => c.test)
  .flatMap((c) => [...c.lessons.flatMap((l) => l.steps), ...testCards(c)!])
  .flatMap((s) => (isBookStep(s) ? [[s.id, s.item]] : []))
const questions = items.filter((x): x is [string, BookQuestion] => !isPage(x[1]))
const moveSteps = items.filter((x): x is [string, BookMove] => x[1].t === 'move')

function open(item: BookItem, options: { strict?: boolean; review?: boolean } = {}) {
  const player = new BookPlayer(item, { strict: false, review: false, ...options })
  const results: boolean[] = []
  player.reportTo((correct) => results.push(correct))
  return { player, results }
}
const fen = (p: BookPlayer) => p.getState().board.fen
const words = (p: BookPlayer) => (p.getState().note?.html ?? '').replace(/<[^>]*>/g, '')

async function play(p: BookPlayer, san: string) {
  const mv = playSan(new Chess(fen(p)), san)!
  p.move(mv.from, mv.to, mv.promotion)
  await vi.runAllTimersAsync()
}
async function solve(p: BookPlayer) {
  const { item } = p
  if (item.t === 'choice') {
    item.opts.forEach((o, i) => o.ok && p.pick(i))
    p.check()
  }
  if (item.t === 'sort') {
    item.items.forEach(([, bin], i) => p.put(i, bin))
    p.check()
  }
  if (item.t === 'square') p.tap(item.ok[0])
  if (item.t === 'move') for (const { ok } of item.seq) await play(p, ok[0])
}

describe('answering', () => {
  it.each(questions)('%s can be solved, shown and reread', async (_, item) => {
    for (const strict of [false, true]) {
      const { player, results } = open(item, { strict })
      expect(player.done).toBe(false)
      await solve(player)
      expect(player.getState()).toMatchObject({ outcome: 'solved', motion: null, note: { tone: 'good', label: 'Correct!' } })
      expect(results).toEqual([true])
      // Going back to it later shows the same thing.
      const { board, arrows, marks } = open(item, { review: true }).player.getState()
      expect({ board, arrows, marks }).toEqual((({ board, arrows, marks }) => ({ board, arrows, marks }))(player.getState()))
    }
    if (item.t !== 'move' && item.t !== 'square') return
    const { player, results } = open(item)
    while (!player.done) {
      player.show()
      await vi.runAllTimersAsync()
    }
    expect(player.getState().note?.label).toBe('Here it is.')
    expect(results).toEqual([false])
  })
})

describe('wrong answers', () => {
  const listed = moveSteps.flatMap(([id, item]) => item.seq.flatMap((turn, n) => Object.entries(turn.wrong ?? {}).map(([san, w]) => ({ id, item, n, san, ...w }))))

  it.each(listed.map((w) => [`${w.id} ${w.san}`, w] as const))('%s is refuted', async (_, { item, n, san, line }) => {
    const { player, results } = open(item)
    for (const { ok } of item.seq.slice(0, n)) await play(player, ok[0])
    const before = fen(player)
    await play(player, san)
    expect(player.done).toBe(false)
    expect(player.getState().note?.tone).toBe('bad')
    // Pointing at a move in what is said never shows the board as if the right move had been played.
    const right = new Chess(before)
    playSan(right, item.seq[n].ok[0])
    expect(player.getState().note?.html).not.toContain(`data-fen="${right.fen().split(' ', 2).join(' ')} `)
    if (line && line.length > 1) {
      const end = new Chess(before)
      for (const m of line) playSan(end, m)
      expect(player.getState().motion).toBe('held')
      expect(fen(player)).toBe(end.fen())
      player.reset()
    }
    expect(player.getState().motion).toBeNull()
    expect(fen(player)).toBe(before)
    for (const { ok } of item.seq.slice(n)) await play(player, ok[0])
    expect(player.getState().note?.label).toBe('Got it.')
    expect(results).toEqual([false])
  })

  it.each(moveSteps)('%s: with one try, the answer follows', async (_, item) => {
    const { ok, alt = {}, wrong = {} } = item.seq[0]
    const { player, results } = open(item, { strict: true })
    const start = fen(player)
    const known = [...ok, ...Object.keys(alt)].map((san) => san.replace(/[+#!?]/g, ''))
    const miss = Object.keys(wrong)[0] ?? new Chess(start).moves().find((san) => !known.includes(san.replace(/[+#]/g, '')))
    await play(player, miss)
    expect(player.getState()).toMatchObject({ outcome: 'missed', motion: null, note: { label: 'Missed.' } })
    expect(words(player)).toContain('The answer was ')
    expect(fen(player)).toBe(start)
    expect(results).toEqual([false])
  })

  it('counts a choice as missed after one wrong pick, and lets the learner go on', () => {
    const item: BookItem = { t: 'choice', fen: new Chess().fen(), q: '', opts: [{ x: 'no', fb: 'Because of e4.' }, { x: 'yes', ok: true, fb: 'Right.' }] }
    const { player, results } = open(item)
    player.pick(0)
    expect(words(player)).toBe('Not quite. Because of e4.')
    player.pick(1)
    expect(player.getState().note).toMatchObject({ label: 'Got it.', html: 'Right.' })
    expect(results).toEqual([false])
  })

  it('gives the answer to a "tick all" question after the second wrong check', () => {
    const item: BookItem = { t: 'choice', multi: true, fen: new Chess().fen(), q: '', opts: [{ x: 'a', ok: true }, { x: 'b', ok: true }, { x: 'c', fb: 'Not c.' }] }
    const { player } = open(item)
    player.pick(0)
    player.check()
    expect(words(player)).toBe('Not quite.  You’ve missed one that is true.')
    expect(player.done).toBe(false)
    player.pick(2)
    player.check()
    expect(player.getState().outcome).toBe('missed')
    expect(words(player)).toContain('Not c.')
  })
})

describe('sorting items that each have a position', () => {
  const [, item] = items.find(([id]) => id === 'bishops-tall-pawn-cures#7')! as [string, BookSort]
  const bins = item.items.map(([, bin]) => bin)
  const shown = (p: BookPlayer) => p.getState().shown
  /** The square of the piece the item on the board is about. */
  const marked = (p: BookPlayer) => Object.keys(p.getState().marks)
  const put = async (p: BookPlayer, bin: number) => {
    p.put(shown(p), bin)
    await vi.runAllTimersAsync()
  }

  it('shows each position in turn, with its bishop marked', async () => {
    const { player, results } = open(item)
    for (const [i, bin] of bins.entries()) {
      expect(shown(player)).toBe(i)
      expect(item.items[i][0]).toContain(`${marked(player)}-bishop`)
      expect(new Chess(fen(player)).get(marked(player)[0] as Square)?.type).toBe('b')
      await put(player, bin)
    }
    expect(shown(player)).toBe(bins.length - 1)
    player.check()
    expect(player.getState()).toMatchObject({ outcome: 'solved', shown: 0 })
    expect(results).toEqual([true])
    // The notes can be read again, each next to its position.
    player.turnTo(3)
    expect(marked(player)).toEqual(['g6'])
  })

  it('shows the move that led to a position, unless a piece is marked there', () => {
    const [, thoughts] = items.find(([id]) => id === 'imbalances-three-thinkers#6')! as [string, BookSort]
    const { player } = open(thoughts)
    const last = thoughts.items.map((_, i) => {
      player.turnTo(i)
      return player.getState().board.last?.join('')
    })
    expect(last).toEqual(['c7c6', 'b1c3', 'e7e5', 'c8f5', 'f6e4'])
    const bishops = open(item).player
    bishops.turnTo(4)
    expect(bishops.getState().board.last).toBeUndefined()
  })

  it('goes back to what still needs an answer', async () => {
    const { player } = open(item)
    player.turnTo(2)
    await put(player, bins[2])
    expect(shown(player)).toBe(3)
    player.check()
    expect(shown(player)).toBe(0)
    expect(words(player)).toBe('Choose a bin for every item first.')
    for (const i of [0, 1]) await put(player, (bins[i] + 1) % 3)
    for (const i of [3, 4]) await put(player, bins[i])
    player.check()
    expect(words(player)).toContain('3 of 5 right.')
    expect(shown(player)).toBe(0)
    await put(player, bins[0])
    expect(shown(player)).toBe(1)
    await put(player, bins[1])
    player.check()
    expect(player.getState()).toMatchObject({ outcome: 'solved', note: { label: 'Got it.' } })
  })

  it('stays on a position while moves are tried out there', async () => {
    const { player } = open(item)
    player.put(0, bins[0])
    player.explore()
    await vi.runAllTimersAsync()
    expect(shown(player)).toBe(0)
    expect(player.getState().sandbox?.board.fen).toBe(fen(player))
  })
})

describe('on the way to the answer', () => {
  const praised = moveSteps.flatMap(([id, item]) => item.seq.flatMap(({ alt = {} }, n) => Object.keys(alt).map((san) => ({ id, item, n, san }))))

  it.each(praised.map((a) => [`${a.id} ${a.san}`, a] as const))('%s is praised, then the main line is played', async (_, { item, n, san }) => {
    const { player, results } = open(item)
    for (const { ok } of item.seq.slice(0, n)) await play(player, ok[0])
    await play(player, san)
    expect(words(player)).toContain('Main line: ')
    for (const { ok } of item.seq.slice(n + 1)) await play(player, ok[0])
    expect(player.getState().outcome).toBe('solved')
    expect(results).toEqual([true])
  })

  it.each(moveSteps)('%s: hints end with the piece to move', (_, item) => {
    const { player } = open(item)
    const { hints = [], ok } = item.seq[0]
    for (let i = 0; i <= hints.length; i++) player.hint()
    expect(player.outOfHints).toBe(true)
    expect(player.getState().marks[playSan(new Chess(fen(player)), ok[0])!.from]).toBe('y')
  })

  it('leaves the exercise alone while moves are tried out', async () => {
    const [, item] = moveSteps[0]
    const { player, results } = open(item)
    const start = fen(player)
    player.explore()
    const [first] = new Chess(start).moves({ verbose: true })
    player.move(first.from, first.to)
    expect(player.getState().sandbox?.board.fen).toBe(first.after)
    expect(fen(player)).toBe(start)
    player.undo()
    expect(player.getState().sandbox?.board.fen).toBe(start)
    player.leave()
    expect(player.getState().sandbox).toBeNull()
    await solve(player)
    expect(results).toEqual([true])
  })

  it('steps through the variations of a line', () => {
    const [, item] = items.find(([id]) => id === 'imbalances-initiative#3')!
    const { player } = open(item)
    const start = fen(player)
    for (const [tab, moves] of player.variations.entries()) {
      player.go(0, tab)
      expect(fen(player)).toBe(start)
      player.go(99)
      expect(player.getState().ply).toBe(moves.length)
      expect(fen(player)).toBe(moves.at(-1)!.mv.after)
    }
    expect(player.done).toBe(true)
  })
})
