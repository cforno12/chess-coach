import { Chess, type Square } from 'chess.js'
import { describe, expect, it } from 'vitest'
import { norm } from '../../ui/notation'
import { chapters, getLesson, testCards } from '../index'
import type { BookStep } from '../types'
import { playSan, scanText, splitMove, stepContext, wrongContext, type Context } from './movetext'
import { itemPage, type BookItem, type Drawing } from './types'

const books = chapters.filter((c) => c.test)
/** Every step of the book lessons and tests. */
const steps = books.flatMap((c) => [...c.lessons.flatMap((l) => l.steps), ...testCards(c)!]) as BookStep[]

const SQUARE = /^[a-h][1-8]$/
/** "White’s c4-bishop" */
const NAMED_PIECE = /(White|Black)’s ([a-h][1-8])-(pawn|knight|bishop|rook|queen|king)/g
const PIECES: Record<string, string> = { pawn: 'p', knight: 'n', bishop: 'b', rook: 'r', queen: 'q', king: 'k' }
/** The markup the texts may use. Anything else in angle brackets, and any entity, is a slip. */
const MARKUP = /<\/?(?:p|b|i|ol|ul|li)>|<br>|<p class="(?:how|rule)">|<ol class="(?:imb|steps3)">|<b class="vo [mpo]">/g

/**
 * Moves in the texts that can't be shown on the board, because they were played before the diagram or never could be.
 * They stay plain text. A new one is often a typo, or a FEN without the book's move number.
 */
const NO_POSITION = {
  'imbalances-pawn-structure#2': '2.b8=Q',
  'imbalances-development#2': '6…Nf6?! 6…e6 6…a6 7.e5!',
  'imbalances-initiative#0': '1.Nh4 2.Ng6',
  'imbalances-initiative#2': '…Qxf2+',
  'imbalances-planning#1': 'Bd6 Re6 Ne4',
  'imbalances-three-thinkers#2': '4…Nxc6',
  'imbalances-three-thinkers#6': '…e5 …e4',
  'imbalances-talk-to-the-board#1': '…g6',
  'imbalances-talk-to-the-board#3': 'Qh6+',
  'imbalances-talk-to-the-board#4': 'Qh8+ Qf6',
  'imbalances-talk-to-the-board#8': 'Bf4',
  'bishops-useful-bishop#4': '…Bb5 …Ba4',
  'bishops-tall-pawn#4': '…Bxh4',
  'bishops-tall-pawn-cures#1': '13…Re8 Bh6 13…Re8',
  'bishops-tall-pawn-cures#5': '17.Bh6??',
  'bishops-opposite-bishops#1': '…Bxh5',
  'bishops-opposite-bishops#4': '34.Nxe5',
  'bishops-test#1': '30.Bg4? Bxf2! 31.Qe2',
  'knights-knight-ranks#6': 'Rd6',
  'knights-knight-posts#0': 'Nf6+',
  'knights-knight-posts#4': '…Nb4',
  'knights-knight-posts#10': '21.Qxa8 Nf7+ Qxa8',
  'knights-anti-knight#8': '…Nf7',
  'knights-test#6': 'Nc4 22.Nb1!',
}

/**
 * Answers that can be read on an earlier card all the same: only learners who play 17.Bh6?? there see 17…g5, as the
 * reason why it fails.
 */
const TOLD_EARLIER = ['bishops-tall-pawn-cures#5: g5']

interface Text {
  html: string
  ctx: Context
  /** The position it is read in. */
  at: string
}

/** Every text of a step in which moves and squares can be pointed at, read the way BookPlayer reads it. */
function texts(item: BookItem): Text[] {
  const ctx = stepContext(item)
  const { spine, start } = ctx
  const out: Text[] = []
  const add = (at: string, ...html: (string | undefined)[]) => out.push(...html.filter((h) => !!h).map((h) => ({ html: h!, ctx, at })))
  const here = spine[start]
  add(here, item.body, ...(item.views ?? []).map((v) => v.text))
  add(spine.at(-1)!, item.after?.text)
  if ('q' in item) add(here, item.q)
  if (item.t === 'choice') add(here, ...item.opts.flatMap((o) => [o.x, o.fb]))
  if (item.t === 'sort') {
    item.items.forEach(([text, , why], i) => {
      const own = stepContext(itemPage(item, i))
      for (const html of [text, why]) out.push({ html, ctx: own, at: own.spine[own.start] })
    })
  }
  if (item.t === 'square') add(here, item.nudge, ...Object.values(item.near ?? {}))
  if (item.t === 'line') {
    item.lines.forEach((l, tab) => {
      const own = stepContext(item, tab)
      l.moves.forEach((entry, i) => {
        const [, html] = splitMove(entry)
        if (html) out.push({ html, ctx: own, at: own.spine[start + i + 1] })
      })
    })
  }
  if (item.t === 'move') {
    let k = start
    for (const { hints = [], okfb = {}, alt = {}, wrong = {}, say, reply } of item.seq) {
      add(spine[k], item.nudge, ...hints, ...Object.values(alt))
      for (const [san, { fb, line = [san] }] of Object.entries(wrong)) out.push({ html: fb, ctx: wrongContext(ctx, spine[k], line), at: spine[k] })
      add(spine[k + 1], say, ...Object.values(okfb))
      k += reply ? 2 : 1
    }
  }
  return out
}

/** Everything wrong with a step: illegal positions and moves, bad squares, stray markup. Empty when it is sound. */
function problems(item: BookItem): string[] {
  const out: string[] = []
  const need = (ok: unknown, message: string) => {
    if (!ok) out.push(message)
  }
  const unique = (names: string[], what: string) => need(new Set(names).size === names.length, `${what} appear twice: ${names.join(', ')}`)
  const plain = (text: string | undefined) => need(!text || !/[<>&]/.test(text), `"${text}" is shown as it is, without markup`)
  const drawing = ({ arrows = [], marks = {} }: Drawing, where: string) => {
    for (const sq of [...arrows.flatMap(([from, to]) => [from, to]), ...Object.keys(marks)]) need(SQUARE.test(sq), `${where}: ${sq} is not a square`)
  }

  const g = new Chess(item.fen)
  for (const san of item.pre ?? []) need(playSan(g, san), `pre: ${san} is illegal`)
  drawing(item, 'step')
  if (item.after) drawing(item.after, 'after')
  for (const v of item.views ?? []) drawing(v, `view "${v.label}"`)
  unique((item.views ?? []).map((v) => v.label), 'views')
  for (const text of [item.title, ...(item.views ?? []).map((v) => v.label)]) plain(text)
  for (const { html } of texts(item)) need(!/[<>&]/.test(html.replace(MARKUP, '')), `unknown markup in "${html}"`)

  if (item.t === 'line') {
    for (const { name, moves } of item.lines) {
      plain(name)
      need(name || item.lines.length === 1, 'several variations need names')
      const c = new Chess(g.fen())
      for (const entry of moves) need(playSan(c, splitMove(entry)[0]), `${name ?? 'line'}: ${splitMove(entry)[0]} is illegal`)
    }
  }
  if (item.t === 'choice') {
    const right = item.opts.filter((o) => o.ok).length
    need(item.multi ? right : right === 1, `${right} right answers`)
    need(item.opts.length <= 8, 'more options than letters')
  }
  if (item.t === 'square') for (const sq of [...item.ok, ...Object.keys(item.near ?? {})]) need(SQUARE.test(sq), `${sq} is not a square`)
  if (item.t === 'sort') {
    unique(item.bins, 'bins')
    item.bins.forEach(plain)
    item.items.forEach(([text, bin], i) => {
      need(item.bins[bin], `"${text}" has no bin`)
      const page = itemPage(item, i)
      const c = new Chess(page.fen)
      for (const san of page.pre ?? []) need(playSan(c, san), `"${text}": ${san} is illegal`)
      drawing(page, `"${text}"`)
      // A piece the item names has to be on the board while the item is shown.
      for (const [name, side, sq, type] of text.matchAll(NAMED_PIECE)) {
        const piece = c.get(sq as Square)
        need(piece?.type === PIECES[type] && piece.color === (side === 'White' ? 'w' : 'b'), `"${text}": there is no such piece as ${name}`)
      }
    })
  }
  if (item.t === 'move') {
    for (const { ok, okfb = {}, alt = {}, wrong = {}, reply } of item.seq) {
      const legal = g.moves().map(norm)
      const named = [...ok, ...Object.keys(alt), ...Object.keys(wrong)].map(norm)
      // The learner's move is compared with these, so they have to be written as chess.js writes them.
      for (const san of named) need(legal.includes(san), `${san} is illegal, or written differently: ${legal.join(' ')}`)
      unique(named, 'moves')
      for (const san of Object.keys(okfb)) need(ok.includes(san), `okfb: ${san} is not an accepted move`)
      for (const [san, { line = [san] }] of Object.entries(wrong)) {
        need(norm(line[0]) === norm(san), `the refutation of ${san} starts with ${line[0]}`)
        const c = new Chess(g.fen())
        for (const m of line) need(playSan(c, m), `refutation of ${san}: ${m} is illegal`)
      }
      for (const san of ok) {
        const c = new Chess(g.fen())
        need(playSan(c, san) && c.isCheckmate() === san.includes('#'), `${san}: is it mate or not?`)
      }
      playSan(g, ok[0])
      if (reply) need(playSan(g, reply), `reply ${reply} is illegal`)
    }
  }
  return out
}

describe('lessons and tests from "How to Reassess Your Chess"', () => {
  it('has everything that was imported', () => {
    const size = books.map((c) => [c.id, c.lessons.length, c.lessons.flatMap((l) => l.steps).length, c.test!.questions.length])
    expect(size).toEqual([
      ['imbalances', 14, 75, 18],
      ['bishops', 6, 42, 7],
      ['knights', 6, 46, 9],
    ])
  })

  it.each(steps.map((s) => [s.id, s.item] as const))('%s', (_, item) => {
    expect(problems(item)).toEqual([])
  })

  it('sends every missed question back to a lesson of its chapter', () => {
    for (const c of books) for (const q of c.test!.questions) expect(getLesson(q.lessonId)?.chapterId, q.lessonId).toBe(c.id)
  })

  it('never gives away the answer to an exercise on an earlier card of the lesson', () => {
    const at = (fen: string, san: string) => `${fen.split(' ', 2).join(' ')} ${norm(san)}`
    const spoiled: string[] = []
    for (const l of books.flatMap((c) => c.lessons)) {
      const told = new Set<string>()
      for (const { id, item } of l.steps as BookStep[]) {
        const { spine, start } = stepContext(item)
        if (item.t === 'move') {
          let k = start
          for (const { ok, reply } of item.seq) {
            for (const san of ok) if (told.has(at(spine[k], san))) spoiled.push(`${id}: ${san}`)
            k += reply ? 2 : 1
          }
        }
        for (const { html, ctx, at: fen } of texts(item)) {
          for (const { placed } of scanText(html, ctx, fen).moves) if (placed) told.add(at(placed.from, placed.mv.san))
        }
        if (item.t === 'line') {
          item.lines.forEach((variation, tab) => {
            const own = stepContext(item, tab)
            variation.moves.forEach((entry, i) => told.add(at(own.spine[own.start + i], splitMove(entry)[0])))
          })
        }
      }
    }
    expect(spoiled).toEqual(TOLD_EARLIER)
  })

  it('goes on from the move before a remark in parentheses, not from the remark', () => {
    // "15.f4 Nd7 (15…Ng4 was better) 16.f5 (16.Bh3 was still possible) 16…f6": the game is the step's `pre`.
    const { item } = steps.find((s) => s.id === 'bishops-tall-pawn-cures#3')!
    const ctx = stepContext(item)
    const before = (text: string) => scanText(item.body!, ctx, ctx.spine[ctx.start]).moves.find((m) => m.text === text)?.placed?.from
    const [move14, , move15, reply15, move16, reply16] = ctx.spine
    expect(before('14.Rac1')).toBe(move14)
    expect(before('15.f4')).toBe(move15)
    expect(before('15…Ng4')).toBe(reply15)
    expect(before('16.f5')).toBe(move16)
    expect(before('16.Bh3')).toBe(move16)
    expect(before('16…f6')).toBe(reply16)
  })

  it('reads what is said about a wrong move in the line that refutes it, not after the right answer', () => {
    const at = (fen: string) => fen.split(' ', 2).join(' ')
    const astray: string[] = []
    for (const { id, item } of steps) {
      if (item.t !== 'move') continue
      const ctx = stepContext(item)
      let k = ctx.start
      for (const { ok, wrong = {}, reply } of item.seq) {
        const after = new Chess(ctx.spine[k])
        playSan(after, ok[0])
        for (const [san, { fb, line = [san] }] of Object.entries(wrong)) {
          const own = wrongContext(ctx, ctx.spine[k], line)
          const moves = scanText(fb, own, ctx.spine[k]).moves.flatMap((m) => m.placed ?? [])
          for (const { from, mv } of moves) if (at(from) === at(after.fen())) astray.push(`${id} ${san}: ${mv.san}`)
          // A move of the refutation, under the number it has there, is played where the refutation plays it.
          const g = new Chess(ctx.spine[k])
          for (const played of line.map((m) => playSan(g, m)!)) {
            for (const { from, mv } of moves) {
              const same = mv.lan === played.lan && from.split(' ')[1] === played.color && from.split(' ')[5] === played.before.split(' ')[5]
              if (same && at(from) !== at(played.before)) astray.push(`${id} ${san}: ${mv.san}`)
            }
          }
        }
        k += reply ? 2 : 1
      }
    }
    expect(astray).toEqual([])
  })

  it('finds the position of every other move in the texts', () => {
    const unplaced: Record<string, string> = {}
    for (const { id, item } of steps) {
      const left = texts(item).flatMap(({ html, ctx, at }) => scanText(html, ctx, at).moves.filter((m) => !m.placed))
      if (left.length) unplaced[id] = left.map((m) => m.text).join(' ')
    }
    expect(unplaced).toEqual(NO_POSITION)
  })
})
