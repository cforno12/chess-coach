import type { Chess, Square } from 'chess.js'

/** The squares behind each side's own pawns, file by file. Where a file has no pawns, the halves of the board. */
export function territory(chess: Chess): Record<string, 'w' | 'b'> {
  const lands: Record<string, 'w' | 'b'> = {}
  for (const file of 'abcdefgh') {
    let white = 0
    let black = 9
    for (let rank = 1; rank <= 8; rank++) {
      const p = chess.get(`${file}${rank}` as Square)
      if (p?.type !== 'p') continue
      if (p.color === 'w') white = Math.max(white, rank)
      else black = Math.min(black, rank)
    }
    const whiteTop = white || (black < 9 ? black - 1 : 4)
    const blackBottom = black < 9 ? black : white ? white + 1 : 5
    for (let rank = 1; rank <= 8; rank++) {
      if (rank <= whiteTop) lands[file + rank] = 'w'
      else if (rank >= blackBottom) lands[file + rank] = 'b'
    }
  }
  return lands
}
