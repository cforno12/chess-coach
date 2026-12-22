import { Chess } from 'chess.js'
import { describe, expect, it } from 'vitest'
import { readAnalysis, type Analysis, type PvLine } from './stockfish'
import { commentOn, cut, grade, material, materialText, playUci, score, uci, verdict, winPct } from './verdict'

const START = new Chess().fen()
const plain = (html = '') => html.replace(/<[^>]*>/g, '')
const move = (fen: string, san: string) => new Chess(fen).move(san)
/** The moves as chess.js plays them, from SAN. */
const line = (fen: string, sans: string) => {
  const g = new Chess(fen)
  return sans.split(' ').map((san) => g.move(san))
}
/** What the engine would say of a line, given as SAN. */
const pv = (fen: string, sans: string, cp: number, mate: number | null = null): PvLine => {
  const moves = line(fen, sans).map(uci)
  return { uci: moves[0], cp: mate === null ? cp : mate > 0 ? 100_000 - mate : -100_000 - mate, mate, depth: 18, pv: moves }
}
const seen = (...lines: PvLine[]): Analysis => ({ depth: 18, lines })

describe('reading the engine', () => {
  it('keeps the last score of each line and skips bounds', () => {
    const r = readAnalysis([
      'info string NNUE evaluation using nn.nnue',
      'info depth 9 multipv 1 score cp 12 nodes 1 pv e2e4 e7e5',
      'info depth 10 multipv 1 score cp 31 nodes 2 pv e2e4 c7c5',
      'info depth 10 multipv 2 score mate -2 nodes 2 pv g2g4 e7e5 f2f3 d8h4',
      'info depth 11 multipv 1 score cp 90 lowerbound nodes 3 pv d2d4',
      'bestmove e2e4 ponder c7c5',
    ])!
    expect(r.depth).toBe(10)
    expect(r.lines.map((l) => [l.uci, l.cp, l.mate])).toEqual([
      ['e2e4', 31, null],
      ['g2g4', -99_998, -2],
    ])
    expect(readAnalysis(['bestmove (none)'])).toBeNull()
  })

  it('gives the score from White\'s side', () => {
    expect(score(pv(START, 'e4', 34), 'w')).toEqual({ white: winPct(34), label: '+0.3' })
    expect(score(pv(START, 'e4', 120), 'b')).toEqual({ white: winPct(-120), label: '−1.2' })
    expect(score(pv(START, 'e4', 0), 'b').label).toBe('0.0')
    expect(score(pv(START, 'e4', 0, 3), 'w').label).toBe('#3')
    expect(score(pv(START, 'e4', 0, 3), 'b').label).toBe('#−3')
  })

  it('grades a move by the winning chances it gives away', () => {
    expect([9, 10, 20, 30].map(grade)).toEqual([null, 'inaccuracy', 'mistake', 'blunder'])
    expect(winPct(0)).toBe(50)
    expect(winPct(-300) + winPct(300)).toBeCloseTo(100)
  })
})

describe('what a line wins', () => {
  // White's queen can take a protected pawn, or trade itself for the rook on d8.
  const fen = '3r2k1/pp3ppp/2p5/3p4/8/3Q4/PP3PPP/3R2K1 w - - 0 1'
  const gain = (sans: string, who: 'you' | 'White' = 'you') => materialText(material(line(fen, sans), 'w'), who)

  it('counts what changes hands', () => {
    expect(gain('Qxd5 cxd5 Rxd5')).toBe('you lose a queen for two pawns')
    expect(gain('Qxd5 cxd5', 'White')).toBe('White loses a queen for a pawn')
    expect(gain('Qf3 Kf8')).toBe('')
    expect(materialText({ won: { r: 1, p: 2 }, lost: {}, net: 7 }, 'you')).toBe('you win a rook and two pawns')
    expect(materialText({ won: { b: 1 }, lost: { n: 1 }, net: 0 }, 'you')).toBe('you trade a knight for a bishop')
  })

  it('leaves out even trades', () => {
    const trade = line('3r2k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1', 'Rxd8+')
    expect(materialText(material(trade, 'w'), 'you')).toBe('you win a rook')
    const both = line('3rr1k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1', 'Rxd8 Rxd8')
    expect(materialText(material(both, 'w'), 'you')).toBe('')
  })

  it('shows a line until nothing is hanging', () => {
    expect(cut(line(START, 'e4 e5 Nf3 Nc6 Bb5 a6 Ba4'))).toBe(4)
    expect(cut(line(START, 'e4 d5 exd5 Qxd5 Nc3 Qd8 d4'))).toBe(4)
    expect(cut(line(fen, 'Qxd5 cxd5 Rxd5 Rxd5'))).toBe(4)
  })
})

describe('comparing a move with the one asked for', () => {
  const compare = (fen: string, asked: PvLine, mine: PvLine, depth = 18) => {
    const [a, m] = [asked, mine].map((l) => playUci(fen, l.pv, 1)[0])
    return verdict({ depth, lines: [asked, mine] }, a, m, 'the lesson’s move')
  }
  const say = (...args: Parameters<typeof compare>) => plain(compare(...args)?.html)

  it('explains what a worse move costs', () => {
    const fen = '3r2k1/pp3ppp/2p5/3p4/8/3Q4/PP3PPP/3R2K1 w - - 0 1'
    const v = compare(fen, pv(fen, 'Qf3', 350), pv(fen, 'Qxd5 cxd5 Kf1 Kf8 Ke2', -550))!
    expect(plain(v.html)).toBe('Stockfish: blunder, about 9.0 pawns worse than the lesson’s move. Its line: 1.Qxd5 cxd5, and you lose a queen for a pawn.')
    expect(v.line.map((m) => m.san)).toEqual(['Qxd5', 'cxd5'])
  })

  it('plays out a mate that was allowed', () => {
    const fen = 'rnbqkbnr/pppp1ppp/8/4p3/8/5P2/PPPPP1PP/RNBQKBNR w KQkq - 0 2'
    const v = compare(fen, pv(fen, 'e4', -60), pv(fen, 'g4 Qh4#', 0, -1))!
    expect(plain(v.html)).toBe('Stockfish: blunder. g4 allows mate in 1: 2.g4 Qh4#.')
    expect(v.line.length).toBe(2)
  })

  it('has nothing to play out when the move is fine', () => {
    expect(say(START, pv(START, 'e4', 30), pv(START, 'd4', 28))).toBe('Stockfish: no tactical problem: it rates d4 close to the lesson’s move. The difference is the plan, not tactics.')
    expect(say(START, pv(START, 'e4', -100), pv(START, 'd4', 60))).toMatch(/at least as highly as the lesson’s move\. This exercise is after one particular idea/)
    expect(say(START, pv(START, 'e4', 1200), pv(START, 'd4', 700))).toBe('Stockfish: d4 keeps a winning position, so it isn’t a blunder, but the lesson’s move is cleaner.')
    expect(say(START, pv(START, 'e4', 0, 2), pv(START, 'd4', 0, 4))).toBe('Stockfish: d4 also forces mate, though more slowly (in 4).')
    expect(say(START, pv(START, 'e4', 0, 2), pv(START, 'd4', 300))).toBe('Stockfish: the lesson’s move leads to a forced mate; d4 lets the opponent off the hook.')
  })

  it('keeps quiet until it has looked deep enough', () => {
    expect(compare(START, pv(START, 'e4', 30), pv(START, 'g4', -120), 9)).toBeNull()
  })
})

describe('commenting on a move that was tried out', () => {
  const e4 = move(START, 'e4')
  const after = e4.after

  it('praises, shrugs or explains', () => {
    const before = seen(pv(START, 'd4 d5', 30))
    expect(plain(commentOn(move(START, 'd4'), before, seen(pv(move(START, 'd4').after, 'd5', -30)), true))).toBe('d4 is Stockfish’s top choice.')
    expect(plain(commentOn(e4, before, seen(pv(after, 'e5', -25)), true))).toBe('e4 is fine: Stockfish’s evaluation hardly changes.')
    const g4 = move(START, 'g4')
    const bad = seen(pv(g4.after, 'd5 h3 e5', 150))
    expect(plain(commentOn(g4, before, bad, true))).toBe('g4 is an inaccuracy. Stockfish’s line: 1.g4 d5 2.h3 e5. Better was d4.')
    expect(plain(commentOn(g4, before, bad, false))).not.toContain('Better was')
  })
})
