import { Chess, type Move } from 'chess.js'
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Board, type Promo } from '../board/Board'
import { defend } from '../content/defend'
import { resolveStep, splitShapes, type Resolved } from '../content/position'
import { isBookStep } from '../content'
import type { OwnStep, Step } from '../content/types'
import { norm, resolve, type Token } from '../ui/notation'
import { Notation, Rich } from '../ui/Rich'
import { Icon } from '../ui/icons'
import { NotationContext } from '../ui/notationContext'
import { Silhouette } from '../ui/pieces'
import { sound } from '../ui/sound'
import { BookStepView } from './book/BookStepView'

export interface StepViewProps {
  step: Step
  /** strict: one attempt, then the answer is revealed (quiz and review). */
  strict?: boolean
  /** Called when the learner presses Continue. `correct` means solved without a mistake. */
  onDone: (correct: boolean) => void
  /** Called as soon as the outcome is known, before Continue. */
  onResult?: (correct: boolean) => void
  continueLabel?: string
  /** Show the step already answered and read-only: for going back to earlier slides. Nothing is graded. */
  review?: boolean
  /** Extra buttons, placed at the left of the action row (e.g. Back). */
  extraActions?: ReactNode
}

/** The board as it stands once the step is solved, for review mode. */
function solvedBoard(step: OwnStep, base: Resolved): { chess: Chess | null; lastMove?: [string, string]; played: Move[] } {
  const sans = step.type === 'move' ? [step.solution[0]] : step.type === 'sequence' ? step.line : []
  if (!base.chess || sans.length === 0) return { chess: base.chess ? new Chess(base.fen) : null, lastMove: base.lastMove, played: [] }
  const c = new Chess(base.fen)
  const played = sans.map((san) => c.move(san))
  const last = played[played.length - 1]
  return { chess: c, lastMove: [last.from, last.to], played }
}

type Status = 'active' | 'solved' | 'failed'

/** One step of a lesson, quiz or review: the board on one side, the coach on the other. */
export function StepView(props: StepViewProps) {
  const { step } = props
  // On a small screen the button that led here can be far down the page (or down the reread panel).
  useEffect(() => {
    ;(document.querySelector('.overlay') ?? window).scrollTo(0, 0)
  }, [])
  return isBookStep(step) ? <BookStepView {...props} step={step} /> : <OwnStepView {...props} step={step} />
}

function OwnStepView({ step, strict = false, onDone, onResult, continueLabel = 'Continue', review: answered = false, extraActions }: StepViewProps & { step: OwnStep }) {
  // Decided when the step opens: a lesson marks a step as answered the moment it is solved, and that is still "Correct!".
  const [review] = useState(answered)
  const base = useMemo(() => resolveStep(step), [step])
  const [start] = useState(() => (review ? solvedBoard(step, base) : { chess: base.chess ? new Chess(base.fen) : null, lastMove: base.lastMove, played: [] }))
  const [chess, setChess] = useState<Chess | null>(start.chess)
  const [lastMove, setLastMove] = useState(start.lastMove)
  const [status, setStatus] = useState<Status>(step.type === 'explain' || review ? 'solved' : 'active')
  const [mistakes, setMistakes] = useState(0)
  const [seq, setSeq] = useState(0)
  const [picked, setPicked] = useState<string[]>(review && step.type === 'squares' ? step.answer : [])
  const [checked, setChecked] = useState(false)
  const [wrongOptions, setWrongOptions] = useState<number[]>([])
  const [feedback, setFeedback] = useState<string | null>(null)
  const [hint, setHint] = useState(false)
  const [reveal, setReveal] = useState<string[]>([])
  const [used, setUsed] = useState(0)
  const [stuck, setStuck] = useState(false)
  /** Moves made on the board during this step, for resolving notation in the text. */
  const [played, setPlayed] = useState<Move[]>(start.played)
  const [hovered, setHovered] = useState<Token | null>(null)
  const timer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const fen = chess ? chess.fen() : base.fen
  const interactive = step.type === 'move' || step.type === 'sequence' || step.type === 'drill'
  const orientation = step.orientation ?? (interactive ? base.turn : 'white')

  const finish = (ok: boolean, misses = mistakes) => {
    setStatus(ok ? 'solved' : 'failed')
    onResult?.(ok && misses === 0)
    if (ok) sound.right()
    else sound.wrong()
  }

  const miss = (msg: string) => {
    setMistakes((m) => m + 1)
    setFeedback(msg)
    sound.wrong()
  }

  const apply = (c: Chess, san: string) => {
    const m = c.move(san)
    setLastMove([m.from, m.to])
    setPlayed((p) => [...p, m])
    setChess(new Chess(c.fen()))
    if (m.captured) sound.capture()
    else sound.move()
    return m
  }

  const drillFail = (msg: string) => {
    setMistakes((m) => m + 1)
    setFeedback(msg)
    if (strict) return finish(false, 1)
    sound.wrong()
    setStuck(true)
  }

  const retryDrill = () => {
    setChess(base.chess ? new Chess(base.fen) : null)
    setLastMove(base.lastMove)
    setPlayed([])
    setUsed(0)
    setStuck(false)
    setFeedback(null)
  }

  const onDrillMove = (from: string, to: string, promotion?: Promo) => {
    if (!chess || step.type !== 'drill' || stuck) return
    const c = new Chess(chess.fen())
    let m
    try {
      m = c.move({ from, to, promotion })
    } catch {
      return
    }
    setLastMove([m.from, m.to])
    setPlayed((p) => [...p, m])
    setChess(new Chess(c.fen()))
    sound.move()
    const n = used + 1
    setUsed(n)
    if (c.isCheckmate()) return finish(true)
    if (c.isStalemate()) return drillFail('Stalemate! The king is not in check but has no legal move, so the game is a draw.')
    if (n >= step.maxMoves) return drillFail(`No checkmate within ${step.maxMoves} moves.`)
    setSeq(1) // lock the board while the defender replies
    timer.current = window.setTimeout(() => {
      const r = defend(c)
      const reply = c.move(r)
      setPlayed((p) => [...p, reply])
      setLastMove([r.from, r.to])
      setChess(new Chess(c.fen()))
      setSeq(0)
      if (r.captured) {
        sound.capture()
        drillFail('The king captured your piece. Keep your pieces protected or out of its reach.')
      } else sound.move()
    }, 400)
  }

  const onMove = (from: string, to: string, promotion?: Promo) => {
    if (!chess || status !== 'active') return
    if (step.type === 'drill') return onDrillMove(from, to, promotion)
    if (step.type !== 'move' && step.type !== 'sequence') return
    const trial = new Chess(chess.fen())
    let san: string
    try {
      san = trial.move({ from, to, promotion }).san
    } catch {
      return
    }
    const accepted = step.type === 'move' ? step.solution : [step.line[seq]]
    if (accepted.map(norm).includes(norm(san))) {
      setFeedback(null)
      const c = new Chess(chess.fen())
      apply(c, san)
      if (step.type === 'move') return finish(true)
      const reply = step.line[seq + 1]
      if (seq + 1 >= step.line.length) return finish(true)
      timer.current = window.setTimeout(() => {
        apply(c, reply)
        setSeq(seq + 2)
        if (seq + 2 >= step.line.length) finish(true)
      }, 450)
      setSeq(seq + 1)
      return
    }
    if (!strict) return miss(`${san} is not the move. Try again.`)
    // strict: show the answer
    setMistakes((m) => m + 1)
    const c = new Chess(chess.fen())
    const best = c.move(accepted[0])
    setReveal([`${best.from}${best.to}:green`])
    setFeedback(`You played ${san}. The answer was ${accepted[0]}.`)
    finish(false, 1)
  }

  const onSquare = (sq: string) => {
    if (step.type !== 'squares' || status !== 'active') return
    setChecked(false)
    setFeedback(null)
    setPicked((p) => (p.includes(sq) ? p.filter((s) => s !== sq) : [...p, sq]))
  }

  const checkSquares = () => {
    if (step.type !== 'squares') return
    const ok = picked.length === step.answer.length && step.answer.every((s) => picked.includes(s))
    setChecked(true)
    if (ok) return finish(true)
    if (strict) {
      setMistakes((m) => m + 1)
      setFeedback('Not quite. The dashed squares were missed and red ones were wrong.')
      return finish(false, 1)
    }
    miss('Not quite. Green squares are right, red ones are wrong. Adjust and check again.')
  }

  const choose = (i: number) => {
    if (step.type !== 'choice' || status !== 'active') return
    if (i === step.answer) return finish(true)
    setWrongOptions((w) => [...w, i])
    if (strict) {
      setMistakes((m) => m + 1)
      return finish(false, 1)
    }
    miss('Not that one. Try again.')
  }

  const squareClasses: Record<string, string> = {}
  for (const m of step.marks ?? []) squareClasses[m] = 'mark'
  if (step.type === 'squares') {
    for (const s of picked) {
      squareClasses[s] = checked || status !== 'active' ? (step.answer.includes(s) ? 'right' : 'wrong') : 'picked'
    }
    if (status !== 'active') for (const s of step.answer) if (!picked.includes(s)) squareClasses[s] = 'missed'
  }

  const movable =
    interactive && status === 'active' && chess && !stuck && (step.type === 'move' || seq % 2 === 0) ? base.turn : undefined
  const done = status !== 'active'
  const explain = 'explain' in step ? step.explain : undefined
  const hintText = 'hint' in step ? step.hint : undefined
  const arrows = useMemo(() => splitShapes(step), [step])
  const shapes = reveal.length ? reveal : done && interactive ? arrows.after : arrows.before

  // Notation in the text lights up on the board, but only once the step is answered so it never gives the answer away.
  const history = useMemo(() => [...(base.chess?.history({ verbose: true }) ?? []), ...played], [base, played])
  const hover = useMemo(() => (done && hovered ? resolve(hovered, { chess, history }) : undefined), [done, hovered, chess, history])
  const notation = useMemo(() => ({ enabled: done, onHover: setHovered }), [done])

  return (
    <div className="stage">
      <div className="stage-board">
        <Board
          fen={fen}
          chess={chess}
          orientation={orientation}
          lastMove={lastMove}
          movable={movable}
          onMove={onMove}
          onSquare={step.type === 'squares' ? onSquare : undefined}
          shapes={shapes}
          squareClasses={squareClasses}
          hover={hover}
        />
      </div>
      <div className="coach" data-status={status} data-testid="coach" data-step-id={step.id} data-step-type={step.type}>
        <div className="coach-text">
          <NotationContext.Provider value={notation}>
            {interactive && (
              <div className="to-move">
                <span className={`dot ${base.turn}`} /> {base.turn === 'white' ? 'White' : 'Black'} to move
              </div>
            )}
            <Rich text={step.text} />
            {step.type === 'drill' && !done && (
              <p className="muted" data-testid="drill-count">
                Moves used: {used} of {step.maxMoves}
              </p>
            )}
            {step.type === 'squares' && !done && <p className="muted">Click squares on the board to select them.</p>}
            {step.type === 'choice' && (
              <div className="options">
                {step.options.map((o, i) => {
                  const cls = done && i === step.answer ? 'right' : wrongOptions.includes(i) ? 'wrong' : ''
                  return (
                    <button key={i} className={`option ${cls}`} disabled={done || wrongOptions.includes(i)} onClick={() => choose(i)}>
                      <span className="opt-key" aria-hidden>
                        {'ABCDEFGH'[i]}
                      </span>
                      <span>{o}</span>
                    </button>
                  )
                })}
              </div>
            )}
            {hint && hintText && !done && (
              <div className="note hint">
                <span className="note-label">
                  <Silhouette piece="king" /> Hint
                </span>
                {hintText}
              </div>
            )}
            {feedback && (
              <div className={`note ${done && status === 'solved' ? 'good' : 'bad'}`}>
                <Notation text={feedback} />
              </div>
            )}
            {done && step.type !== 'explain' && (
              <div className={`note ${status === 'solved' ? 'good' : 'bad'}`} data-testid="result">
                <strong className="note-label">
                  <Icon name={status === 'solved' ? 'check' : 'cross'} />
                  {review ? 'Answer' : status === 'solved' ? (mistakes === 0 ? 'Correct!' : 'Got it.') : 'Missed.'}
                </strong>
                {explain && <Rich text={explain} />}
              </div>
            )}
          </NotationContext.Provider>
        </div>
        <div className="coach-actions">
          {extraActions && <div className="actions-left">{extraActions}</div>}
          {!done && hintText && !hint && !strict && (
            <button className="btn ghost" onClick={() => setHint(true)}>
              Hint
            </button>
          )}
          {!done && step.type === 'squares' && (
            <button className="btn primary" disabled={picked.length === 0} onClick={checkSquares}>
              Check
            </button>
          )}
          {stuck && !done && (
            <button className="btn primary" autoFocus onClick={retryDrill}>
              Try again
            </button>
          )}
          {done && (
            <button className="btn primary" autoFocus onClick={() => onDone(status === 'solved' && mistakes === 0)}>
              {continueLabel}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
