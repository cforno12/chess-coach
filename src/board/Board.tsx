import { Chessground } from 'chessground'
import type { Api } from 'chessground/api'
import type { Config } from 'chessground/config'
import type { DrawShape } from 'chessground/draw'
import type { Key } from 'chessground/types'
import { useEffect, useRef, useState } from 'react'
import 'chessground/assets/chessground.base.css'
import 'chessground/assets/chessground.brown.css'
import 'chessground/assets/chessground.cburnett.css'
import './board.css'
import type { Chess } from 'chess.js'
import type { ShapeSpec } from '../content/types'
import { useProgress } from '../store/progress'

export type Promo = 'q' | 'r' | 'b' | 'n'

export interface BoardProps {
  fen: string
  orientation?: 'white' | 'black'
  lastMove?: [string, string]
  /** Rules engine for the shown position; enables legal-move dots and check highlight. */
  chess?: Chess | null
  /** Side the learner may move. Omit for a view-only board. */
  movable?: 'white' | 'black' | 'both'
  onMove?: (from: string, to: string, promotion?: Promo) => void
  /** Called when a square is clicked (used by "click the squares" exercises). */
  onSquare?: (square: string) => void
  shapes?: ShapeSpec[]
  /** square -> css class (mark, picked, right, wrong) */
  squareClasses?: Record<string, string>
}

export function toShapes(specs: ShapeSpec[] = []): DrawShape[] {
  return specs.map((s) => {
    const [body, brush = 'green'] = s.split(':')
    return body.length === 4
      ? { orig: body.slice(0, 2) as Key, dest: body.slice(2, 4) as Key, brush }
      : { orig: body as Key, brush }
  })
}

function legalDests(chess: Chess): Map<Key, Key[]> {
  const dests = new Map<Key, Key[]>()
  for (const m of chess.moves({ verbose: true })) {
    const list = dests.get(m.from as Key)
    if (list) list.push(m.to as Key)
    else dests.set(m.from as Key, [m.to as Key])
  }
  return dests
}

export function Board(props: BoardProps) {
  const { fen, orientation = 'white', lastMove, chess, movable, onMove, onSquare, shapes, squareClasses } = props
  const el = useRef<HTMLDivElement>(null)
  const api = useRef<Api | null>(null)
  const cb = useRef({ onMove, onSquare, chess })
  cb.current = { onMove, onSquare, chess }
  const [pending, setPending] = useState<{ from: string; to: string } | null>(null)
  // Bumped after every learner move so the board snaps back if the move was not accepted.
  const [tick, setTick] = useState(0)
  const coords = useProgress().settings.coords

  useEffect(() => {
    if (!el.current) return
    api.current = Chessground(el.current, {
      animation: { duration: 180 },
      highlight: { lastMove: true, check: true },
      draggable: { showGhost: true },
      drawable: { enabled: true, eraseOnClick: true },
      premovable: { enabled: false },
      events: {
        select: (key) => cb.current.onSquare?.(key),
      },
      movable: {
        free: false,
        showDests: true,
        events: {
          after: (from, to) => {
            const piece = cb.current.chess?.get(from as never)
            const promotes = piece?.type === 'p' && (to[1] === '8' || to[1] === '1')
            if (promotes) setPending({ from, to })
            else {
              cb.current.onMove?.(from, to)
              setTick((t) => t + 1)
            }
          },
        },
      },
    })
    return () => api.current?.destroy()
  }, [])

  useEffect(() => {
    const turn = chess ? (chess.turn() === 'w' ? 'white' : 'black') : fen.split(' ')[1] === 'b' ? 'black' : 'white'
    const canMove = !!movable && !!chess && !pending
    const config: Config = {
      fen,
      orientation,
      coordinates: coords,
      turnColor: turn,
      lastMove: lastMove as Key[] | undefined,
      check: chess?.inCheck() ? turn : false,
      selected: undefined,
      highlight: { lastMove: true, check: true, custom: new Map(Object.entries(squareClasses ?? {})) as never },
      movable: {
        free: false,
        color: canMove ? movable : undefined,
        dests: canMove ? legalDests(chess!) : new Map(),
      },
    }
    api.current?.set(config)
    api.current?.setAutoShapes(toShapes(shapes))
  }, [fen, orientation, lastMove, chess, movable, shapes, squareClasses, pending, tick, coords])

  const choose = (p: Promo | null) => {
    const mv = pending
    setPending(null)
    setTick((t) => t + 1)
    if (mv && p) onMove?.(mv.from, mv.to, p)
  }

  const promoColor = pending && pending.to[1] === '8' ? 'white' : 'black'

  return (
    <div className="board-wrap">
      <div ref={el} className="cg-board-host" data-testid="board" data-fen={fen} />
      {pending && (
        <div className="promo-backdrop" onClick={() => choose(null)}>
          <div className="promo" role="dialog" aria-label="Choose promotion piece" onClick={(e) => e.stopPropagation()}>
            {(['q', 'n', 'r', 'b'] as Promo[]).map((p) => (
              <button key={p} className="promo-btn" aria-label={`Promote to ${names[p]}`} onClick={() => choose(p)}>
                <span className={`promo-glyph ${promoColor}`}>{glyphs[p]}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

const names: Record<Promo, string> = { q: 'queen', n: 'knight', r: 'rook', b: 'bishop' }
const glyphs: Record<Promo, string> = { q: '♛', n: '♞', r: '♜', b: '♝' }
