import { Chess } from 'chess.js'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Board, type Promo } from '../board/Board'
import { openings } from '../content/openings'
import { actions, useProgress } from '../store/progress'
import { dayKey, isDue } from '../store/srs'
import { sound } from '../ui/sound'

export function OpeningsPage() {
  const p = useProgress()
  const today = dayKey()
  const groups = [...new Set(openings.map((o) => o.group))]
  return (
    <div className="page">
      <span className="overline">{openings.length} lines for White and Black</span>
      <h1>Opening trainer</h1>
      <p className="muted">
        Learn a line with arrows, then play it from memory. The computer answers with the book moves. Lines you know come
        back for practice on a growing schedule.
      </p>
      {groups.map((g) => (
        <section key={g}>
          <h3 className="section-title">{g}</h3>
          <div className="cards">
            {openings
              .filter((o) => o.group === g)
              .map((o) => {
                const st = p.openings[o.id]
                return (
                  <Link key={o.id} to={`/openings/${o.id}`} className="card link">
                    <div className="card-top">
                      <span className={`dot ${o.side}`} />
                      <strong>{o.name}</strong>
                    </div>
                    <p className="muted small">{o.idea}</p>
                    <span className={`badge ${st ? (isDue(st, today) ? 'due' : 'ok') : ''}`}>
                      {st ? (isDue(st, today) ? 'Practice due' : `Known · level ${st.box}`) : 'New'}
                    </span>
                  </Link>
                )
              })}
          </div>
        </section>
      ))}
    </div>
  )
}

export function OpeningTrainer() {
  const { id = '' } = useParams()
  const line = openings.find((o) => o.id === id)
  if (!line) return <p className="page">Opening not found.</p>
  return <Trainer key={id} id={id} />
}

function Trainer({ id }: { id: string }) {
  const line = openings.find((o) => o.id === id)!
  const sans = useMemo(() => line.moves.trim().split(/\s+/), [line])
  const mine = line.side === 'white' ? 0 : 1
  const [mode, setMode] = useState<'learn' | 'test'>('learn')
  const [ply, setPly] = useState(0)
  const [mistakes, setMistakes] = useState(0)
  const [showAnswer, setShowAnswer] = useState(false)
  const [msg, setMsg] = useState<string | null>(null)
  const [run, setRun] = useState(0)
  const timer = useRef<number | undefined>(undefined)

  const chess = useMemo(() => {
    const c = new Chess()
    for (const s of sans.slice(0, ply)) c.move(s)
    return c
  }, [sans, ply])
  const done = ply >= sans.length
  const myTurn = !done && ply % 2 === mine

  // Opponent's book reply
  useEffect(() => {
    if (done || myTurn) return
    timer.current = window.setTimeout(() => {
      sound.move()
      setPly((p) => p + 1)
    }, 500)
    return () => window.clearTimeout(timer.current)
  }, [ply, done, myTurn, run])

  useEffect(() => {
    if (done && mode === 'test') {
      actions.answerOpening(id, mistakes === 0)
      sound.done()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done])

  const expected = useMemo(() => {
    if (done) return null
    const c = new Chess(chess.fen())
    return c.move(sans[ply])
  }, [chess, sans, ply, done])

  const onMove = (from: string, to: string, promotion?: Promo) => {
    if (!expected || !myTurn) return
    const c = new Chess(chess.fen())
    let san: string
    try {
      san = c.move({ from, to, promotion }).san
    } catch {
      return
    }
    if (san === expected.san) {
      sound.move()
      setMsg(null)
      setShowAnswer(false)
      setPly(ply + 1)
    } else {
      sound.wrong()
      setMistakes(mistakes + 1)
      setShowAnswer(true)
      setMsg(`${san} is not the book move here. Play ${expected.san}.`)
    }
  }

  const restart = (m: 'learn' | 'test') => {
    setMode(m)
    setPly(0)
    setMistakes(0)
    setShowAnswer(false)
    setMsg(null)
    setRun(run + 1)
  }

  const last = ply > 0 ? new Chess() : null
  let lastMove: [string, string] | undefined
  if (last) {
    let m
    for (const s of sans.slice(0, ply)) m = last.move(s)
    if (m) lastMove = [m.from, m.to]
  }
  const arrow = expected && myTurn && (mode === 'learn' || showAnswer) ? [`${expected.from}${expected.to}:green`] : undefined
  const played = sans.slice(0, ply)

  return (
    <div className="page player">
      <header className="player-head">
        <Link to="/openings" className="back" aria-label="Back to openings">
          ✕
        </Link>
        <div className="progress-bar">
          <div style={{ width: `${(ply / sans.length) * 100}%` }} />
        </div>
      </header>
      <div className="stage">
        <div className="stage-board">
          <Board fen={chess.fen()} chess={chess} orientation={line.side} lastMove={lastMove} movable={myTurn ? line.side : undefined} onMove={onMove} shapes={arrow} />
        </div>
        <div className="coach" data-testid="opening-panel" data-done={done}>
          <div className="coach-text">
            <h2>{line.name}</h2>
            <p className="muted">
              You play {line.side}. {mode === 'learn' ? 'Follow the arrows.' : 'From memory, no arrows.'}
            </p>
            <p>{line.idea}</p>
            <p className="san-line">
              {played.map((s, i) => (
                <span key={i}>
                  {i % 2 === 0 && <span className="num">{i / 2 + 1}. </span>}
                  {s}{' '}
                </span>
              ))}
            </p>
            {msg && <div className="note bad">{msg}</div>}
            {done && (
              <div className="note good" data-testid="opening-done">
                <strong>Line complete.</strong>{' '}
                {mode === 'learn'
                  ? 'Now try it from memory.'
                  : mistakes === 0
                    ? 'Perfect, from memory!'
                    : `${mistakes} slip${mistakes > 1 ? 's' : ''}. It will come back tomorrow.`}
              </div>
            )}
          </div>
          <div className="coach-actions wrap">
            <button className="btn ghost" onClick={() => restart('learn')}>
              {mode === 'learn' && !done ? 'Restart' : 'Learn with arrows'}
            </button>
            <button className={`btn ${done || mode === 'learn' ? 'primary' : 'ghost'}`} onClick={() => restart('test')}>
              {mode === 'test' && !done ? 'Restart test' : 'Test from memory'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
