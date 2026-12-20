import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { getCard } from '../content'
import type { CardStep } from '../content/types'
import { getProgress, useProgress } from '../store/progress'
import { dayKey, isDue } from '../store/srs'
import { SplitEmblem } from '../ui/pieces'
import { shuffle } from '../ui/util'
import { Session } from './Session'

const SESSION_SIZE = 15

export function dueCards(): CardStep[] {
  const today = dayKey()
  return Object.entries(getProgress().cards)
    .filter(([, c]) => isDue(c, today))
    .map(([id]) => getCard(id))
    .filter((c): c is CardStep => !!c)
}

export function ReviewPage() {
  const [round, setRound] = useState(0)
  const [started, setStarted] = useState(false)
  const progress = useProgress()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const cards = useMemo(() => shuffle(dueCards()).slice(0, SESSION_SIZE), [round])
  const dueNow = dueCards().length
  const total = Object.keys(progress.cards).length

  if (started && cards.length > 0) {
    return (
      <Session
        key={round}
        cards={cards}
        title="Review"
        backTo="/"
        summary={(correct, n) => (
          <div className="page narrow center" data-testid="review-result">
            <div className="status-art">
              <SplitEmblem piece="rook" size="100%" />
            </div>
            <h1>
              {correct}/{n} remembered
            </h1>
            <p className="muted">Correct cards come back later; missed ones return tomorrow.</p>
            <div className="row center">
              <Link className="btn ghost" to="/">
                Home
              </Link>
              {dueCards().length > 0 && (
                <button className="btn primary" onClick={() => setRound(round + 1)}>
                  Keep reviewing ({dueCards().length} left)
                </button>
              )}
            </div>
          </div>
        )}
      />
    )
  }

  return (
    <div className="page narrow center">
      <div className="status-art">
        <SplitEmblem piece="rook" size="100%" />
      </div>
      <span className="overline">Spaced repetition</span>
      <h1>Review</h1>
      <p>
        Every exercise you meet in a lesson comes back here on a growing schedule (1, 3, 7, 16, then 35 days), so what
        you learn sticks. Miss one and it returns tomorrow.
      </p>
      {dueNow > 0 ? (
        <>
          <p>
            <strong>{dueNow}</strong> card{dueNow > 1 ? 's' : ''} due today · {total} learned in total
          </p>
          <button className="btn primary" autoFocus onClick={() => setStarted(true)}>
            Start review ({Math.min(dueNow, SESSION_SIZE)} cards)
          </button>
        </>
      ) : (
        <>
          <p className="muted">
            {total === 0 ? 'Nothing to review yet. Finish a lesson first.' : `All caught up! ${total} cards learned; come back tomorrow.`}
          </p>
          <Link className="btn primary" to="/">
            Go to lessons
          </Link>
        </>
      )}
    </div>
  )
}
