import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { lessonContext, lessonOfCard } from '../content'
import type { CardStep } from '../content/types'
import { actions } from '../store/progress'
import { StepView } from './StepView'

interface Props {
  cards: CardStep[]
  title: string
  backTo: string
  /** Rendered when every card has been answered. */
  summary: (correct: number, total: number, missed: CardStep[]) => ReactNode
  /** Offer "Reread the lesson" on every card. Opening it before answering counts the card as missed. */
  reread?: boolean
  /** Don't name the lesson a card comes from, where that would give the answer away. */
  hideLesson?: boolean
}

/** The lesson slides that taught a card, in a panel over the session, so the card keeps its place. */
function Reread({ cardId, onClose }: { cardId: string; onClose: () => void }) {
  const { slides, start } = lessonContext(cardId)
  const lesson = lessonOfCard(cardId)
  // Open on the explanation nearest the exercise; the other slides are a step away either side.
  const [k, setK] = useState(start)
  const last = k + 1 >= slides.length
  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-label="Reread the lesson" data-testid="reread">
      <div className="page player">
        <header className="player-head">
          <button className="back" aria-label="Close" onClick={onClose}>
            ✕
          </button>
          <h2 className="player-title grow">
            <span className="overline">Reread</span>
            {lesson?.title}
          </h2>
          <span className="muted small">
            {k + 1}/{slides.length}
          </span>
        </header>
        <StepView
          key={slides[k].id}
          step={slides[k]}
          review
          onDone={() => (last ? onClose() : setK(k + 1))}
          continueLabel={last ? 'Back to the question' : 'Next'}
          extraActions={
            k > 0 && (
              <button className="btn ghost" onClick={() => setK(k - 1)}>
                ← Earlier slide
              </button>
            )
          }
        />
      </div>
    </div>
  )
}

/** Runs a list of cards one attempt each, recording every answer for spaced repetition. */
export function Session({ cards, title, backTo, summary, reread = false, hideLesson = false }: Props) {
  const [i, setI] = useState(0)
  const [correct, setCorrect] = useState(0)
  const [missed, setMissed] = useState<CardStep[]>([])
  const [open, setOpen] = useState(false)
  /** What happened to the current card: answered, or given up by rereading first. */
  const [state, setState] = useState<'fresh' | 'peeked' | 'answered'>('fresh')

  if (i >= cards.length) return <>{summary(correct, cards.length, missed)}</>
  const card = cards[i]
  const from = lessonOfCard(card.id)

  const peek = () => {
    if (state === 'fresh') {
      setState('peeked')
      actions.answerCard(card.id, false)
      setMissed((m) => [...m, card])
    }
    setOpen(true)
  }

  return (
    <div className="page player">
      <header className="player-head">
        <Link to={backTo} className="back" aria-label="Leave">
          ✕
        </Link>
        <div className="progress-bar">
          <div style={{ width: `${(i / cards.length) * 100}%` }} />
        </div>
        <span className="muted small">
          {i + 1}/{cards.length}
        </span>
      </header>
      <h2 className="player-title">
        <span className="overline">{title}</span>
        {from && !hideLesson && <span className="muted">From “{from.title}”</span>}
      </h2>
      <StepView
        key={`${card.id}-${i}`}
        step={card}
        strict
        onResult={(ok) => {
          // A card that was reread first has already been recorded as missed.
          if (state === 'peeked') return
          setState('answered')
          actions.answerCard(card.id, ok)
          if (ok) setCorrect((c) => c + 1)
          else setMissed((m) => [...m, card])
        }}
        onDone={() => {
          setState('fresh')
          setI(i + 1)
        }}
        continueLabel={i + 1 < cards.length ? 'Next' : 'See results'}
        extraActions={
          reread && (
            <button className="btn ghost" data-testid="reread-open" onClick={peek}>
              Reread the lesson{state === 'fresh' && <span className="muted small"> (counts as a miss)</span>}
            </button>
          )
        }
      />
      {open && <Reread cardId={card.id} onClose={() => setOpen(false)} />}
    </div>
  )
}
