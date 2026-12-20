import { useId, type CSSProperties, type ReactNode } from 'react'

/**
 * Flat piece silhouettes in the style of a printed chess book.
 * Shapes are the black pieces of Colin M. L. Burnett's set (GPL-2.0-or-later), the same art chessground
 * draws on the board, with the light detail lines left out so each piece reads as one solid shape.
 */
export type PieceName = 'king' | 'queen' | 'rook' | 'bishop' | 'knight' | 'pawn'

const shapes: Record<PieceName, ReactNode> = {
  pawn: (
    <path d="M22.5 9c-2.21 0-4 1.79-4 4 0 .89.29 1.71.78 2.38C17.33 16.5 16 18.59 16 21c0 2.03.94 3.84 2.41 5.03-3 1.06-7.41 5.55-7.41 13.47h23c0-7.92-4.41-12.41-7.41-13.47 1.47-1.19 2.41-3 2.41-5.03 0-2.41-1.33-4.5-3.28-5.62.49-.67.78-1.49.78-2.38 0-2.21-1.79-4-4-4z" />
  ),
  knight: (
    <>
      <path d="M22 10c10.5 1 16.5 8 16 29H15c0-9 10-6.5 8-21" />
      <path d="M24 18c.38 2.91-5.55 7.37-8 9-3 2-2.82 4.34-5 4-1.042-.94 1.41-3.04 0-3-1 0 .19 1.23-1 2-1 0-4.003 1-4-4 0-2 6-12 6-12s1.89-1.9 2-3.5c-.73-.994-.5-2-.5-3 1-1 3 2.5 3 2.5h2s.78-1.992 2.5-3c1 0 1 3 1 3" />
    </>
  ),
  bishop: (
    <>
      <path d="M9 36c3.39-.97 10.11.43 13.5-2 3.39 2.43 10.11 1.03 13.5 2 0 0 1.65.54 3 2-.68.97-1.65.99-3 .5-3.39-.97-10.11.46-13.5-1-3.39 1.46-10.11.03-13.5 1-1.354.49-2.323.47-3-.5 1.354-1.94 3-2 3-2z" />
      <path d="M15 32c2.5 2.5 12.5 2.5 15 0 .5-1.5 0-2 0-2 0-2.5-2.5-4-2.5-4 5.5-1.5 6-11.5-5-15.5-11 4-10.5 14-5 15.5 0 0-2.5 1.5-2.5 4 0 0-.5.5 0 2z" />
      <path d="M25 8a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0z" />
    </>
  ),
  rook: (
    <>
      <path d="M9 39h27v-3H9v3zm3.5-7l1.5-2.5h17l1.5 2.5h-20zm-.5 4v-4h21v4H12z" />
      <path d="M14 29.5v-13h17v13H14z" />
      <path d="M14 16.5L11 14h23l-3 2.5H14zM11 14V9h4v2h5V9h5v2h5V9h4v5H11z" />
    </>
  ),
  queen: (
    <>
      <circle cx="6" cy="12" r="2.75" />
      <circle cx="14" cy="9" r="2.75" />
      <circle cx="22.5" cy="8" r="2.75" />
      <circle cx="31" cy="9" r="2.75" />
      <circle cx="39" cy="12" r="2.75" />
      <path d="M9 26c8.5-1.5 21-1.5 27 0l2.5-12.5L31 25l-.3-14.1-5.2 13.6-3-14.5-3 14.5-5.2-13.6L14 25 6.5 13.5 9 26z" />
      <path d="M9 26c0 2 1.5 2 2.5 4 1 1.5 1 1 .5 3.5-1.5 1-1.5 2.5-1.5 2.5-1.5 1.5.5 2.5.5 2.5 6.5 1 16.5 1 23 0 0 0 1.5-1 0-2.5 0 0 .5-1.5-1-2.5-.5-2.5-.5-2 .5-3.5 1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0z" />
    </>
  ),
  king: (
    <>
      <path d="M22.5 11.63V6M20 8h5" fill="none" strokeWidth={2.2} strokeLinecap="butt" />
      <path d="M22.5 25s4.5-7.5 3-10.5c0 0-1-2.5-3-2.5s-3 2.5-3 2.5c-1.5 3 3 10.5 3 10.5" />
      <path d="M11.5 37c5.5 3.5 15.5 3.5 21 0v-7s9-4.5 6-10.5c-4-6.5-13.5-3.5-16 4V27v-3.5c-3.5-7.5-13-10.5-16-4-3 6 5 10 5 10V37z" />
    </>
  ),
}

/** The piece drawn in a 45×45 box, filled with currentColor. */
export function PieceShape({ piece }: { piece: PieceName }) {
  return (
    <g fill="currentColor" stroke="currentColor" strokeWidth={1.5} strokeLinejoin="round" strokeLinecap="round">
      {shapes[piece]}
    </g>
  )
}

interface SilhouetteProps {
  piece: PieceName
  size?: number | string
  className?: string
  title?: string
  style?: CSSProperties
}

/** A single flat piece in the current text colour. */
export function Silhouette({ piece, size = '1em', className, title, style }: SilhouetteProps) {
  return (
    <svg
      viewBox="4 4 37 37"
      width={size}
      height={size}
      className={className}
      style={style}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      <PieceShape piece={piece} />
    </svg>
  )
}

const safeId = (id: string) => id.replace(/[^a-zA-Z0-9_-]/g, '')

interface SplitProps {
  piece: PieceName
  size?: number | string
  className?: string
  /** Paint the two halves of the background too (a square tile); otherwise only the piece is drawn, for laying over a split band. */
  tile?: boolean
  /** Which side is dark. The piece always takes the opposite colours to the ground behind it. */
  darkSide?: 'left' | 'right'
  /** Stand the piece, larger, on the bottom edge (for bands) instead of centring it. */
  stand?: boolean
  title?: string
}

/**
 * The two-tone emblem: a ground split down the middle into dark and light, with the piece drawn in the
 * reverse colours on each half.
 */
export function SplitEmblem({ piece, size = 96, className, tile = true, darkSide = 'right', stand = false, title }: SplitProps) {
  const id = safeId(useId())
  const dark = 'var(--emblem-dark)'
  const light = 'var(--emblem-light)'
  const left = darkSide === 'left' ? dark : light
  const right = darkSide === 'left' ? light : dark
  // The 45-unit piece box: centred at scale 1.6, or at scale 2.2 with its base (y = 39.5) on the bottom edge.
  const place = stand ? 'translate(0.5 13.1) scale(2.2)' : 'translate(14 12) scale(1.6)'
  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      className={className}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      <defs>
        <clipPath id={`${id}l`}>
          <rect x="0" y="0" width="50" height="100" />
        </clipPath>
        <clipPath id={`${id}r`}>
          <rect x="50" y="0" width="50" height="100" />
        </clipPath>
      </defs>
      {tile && (
        <>
          <rect x="0" y="0" width="50" height="100" fill={left} />
          <rect x="50" y="0" width="50" height="100" fill={right} />
        </>
      )}
      <g clipPath={`url(#${id}l)`} style={{ color: right }}>
        <g transform={place}>
          <PieceShape piece={piece} />
        </g>
      </g>
      <g clipPath={`url(#${id}r)`} style={{ color: left }}>
        <g transform={place}>
          <PieceShape piece={piece} />
        </g>
      </g>
    </svg>
  )
}

/** A round sticker, like the badge on a book cover. */
export function Seal({ children, className = '', label }: { children: ReactNode; className?: string; label?: string }) {
  return (
    <div className={`seal ${className}`} role={label ? 'img' : undefined} aria-label={label}>
      <div className="seal-inner">{children}</div>
    </div>
  )
}

const lineup: PieceName[] = ['pawn', 'knight', 'bishop', 'rook', 'queen', 'king']

/** The six pieces standing in a row on a strip of board: the hero illustration. */
export function PieceLineup({ className }: { className?: string }) {
  const cols = 12
  const w = 360
  const cell = w / cols
  const floorY = 118
  return (
    <svg viewBox={`0 0 ${w} 160`} className={className} aria-hidden>
      {Array.from({ length: cols * 2 }, (_, i) => {
        const r = Math.floor(i / cols)
        const c = i % cols
        return (
          <rect
            key={i}
            x={c * cell}
            y={floorY + r * 21}
            width={cell}
            height={21}
            fill={(r + c) % 2 ? 'var(--floor-dark)' : 'var(--floor-light)'}
          />
        )
      })}
      {lineup.map((p, i) => {
        const size = 58 + i * 4
        const x = 6 + i * 56 + (58 - size) / 2
        return (
          <g key={p} transform={`translate(${x} ${floorY + 6 - size}) scale(${size / 37}) translate(-4 -4)`} style={{ color: p === 'pawn' ? 'var(--accent)' : 'var(--lineup-piece)' }}>
            <PieceShape piece={p} />
          </g>
        )
      })}
    </svg>
  )
}
