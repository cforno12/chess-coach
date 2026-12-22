import { Chessground } from '@lichess-org/chessground'
import type { Api } from '@lichess-org/chessground/api'
import type { Config } from '@lichess-org/chessground/config'
import type { DrawShape } from '@lichess-org/chessground/draw'
import type { Key } from '@lichess-org/chessground/types'
import { useEffect, useRef, useState } from 'react'
import '@lichess-org/chessground/assets/chessground.base.css'
import '@lichess-org/chessground/assets/chessground.cburnett.css'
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
  /** What the learner is pointing at in the coach text: an arrow for a move, tinted squares for coordinates. */
  hover?: { arrow?: [string, string]; squares: string[] }
  /** The position is not the current one: it only stays while the learner points at a move that belongs there. */
  preview?: boolean
}

export function toShapes(specs: ShapeSpec[] = []): DrawShape[] {
  return specs.map((s) => {
    const [body, brush = 'green'] = s.split(':')
    return body.length === 4
      ? { orig: body.slice(0, 2) as Key, dest: body.slice(2, 4) as Key, brush }
      : { orig: body as Key, brush }
  })
}

/** Empties every arrow and circle at once, without a redraw. */
function clearDrawings(ground: Api) {
  Object.assign(ground.state.drawable, { autoShapes: [], shapes: [], current: undefined })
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
  const { fen, orientation = 'white', lastMove, chess, movable, onMove, onSquare, shapes, squareClasses, hover, preview = false } = props
  const el = useRef<HTMLDivElement>(null)
  const api = useRef<Api | null>(null)
  const cb = useRef({ onMove, onSquare, chess })
  cb.current = { onMove, onSquare, chess }
  const [pending, setPending] = useState<{ from: string; to: string } | null>(null)
  // Bumped after every learner move so the board snaps back if the move was not accepted.
  const [tick, setTick] = useState(0)
  const coords = useProgress().settings.coords
  /** False while the board has no size, e.g. while React hides the old page as the next one loads. */
  const shown = useRef(true)
  /** The position the board is created with; later changes go through the update effect below. */
  const first = useRef({ fen, orientation, coords })
  const [shownTick, setShownTick] = useState(0)
  const wasPreview = useRef(false)

  useEffect(() => {
    const host = el.current
    if (!host) return
    // Start on the real position: without it the board begins at the initial setup and the pieces slide across.
    const start = first.current
    const ground = Chessground(host, {
      fen: start.fen,
      orientation: start.orientation,
      coordinates: start.coords,
      animation: { duration: 180 },
      highlight: { lastMove: true, check: true },
      draggable: { showGhost: true },
      drawable: {
        enabled: true,
        eraseOnMovablePieceClick: true,
        // Book diagram colours: amber for moves, red for threats, ink blue for support; the hover pointer is dark ink.
        brushes: {
          green: { key: 'g', color: '#e29d3e', opacity: 0.95, lineWidth: 10 },
          red: { key: 'r', color: '#d9452a', opacity: 0.9, lineWidth: 10 },
          blue: { key: 'b', color: '#2f5f8f', opacity: 0.85, lineWidth: 10 },
          // The book lessons use green, red, blue and yellow side by side, so theirs are further apart.
          bookGreen: { key: 'bg', color: '#1f9d4d', opacity: 1, lineWidth: 10 },
          bookBlue: { key: 'bb', color: '#2f55d4', opacity: 1, lineWidth: 10 },
          bookYellow: { key: 'by', color: '#f5b916', opacity: 1, lineWidth: 10 },
          hover: { key: 'hv', color: '#3f0a06', opacity: 0.72, lineWidth: 12 },
        } as never,
      },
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
    api.current = ground
    // Chessground computes arrow coordinates from the board's size, so on a hidden (0 x 0) board they come out as
    // NaN and the browser logs errors. Drop the arrows the moment the board loses its size, before chessground
    // redraws, and put them back once it is visible again.
    const ro = new ResizeObserver(([entry]) => {
      const visible = entry.contentRect.width > 0 && entry.contentRect.height > 0
      if (visible === shown.current) return
      shown.current = visible
      if (!visible) clearDrawings(ground)
      if (visible) setShownTick((t) => t + 1)
    })
    ro.observe(host)
    return () => {
      ro.disconnect()
      // A redraw may still be scheduled for the next frame, and chessground runs it even after destroy(). On a
      // detached board every size is 0, so arrows would get NaN coordinates: leave it nothing to draw.
      clearDrawings(ground)
      ground.destroy()
    }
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
      // A preview comes and goes at once: sliding pieces would look like moves being played.
      animation: { enabled: !preview && !wasPreview.current },
      check: chess?.inCheck() ? turn : false,
      selected: undefined,
      movable: {
        free: false,
        color: canMove ? movable : undefined,
        dests: canMove ? legalDests(chess!) : new Map(),
      },
    }
    wasPreview.current = preview
    api.current?.set(config)
  }, [fen, orientation, lastMove, chess, movable, pending, tick, coords, preview])

  // Tints and arrows live in their own effect so that hovering the text never resets the position or a selected piece.
  useEffect(() => {
    const custom = new Map(Object.entries(squareClasses ?? {}))
    for (const sq of hover?.squares ?? []) custom.set(sq, custom.has(sq) ? `${custom.get(sq)} hover` : 'hover')
    api.current?.set({ highlight: { custom: custom as never } })
    const extra: DrawShape[] = hover?.arrow ? [{ orig: hover.arrow[0] as Key, dest: hover.arrow[1] as Key, brush: 'hover' }] : []
    if (shown.current) api.current?.setAutoShapes([...toShapes(shapes), ...extra])
  }, [shapes, squareClasses, hover, shownTick])

  const choose = (p: Promo | null) => {
    const mv = pending
    setPending(null)
    setTick((t) => t + 1)
    if (mv && p) onMove?.(mv.from, mv.to, p)
  }

  const promoColor = pending && pending.to[1] === '8' ? 'white' : 'black'

  return (
    <div className={`board-wrap ${preview ? 'preview' : ''}`}>
      <div ref={el} className="cg-board-host" data-testid="board" data-fen={fen} />
      {preview && <span className="preview-tag">Preview</span>}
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
