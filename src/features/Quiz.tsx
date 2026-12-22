import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { chapterCards, chapters, getChapter, lessonOfCard } from '../content'
import { actions, QUIZ_PASS } from '../store/progress'
import { Seal, SplitEmblem } from '../ui/pieces'
import { shuffle } from '../ui/util'
import { Session } from './Session'

const QUIZ_SIZE = 10

export function QuizPage() {
  const { id = '' } = useParams()
  const [round, setRound] = useState(0)
  const chapter = getChapter(id)
  const cards = useMemo(
    () => (chapter ? shuffle(chapterCards(chapter)).slice(0, QUIZ_SIZE) : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [chapter, round],
  )
  if (!chapter) return <p className="page">Quiz not found.</p>
  const next = chapters[chapters.indexOf(chapter) + 1]

  return (
    <Session
      key={`${id}-${round}`}
      cards={cards}
      title={`Quiz · ${chapter.title}`}
      backTo={`/chapter/${chapter.id}`}
      summary={(correct, total, missed) => {
        const score = Math.round((correct / total) * 100)
        const passed = score >= QUIZ_PASS
        return <QuizResult {...{ score, passed, correct, total }} chapterId={chapter.id} nextId={next?.id} missed={missed.map((m) => lessonOfCard(m.id)?.title ?? '')} onRetry={() => setRound(round + 1)} />
      }}
    />
  )
}

function QuizResult(p: { score: number; passed: boolean; correct: number; total: number; chapterId: string; nextId?: string; missed: string[]; onRetry: () => void }) {
  // Record once when the result screen appears.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    actions.finishQuiz(p.chapterId, p.score)
  }, [])
  const weak = [...new Set(p.missed)].filter(Boolean)
  return (
    <div className="page narrow center" data-testid="quiz-result">
      <div className="status-art">
        <SplitEmblem piece={p.passed ? 'queen' : 'pawn'} size="100%" />
        <Seal label={p.passed ? 'Passed' : 'Not yet'}>
          <span>{p.passed ? 'Passed' : 'Not yet'}</span>
        </Seal>
      </div>
      <span className="overline">Chapter quiz</span>
      <h1>{p.score}%</h1>
      <p>
        {p.correct} of {p.total} correct. {p.passed ? 'Quiz passed!' : `You need ${QUIZ_PASS}% to pass.`}
      </p>
      {weak.length > 0 && (
        <p className="muted">
          Worth another look: {weak.join(', ')}. Missed questions come back tomorrow in Review.
        </p>
      )}
      <div className="row center">
        <button className="btn ghost" onClick={p.onRetry}>
          Try again
        </button>
        {p.passed && p.nextId ? (
          <Link className="btn primary" to={`/chapter/${p.nextId}`}>
            Next chapter
          </Link>
        ) : (
          <Link className="btn primary" to={`/chapter/${p.chapterId}`}>
            Back to chapter
          </Link>
        )}
      </div>
    </div>
  )
}
