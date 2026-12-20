import { Chess } from 'chess.js'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Board, type Promo } from '../board/Board'
import { Engine, LEVELS, type Evaluation } from '../engine/stockfish'
import { actions } from '../store/progress'
import { sound } from '../ui/sound'
import { SplitEmblem } from '../ui/pieces'

type Color = 'white' | 'black'
interface Ply {
  fenBefore: string
  san: string
  uci: string
  by: Color
}
interface Blunder {
  index: number
  moveNo: number
  san: string
  best: string
  loss: number
}

function resultOf(chess: Chess, me: Color): { text: string; outcome: 'won' | 'lost' | 'drawn' } | null {
  if (chess.isCheckmate()) {
    const loser: Color = chess.turn() === 'w' ? 'white' : 'black'
    return loser === me ? { text: 'Checkmate. The computer wins.', outcome: 'lost' } : { text: 'Checkmate. You win!', outcome: 'won' }
  }
  if (chess.isStalemate()) return { text: 'Draw by stalemate.', outcome: 'drawn' }
  if (chess.isInsufficientMaterial()) return { text: 'Draw: insufficient checkmating material.', outcome: 'drawn' }
  if (chess.isThreefoldRepetition()) return { text: 'Draw by repetition.', outcome: 'drawn' }
  if (chess.isDraw()) return { text: 'Draw by the 50-move rule.', outcome: 'drawn' }
  return null
}

export function PlayPage() {
  const engine = useRef<Engine | null>(null)
  // chess.js mutates in place, so moves re-render through `force` and a new game swaps in a new instance.
  const [game, setGame] = useState(() => new Chess())
  const [, force] = useState(0)
  const [me, setMe] = useState<Color>('white')
  const [levelIdx, setLevelIdx] = useState(1)
  const [plies, setPlies] = useState<Ply[]>([])
  const [started, setStarted] = useState(false)
  const [over, setOver] = useState<string | null>(null)
  const [showEval, setShowEval] = useState(false)
  const [evaluation, setEvaluation] = useState<Evaluation | null>(null)
  const [blunders, setBlunders] = useState<Blunder[] | null>(null)
  const [analysing, setAnalysing] = useState<number | null>(null)
  const [viewing, setViewing] = useState<Blunder | null>(null)

  useEffect(() => {
    engine.current = new Engine()
    return () => engine.current?.dispose()
  }, [])

  const chess = game
  const turn: Color = chess.turn() === 'w' ? 'white' : 'black'
  const thinking = started && !over && turn !== me
  const level = LEVELS[levelIdx]

  const record = (m: { san: string; from: string; to: string; promotion?: string; captured?: string }, fenBefore: string, by: Color) => {
    setPlies((p) => [...p, { fenBefore, san: m.san, uci: m.from + m.to + (m.promotion ?? ''), by }])
    if (m.captured) sound.capture()
    else sound.move()
    const r = resultOf(chess, me)
    if (r) {
      setOver(r.text)
      actions.recordGame(r.outcome)
      if (r.outcome === 'won') sound.done()
    }
    force((n) => n + 1)
  }

  // Computer's turn
  useEffect(() => {
    if (!thinking) return
    // A new game, resignation or the computer's own move ends this run; a stale reply is dropped.
    let live = true
    const fen = chess.fen()
    const legal = chess.moves({ verbose: true })
    const pick = async () => {
      // Weak levels sometimes play a random move so beginners can win.
      if (Math.random() < level.blunder) return legal[Math.floor(Math.random() * legal.length)]
      const uci = await engine.current!.bestMove(fen, level)
      return legal.find((m) => m.from + m.to + (m.promotion ?? '') === uci) ?? legal[0]
    }
    const wait = new Promise((r) => setTimeout(r, 350))
    Promise.all([pick(), wait]).then(([mv]) => {
      if (!live) return
      const m = chess.move({ from: mv.from, to: mv.to, promotion: mv.promotion })
      record(m, fen, turn)
    })
    return () => {
      live = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [thinking, turn, game])

  // Eval bar
  const fenNow = chess.fen()
  useEffect(() => {
    if (!showEval || !started) return
    let live = true
    engine.current?.evaluate(fenNow, 10).then((e) => live && setEvaluation(e))
    return () => {
      live = false
    }
  }, [showEval, fenNow, started])

  const onMove = (from: string, to: string, promotion?: Promo) => {
    if (over || turn !== me) return
    const fen = chess.fen()
    try {
      const m = chess.move({ from, to, promotion })
      record(m, fen, me)
    } catch {
      /* illegal */
    }
  }

  const newGame = (color: Color = me) => {
    setGame(new Chess())
    setMe(color)
    setPlies([])
    setOver(null)
    setBlunders(null)
    setViewing(null)
    setEvaluation(null)
    setStarted(true)
  }

  const takeback = () => {
    if (thinking || plies.length === 0) return
    let n = plies[plies.length - 1].by === me ? 1 : 2
    n = Math.min(n, plies.length)
    for (let i = 0; i < n; i++) chess.undo()
    setPlies(plies.slice(0, -n))
    setOver(null)
    setBlunders(null)
    setViewing(null)
  }

  const resign = () => {
    setOver('You resigned.')
    actions.recordGame('lost')
  }

  const analyse = async () => {
    const eng = engine.current!
    const found: Blunder[] = []
    const mine = plies.map((p, i) => ({ p, i })).filter(({ p }) => p.by === me)
    for (let k = 0; k < mine.length; k++) {
      setAnalysing(Math.round((k / mine.length) * 100))
      const { p, i } = mine[k]
      const before = await eng.evaluate(p.fenBefore, 10)
      if (!before.best || before.best === p.uci) continue
      const c = new Chess(p.fenBefore)
      c.move({ from: p.uci.slice(0, 2), to: p.uci.slice(2, 4), promotion: p.uci[4] })
      if (c.isGameOver()) continue
      const after = await eng.evaluate(c.fen(), 10)
      const sign = me === 'white' ? 1 : -1
      const loss = sign * (before.cp - after.cp)
      if (loss >= 150) {
        const b = new Chess(p.fenBefore)
        const best = b.move({ from: before.best.slice(0, 2), to: before.best.slice(2, 4), promotion: before.best[4] }).san
        found.push({ index: i, moveNo: Math.floor(i / 2) + 1, san: p.san, best, loss: Math.min(loss, 2000) })
      }
    }
    setAnalysing(null)
    setBlunders(found)
  }

  const moveRows = useMemo(() => {
    const rows: [string, string?][] = []
    plies.forEach((p, i) => (i % 2 === 0 ? rows.push([p.san]) : (rows[rows.length - 1][1] = p.san)))
    return rows
  }, [plies])

  const last = plies[plies.length - 1]
  const lastMove = last ? ([last.uci.slice(0, 2), last.uci.slice(2, 4)] as [string, string]) : undefined
  const whitePct = evaluation ? Math.max(4, Math.min(96, 50 + 50 * (2 / (1 + Math.exp(-evaluation.cp / 300)) - 1))) : 50

  const viewPly = viewing ? plies[viewing.index] : null
  const viewChess = useMemo(() => (viewPly ? new Chess(viewPly.fenBefore) : null), [viewPly])
  const bestArrow = useMemo(() => {
    if (!viewing || !viewPly) return undefined
    const c = new Chess(viewPly.fenBefore)
    const b = c.move(viewing.best)
    return [`${viewPly.uci.slice(0, 4)}:red`, `${b.from}${b.to}:green`]
  }, [viewing, viewPly])

  if (!started) {
    return (
      <div className="page narrow center">
        <div className="status-art">
          <SplitEmblem piece="knight" size="100%" />
        </div>
        <span className="overline">Practice games</span>
        <h1>Play the computer</h1>
        <p className="muted">Put the lessons into practice. Pick a strength you can beat about half the time.</p>
        <div className="level-grid">
          {LEVELS.map((l, i) => (
            <button key={l.name} className={`chip ${i === levelIdx ? 'on' : ''}`} onClick={() => setLevelIdx(i)}>
              {l.name}
              <small>{l.elo}</small>
            </button>
          ))}
        </div>
        <div className="row center">
          <button className="btn primary" onClick={() => newGame('white')}>
            Play as White
          </button>
          <button className="btn" onClick={() => newGame('black')}>
            Play as Black
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="page player">
      <div className="stage">
        <div className="stage-board with-eval">
          {showEval && (
            <div className="evalbar" title={evaluation ? (evaluation.mate ? `Mate in ${Math.abs(evaluation.mate)}` : (evaluation.cp / 100).toFixed(1)) : ''}>
              <div style={{ height: `${whitePct}%` }} />
            </div>
          )}
          <Board
            fen={viewPly ? viewPly.fenBefore : chess.fen()}
            chess={viewPly ? viewChess : chess}
            orientation={me}
            lastMove={viewPly ? undefined : lastMove}
            movable={!viewPly && !over && turn === me ? me : undefined}
            onMove={onMove}
            shapes={bestArrow}
          />
        </div>
        <div className="coach" data-testid="play-panel">
          <div className="coach-text">
            <h2>
              {level.name} <span className="muted">({level.elo})</span>
            </h2>
            <p className="status" data-testid="play-status">
              {over ?? (thinking ? 'Computer is thinking…' : turn === me ? 'Your move.' : '…')}
              {!over && chess.inCheck() && ' Check!'}
            </p>
            <ol className="movelist" data-testid="movelist">
              {moveRows.map(([w, b], i) => (
                <li key={i}>
                  <span className="num">{i + 1}.</span>
                  <span>{w}</span>
                  <span>{b ?? ''}</span>
                </li>
              ))}
            </ol>
            {over && blunders === null && analysing === null && plies.length > 1 && (
              <button className="btn" onClick={analyse}>
                Show my biggest mistakes
              </button>
            )}
            {analysing !== null && <p className="muted">Analysing… {analysing}%</p>}
            {blunders && (
              <div className="blunders">
                <h3>{blunders.length === 0 ? 'No big mistakes found. Nice game!' : 'Moves to learn from'}</h3>
                {blunders.map((b) => (
                  <button key={b.index} className={`option ${viewing === b ? 'picked' : ''}`} onClick={() => setViewing(viewing === b ? null : b)}>
                    Move {b.moveNo}: you played <strong>{b.san}</strong>, better was <strong>{b.best}</strong>{' '}
                    <span className="muted">(−{(b.loss / 100).toFixed(1)})</span>
                  </button>
                ))}
                {viewing && <p className="muted small">Red arrow: your move. Amber arrow: the better move.</p>}
              </div>
            )}
          </div>
          <div className="coach-actions wrap">
            <label className="check">
              <input type="checkbox" checked={showEval} onChange={(e) => setShowEval(e.target.checked)} /> Eval bar
            </label>
            {!over && (
              <>
                <button className="btn ghost" onClick={takeback} disabled={thinking || plies.length === 0}>
                  Take back
                </button>
                <button className="btn ghost" onClick={resign}>
                  Resign
                </button>
              </>
            )}
            <button className="btn" onClick={() => setStarted(false)}>
              New game
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
