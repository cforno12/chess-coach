import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { lessonOfCard } from '../content'
import type { CardStep } from '../content/types'
import { actions } from '../store/progress'
import { StepView } from './StepView'

interface Props {
  cards: CardStep[]
  title: string
  backTo: string
  /** Rendered when every card has been answered. */
  summary: (correct: number, total: number, missed: CardStep[]) => ReactNode
}

/** Runs a list of cards one attempt each, recording every answer for spaced repetition. */
export function Session({ cards, title, backTo, summary }: Props) {
  const [i, setI] = useState(0)
  const [correct, setCorrect] = useState(0)
  const [missed, setMissed] = useState<CardStep[]>([])

  if (i >= cards.length) return <>{summary(correct, cards.length, missed)}</>
  const card = cards[i]
  const from = lessonOfCard(card.id)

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
        {from && <span className="muted">From “{from.title}”</span>}
      </h2>
      <StepView
        key={`${card.id}-${i}`}
        step={card}
        strict
        onResult={(ok) => {
          actions.answerCard(card.id, ok)
          if (ok) setCorrect((c) => c + 1)
          else setMissed((m) => [...m, card])
        }}
        onDone={() => setI(i + 1)}
        continueLabel={i + 1 < cards.length ? 'Next' : 'See results'}
      />
    </div>
  )
}
