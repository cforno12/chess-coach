import { Chess } from 'chess.js'
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { Board } from '../../board/Board'
import { EvalBar } from '../../board/EvalBar'
import type { BookArrow, BookColor } from '../../content/book/types'
import { lineHtml } from '../../content/book/movetext'
import type { BookStep } from '../../content/types'
import { Icon } from '../../ui/icons'
import type { StepViewProps } from '../StepView'
import { BookPlayer, type PlayerState } from './player'
import { usePointing } from './pointing'
import { territory } from './territory'
import './book.css'

const BRUSH: Record<BookColor, string> = { g: 'bookGreen', r: 'red', b: 'bookBlue', y: 'bookYellow' }
const toShapes = (arrows: BookArrow[]) => arrows.map(([from, to, color = 'g']) => `${from}${to}:${BRUSH[color]}`)

/** Text from a book lesson: HTML that is part of the app (see content/book). */
const Html = ({ html, className }: { html: string; className?: string }) => <div className={className} dangerouslySetInnerHTML={{ __html: html }} />

function statusOf(chess: Chess): string {
  if (chess.isCheckmate()) return 'Checkmate'
  if (chess.isStalemate()) return 'Stalemate'
  return `${chess.turn() === 'w' ? 'White' : 'Black'} to move${chess.inCheck() ? ' (check)' : ''}`
}

/** Plays one step of a book lesson. It takes the same props as StepView, which hands these steps over to it. */
export function BookStepView({ step, strict = false, onDone, onResult, continueLabel = 'Continue', review = false, extraActions }: StepViewProps & { step: BookStep }) {
  const [player] = useState(() => new BookPlayer(step.item, { strict, review }))
  useEffect(() => player.reportTo(onResult), [player, onResult])
  useEffect(() => () => player.dispose(), [player])
  const s = useSyncExternalStore(player.subscribe, player.getState)
  const [flipped, setFlipped] = useState(false)
  const { pointed: target, clear, handlers } = usePointing()

  const { item } = player
  const { sandbox, outcome } = s
  const { done } = player
  const position = sandbox?.board ?? s.board
  const chess = useMemo(() => new Chess(position.fen), [position.fen])
  // Nothing covers a move that is being played out.
  const pointed = s.motion === 'playing' ? null : target
  const { move, square, route } = pointed ?? {}
  // A move from the position on the board is drawn right there. Any other one brings its own position.
  const elsewhere = move && move.fen.split(' ')[0] !== position.fen.split(' ')[0] ? move.fen : null
  const shown = useMemo(() => (elsewhere ? new Chess(elsewhere) : chess), [elsewhere, chess])
  const lastMove = useMemo<[string, string] | undefined>(() => (move ? [move.from, move.to] : position.last), [move, position])
  const shapes = useMemo(() => {
    if (move) return [`${move.from}${move.to}:hover`]
    if (route) return route.slice(1).map((to, i) => `${route[i]}${to}:hover`)
    return toShapes(sandbox?.arrows ?? s.arrows)
  }, [move, route, sandbox, s.arrows])
  const hover = useMemo(() => (square ? { squares: [square] } : undefined), [square])
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(clear, [position])

  const lands = item.views?.[s.view].overlay === 'territory' ? territory(shown) : null
  const squareClasses: Record<string, string> = {}
  const paint = (sq: string, cls: string) => (squareClasses[sq] = `${squareClasses[sq] ?? ''} ${cls}`.trim())
  if (lands) for (const [sq, side] of Object.entries(lands)) paint(sq, `land-${side}`)
  if (!elsewhere) {
    if (item.t === 'square' && s.tapped) paint(s.tapped, item.ok.includes(s.tapped) ? 'right' : 'wrong')
    if (item.t === 'square' && outcome) for (const sq of item.ok) if (sq !== s.tapped) paint(sq, 'right')
    for (const [sq, color] of Object.entries(s.marks)) paint(sq, color === 'y' ? 'mark' : `ring-${color}`)
  }

  const turn = chess.turn() === 'w' ? 'white' : 'black'
  const canMove = !pointed && !!(sandbox || (item.t === 'move' && !done && !s.motion))
  const side = (item.orient === 'b') !== flipped ? 'black' : 'white'

  // The arrow keys step through a line wherever the focus is.
  const stepping = item.t === 'line' && !sandbox
  useEffect(() => {
    if (!stepping) return
    const onKey = (e: KeyboardEvent) => {
      const by = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
      if (!by || e.altKey || e.ctrlKey || e.metaKey) return
      e.preventDefault()
      player.go(player.getState().ply + by)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [stepping, player])

  // Keep the newest words in sight where the panel scrolls. A step itself opens at the top, where its question is.
  const panel = useRef<HTMLDivElement>(null)
  const words = useRef<HTMLDivElement>(null)
  const [firstNote] = useState(s.note)
  useEffect(() => {
    const [box, note] = [panel.current, words.current]
    if (!box || !note || (s.note === firstNote && !s.comment && !sandbox?.comment)) return
    const below = note.getBoundingClientRect().bottom - box.getBoundingClientRect().bottom + 16
    if (below > 0) box.scrollTop += below
  }, [firstNote, s.note, s.comment, sandbox?.comment])

  const lineLength = player.variations[s.tab]?.length ?? 0
  const checkable = item.t === 'sort' || (item.t === 'choice' && !!item.multi)
  /** Answered on the board. */
  const played = item.t === 'square' || item.t === 'move'
  // On a small screen, what is said about something the learner just did on the board goes right under the board.
  const said = s.note && (s.note.tone !== 'info' || s.note.label) && s.note.label !== 'Answer'
  const boardFirst = sandbox || s.ply > 0 || (played && said)

  return (
    <div className="stage">
      <div className="stage-board">
        <div className="board-frame">
          {sandbox?.bar && <EvalBar {...sandbox.bar} orientation={side} />}
          {/* Another item's position is another game: a new board, so that no pieces slide over from the last one. */}
          <Board
            key={s.shown}
            fen={elsewhere ?? position.fen}
            chess={shown}
            orientation={side}
            lastMove={lastMove}
            movable={canMove ? (sandbox ? 'both' : turn) : undefined}
            onMove={(from, to, promotion) => player.move(from, to, promotion)}
            onSquare={item.t === 'square' && !done && !sandbox && !pointed ? (sq) => player.tap(sq) : undefined}
            shapes={shapes}
            squareClasses={squareClasses}
            hover={hover}
            preview={!!elsewhere}
          />
          {pointed && <div className="board-shield" onClick={clear} />}
        </div>
        <div className="board-tools">
          <span className="turn" data-testid="turn">
            <span className={`dot ${shown.turn() === 'w' ? 'white' : 'black'}`} />
            {elsewhere && 'Preview · '}
            {statusOf(shown)}
          </span>
          {lands && (
            <span className="lands">
              <span className="land-w">White {Object.values(lands).filter((v) => v === 'w').length}</span>
              <span className="land-b">Black {Object.values(lands).filter((v) => v === 'b').length}</span> squares of territory
            </span>
          )}
          {stepping && (
            <span className="line-nav" role="group" aria-label="Step through the moves">
              <button className="btn ghost small" aria-label="First position" disabled={s.ply === 0} onClick={() => player.go(0)}>
                ⏮
              </button>
              <button className="btn ghost small" aria-label="Back one move" disabled={s.ply === 0} onClick={() => player.go(s.ply - 1)}>
                ◀
              </button>
              <button className="btn ghost small" aria-label="Forward one move" disabled={s.ply === lineLength} onClick={() => player.go(s.ply + 1)}>
                ▶
              </button>
              <button className="btn ghost small" aria-label="Last position" disabled={s.ply === lineLength} onClick={() => player.go(lineLength)}>
                ⏭
              </button>
            </span>
          )}
          {sandbox && (
            <button className="btn ghost small" disabled={!sandbox.moves.length} onClick={() => player.undo()}>
              Undo
            </button>
          )}
          <button className="btn ghost small" onClick={() => setFlipped(!flipped)}>
            Flip
          </button>
          {/* In a quiz the board would help to find the answer. */}
          {(!strict || done) && (
            <button className={`btn ghost small ${sandbox ? 'on' : ''}`} data-testid="try-moves" onClick={() => (sandbox ? player.leave() : player.explore())}>
              {!sandbox ? 'Try moves' : strict ? 'Back to the question' : 'Back to lesson'}
            </button>
          )}
        </div>
      </div>

      <div className="coach" data-status={!done ? 'active' : outcome === 'missed' ? 'failed' : 'solved'} data-testid="coach" data-step-id={step.id} data-step-type={step.type} data-motion={s.motion ?? undefined} {...handlers}>
        <div className={`coach-text book ${boardFirst ? 'board-first' : ''}`} ref={panel}>
          {item.title && <h3>{item.title}</h3>}
          {player.text.body && <Html html={player.text.body} />}
          {item.views && (
            <>
              <div className="toggles" role="group" aria-label="Views">
                {item.views.map((v, i) => (
                  <button key={v.label} className={`btn ghost small ${i === s.view ? 'on' : ''}`} aria-pressed={i === s.view} onClick={() => player.view(i)}>
                    {v.label}
                  </button>
                ))}
              </div>
              {player.text.views[s.view] && <Html className="note" html={player.text.views[s.view]} />}
            </>
          )}
          {player.text.q && <Html className="question" html={player.text.q} />}
          <Exercise player={player} s={s} done={done} />
          <div ref={words} className="words" aria-live="polite">
            {sandbox ? (
              <div className="note" data-testid="sandbox">
                {sandbox.moves.length ? (
                  <Html html={`Exploring: ${lineHtml(sandbox.moves, false)}`} />
                ) : (
                  'Exploring: move pieces for either side. Nothing here affects your progress.'
                )}
                {sandbox.comment && <Html className="engine" html={sandbox.comment} />}
              </div>
            ) : (
              s.note && (
                <div className={`note ${s.note.tone}`} data-testid={outcome ? 'result' : 'note'}>
                  {s.note.label && (
                    <strong className="note-label">
                      {outcome && <Icon name={outcome === 'missed' ? 'cross' : 'check'} />}
                      {s.note.label}
                    </strong>
                  )}
                  <Html html={s.note.html} />
                  {s.comment && <Html className="engine" html={s.comment} />}
                  {s.motion === 'held' && (
                    <button className="btn small reset" onClick={() => player.reset()}>
                      Reset position
                    </button>
                  )}
                </div>
              )
            )}
          </div>
        </div>
        <div className="coach-actions wrap">
          {extraActions && <div className="actions-left">{extraActions}</div>}
          {!done && !strict && played && (
            <>
              <button className="btn ghost" disabled={player.outOfHints || s.motion === 'playing'} onClick={() => player.hint()}>
                Hint
              </button>
              <button className="btn ghost" disabled={s.motion === 'playing'} onClick={() => player.show()}>
                Show me
              </button>
            </>
          )}
          {!done && checkable && (
            <button className="btn primary" disabled={!s.picked.size && !s.bins.size} onClick={() => player.check()}>
              Check
            </button>
          )}
          {done && (
            <button className="btn primary" autoFocus onClick={() => onDone(player.correct)}>
              {continueLabel}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

/** What there is to do in the panel: options to pick, items to sort, moves to step through. */
function Exercise({ player, s, done }: { player: BookPlayer; s: PlayerState; done: boolean }) {
  const { item, text } = player
  if (item.t === 'choice') {
    const look = (i: number) => {
      const { ok } = item.opts[i]
      if (done) return ok ? 'right' : s.picked.has(i) ? 'wrong' : 'off'
      return !s.picked.has(i) ? '' : item.multi ? 'picked' : 'wrong'
    }
    return (
      <div className={`options ${item.multi ? 'multi' : ''}`}>
        {player.order.map((i, k) => (
          <button key={i} className={`option ${look(i)}`} data-option={i} aria-pressed={item.multi && s.picked.has(i)} disabled={done || (!item.multi && s.picked.has(i))} onClick={() => player.pick(i)}>
            <span className="opt-key" aria-hidden>
              {item.multi ? s.picked.has(i) && <Icon name="check" /> : 'ABCDEFGH'[k]}
            </span>
            <span dangerouslySetInnerHTML={{ __html: text.options[i] }} />
          </button>
        ))}
      </div>
    )
  }
  if (item.t === 'sort') {
    const lookOf = (i: number) => {
      const checked = s.checked?.get(i)
      return checked === undefined ? '' : checked === item.items[i][1] ? 'right' : 'wrong'
    }
    return (
      <div className="sort">
        {player.boards && (
          <div className="toggles sort-pages" role="group" aria-label="Positions">
            {item.items.map((_, i) => {
              const look = lookOf(i)
              const bin = s.bins.get(i)
              const label = [`Position ${i + 1} of ${item.items.length}`, bin === undefined ? 'not sorted yet' : item.bins[bin], look].filter(Boolean).join(', ')
              return (
                <button key={i} className={`btn ghost small ${i === s.shown ? 'on' : ''} ${bin === undefined ? '' : 'sorted'} ${look}`} aria-label={label} aria-pressed={i === s.shown} onClick={() => player.turnTo(i)}>
                  {i + 1}
                  {look && <Icon name={look === 'right' ? 'check' : 'cross'} />}
                </button>
              )
            })}
          </div>
        )}
        {item.items.map(([, bin], i) => {
          if (player.boards && i !== s.shown) return null
          const look = lookOf(i)
          return (
            // One at a time they share their buttons, so that the keyboard focus stays where it is.
            <div key={player.boards ? 'shown' : i} className={`sort-item ${look}`} data-item={i}>
              <Html html={text.items[i].text} />
              <div className="toggles" role="group">
                {item.bins.map((name, b) => (
                  <button key={name} className={`btn ghost small ${s.bins.get(i) === b ? 'on' : ''}`} aria-pressed={s.bins.get(i) === b} disabled={done} onClick={() => player.put(i, b)}>
                    {name}
                  </button>
                ))}
              </div>
              {look && <Html className="why" html={`${look === 'wrong' ? `Answer: ${item.bins[bin]}. ` : ''}${text.items[i].why}`} />}
            </div>
          )
        })}
      </div>
    )
  }
  return item.t === 'line' ? <Variations player={player} s={s} /> : null
}

/** A line to step through, with its variations in tabs. */
function Variations({ player, s }: { player: BookPlayer; s: PlayerState }) {
  const { item, variations } = player
  const { tab, ply } = s
  const list = useRef<HTMLDivElement>(null)
  const comment = useMemo(() => {
    const { text } = variations[tab][ply - 1] ?? {}
    return text && `<b>${text}</b> ${player.lineComment}`
  }, [player, variations, tab, ply])

  useEffect(() => {
    const box = list.current
    const now = box?.querySelector<HTMLElement>('.on')
    if (box) box.scrollTop = now ? now.offsetTop - box.offsetTop - 40 : 0
  }, [tab, ply])

  if (item.t !== 'line') return null
  const { name } = item.lines[tab]
  return (
    <>
      {item.lines.length > 1 && (
        <div className="toggles" role="group" aria-label="Variations">
          {item.lines.map((l, i) => (
            <button key={i} className={`btn ghost small ${i === tab ? 'on' : ''}`} aria-pressed={i === tab} onClick={() => player.go(0, i)}>
              {l.name}
            </button>
          ))}
        </div>
      )}
      <div className="line-moves" ref={list}>
        {variations[tab].map(({ text, comment, mv }, i) => (
          <span key={i} className="numbered">
            {(mv.color === 'w' || i === 0) && (
              <span className="num">
                {mv.before.split(' ')[5]}
                {mv.color === 'w' ? '.' : '…'}
              </span>
            )}
            <button className={`${i + 1 === ply ? 'on' : ''} ${comment ? 'said' : ''}`} data-fen={mv.before} data-uci={mv.from + mv.to} onClick={() => player.go(i + 1)}>
              {text}
            </button>
          </span>
        ))}
      </div>
      {comment ? (
        <Html className="note line-note" html={comment} />
      ) : (
        <div className="note line-note muted">
          {name && (
            <>
              Variation <b>{name}</b>.{' '}
            </>
          )}
          Press ▶ (or your → key) to step through.
        </div>
      )}
    </>
  )
}
