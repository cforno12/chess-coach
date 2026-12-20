import { Chess } from 'chess.js'
import { describe, expect, it } from 'vitest'
import { resolveStep } from '../content/position'
import { resolve, tokenize, type Token } from './notation'

const tokens = (text: string) => tokenize(text).filter((p): p is Token => typeof p !== 'string')

/** Resolves every token of `text` against the position a step with these fields would show. */
function at(text: string, step: { fen?: string; moves?: string } = {}) {
  const r = resolveStep(step)
  const ctx = { chess: r.chess, history: r.chess?.history({ verbose: true }) ?? [] }
  return Object.fromEntries(tokens(text).map((t) => [t.text, resolve(t, ctx)]))
}

const GOLDEN = 'rnbqkbnr/pppppppp/8/8/2BPPB2/2N2N2/PPPQ1PPP/3RR1K1 w kq - 0 1'

describe('tokenize', () => {
  it('finds the squares and moves in the golden-moves text', () => {
    const t = tokens('Both centre pawns go two squares (e4, d4). Knights come out toward the centre (Nf3, Nc3). Bishops come out (Bc4, Bf4).')
    expect(t.map((x) => [x.text, x.kind])).toEqual([
      ['e4', 'square'],
      ['d4', 'square'],
      ['Nf3', 'move'],
      ['Nc3', 'move'],
      ['Bc4', 'move'],
      ['Bf4', 'move'],
    ])
  })

  it('keeps the text around the tokens intact', () => {
    const text = 'After 1. e4 e5 White plays **2. Qh5**, eyeing f7.'
    expect(tokenize(text).map((p) => (typeof p === 'string' ? p : p.text)).join('')).toBe(text)
  })

  it('reads numbered lines: colours alternate and bare coordinates are pawn moves', () => {
    const t = tokens('1. e4 e5 2. Nf3 Nc6 3. Bb5 is the Ruy López')
    expect(t.map((x) => [x.text, x.kind, x.color])).toEqual([
      ['e4', 'move', 'w'],
      ['e5', 'move', 'b'],
      ['Nf3', 'move', 'w'],
      ['Nc6', 'move', 'b'],
      ['Bb5', 'move', 'w'],
    ])
    expect(t[4].line).toEqual(['e4', 'e5', 'Nf3', 'Nc6', 'Bb5'])
  })

  it('knows a black move by its dots, and ends a line at punctuation', () => {
    const t = tokens('With 1...c5 Black plays the Sicilian. After 1. d4, e5 is a gambit.')
    expect(t.map((x) => [x.text, x.kind, x.color])).toEqual([
      ['c5', 'move', 'b'],
      ['d4', 'move', 'w'],
      ['e5', 'square', undefined],
    ])
  })

  it('reads captures, promotions, castling and annotations', () => {
    expect(tokens('Nxd4, cxd4, exd8=Q+, O-O, O-O-O, Qxf7# and Nf6?!').map((x) => [x.text, x.san])).toEqual([
      ['Nxd4', 'Nxd4'],
      ['cxd4', 'cxd4'],
      ['exd8=Q+', 'exd8=Q'],
      ['O-O', 'O-O'],
      ['O-O-O', 'O-O-O'],
      ['Qxf7#', 'Qxf7'],
      ['Nf6?!', 'Nf6'],
    ])
  })

  it('ignores words that only look like notation', () => {
    expect(tokens('The d-pawn, the c-file, 8 levels, Chapter 13, a4b5 and Be careful.')).toEqual([])
  })
})

describe('resolve', () => {
  it('lights up squares, and pieces already standing on their square', () => {
    const r = at('(e4, d4) (Nf3, Nc3) (Bc4, Bf4)', { fen: GOLDEN })
    expect(r.e4).toEqual({ squares: ['e4'] })
    expect(r.Nf3).toEqual({ squares: ['f3'] })
    expect(r.Bf4).toEqual({ squares: ['f4'] })
  })

  it('replays a numbered line from the start', () => {
    const r = at('1. e4 e5 2. Nf3 Nc6 3. Bb5')
    expect(r.e5.arrow).toEqual(['e7', 'e5'])
    expect(r.Bb5.arrow).toEqual(['f1', 'b5'])
  })

  it('uses the moves that led to the position', () => {
    expect(at('White plays 2. Qh5', { moves: 'e4 e5 Qh5' }).Qh5.arrow).toEqual(['d1', 'h5'])
    expect(at('With 1...c5 Black', { moves: 'e4 c5' }).c5.arrow).toEqual(['c7', 'c5'])
  })

  it('shows a move for the side not to move', () => {
    expect(at('Qxf7 would be checkmate', { moves: 'e4 e5 Qh5 Nc6 Bc4' }).Qxf7.arrow).toEqual(['h5', 'f7'])
  })

  it('shows a legal move in the current position', () => {
    expect(at('Play Nf3.').Nf3.arrow).toEqual(['g1', 'f3'])
    expect(at('Now O-O.', { moves: 'e4 e5 Nf3 Nc6 Bc4 Bc5' })['O-O'].arrow).toEqual(['e1', 'g1'])
  })

  it('falls back to the destination when there is no position', () => {
    const t = tokens('Nf3')[0]
    expect(resolve(t, { chess: null, history: [] })).toEqual({ squares: ['f3'] })
    expect(resolve(tokens('O-O')[0], { chess: new Chess('4k3/8/8/8/8/8/8/4K3 b - - 0 1'), history: [] })).toEqual({ squares: ['g8'] })
  })
})
