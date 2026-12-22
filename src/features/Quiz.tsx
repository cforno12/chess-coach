import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { Link, useParams } from 'react-router-dom'
import { chapterCards, chapters, getChapter, isBookStep, lessonOfCard, testCards } from '../content'
import type { CardStep } from '../content/types'
import { actions, QUIZ_PASS } from '../store/progress'
import { Icon } from '../ui/icons'
import { Seal, SplitEmblem } from '../ui/pieces'
import { shuffle } from '../ui/util'
import { Session } from './Session'

const QUIZ_SIZE = 10

export function QuizPage() {
  const { id = '' } = useParams()
  const [round, setRound] = useState(0)
  const chapter = getChapter(id)
  const cards = useMemo(
    () => (chapter ? (testCards(chapter) ?? shuffle(chapterCards(chapter)).slice(0, QUIZ_SIZE)) : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [chapter, round],
  )
  if (!chapter) return <p className="page">Quiz not found.</p>
  const next = chapters[chapters.indexOf(chapter) + 1]
  const { test } = chapter

  return (
    <Session
      key={`${id}-${round}`}
      cards={cards}
      title={`Quiz · ${chapter.title}`}
      backTo={`/chapter/${chapter.id}`}
      hideLesson={!!test}
      summary={(correct, total, missed) => {
        const score = Math.round((correct / total) * 100)
        const passed = score >= QUIZ_PASS
        return (
          <QuizResult {...{ score, passed, correct, total }} label={test?.title} chapterId={chapter.id} nextId={next?.id} missed={missed.map((m) => lessonOfCard(m.id)?.title ?? '')} onRetry={() => setRound(round + 1)}>
            {test && (
              <>
                <p>{passed ? test.pass : 'Review the lessons linked below, then retake the test.'}</p>
                <TestAnswers cards={cards} missed={missed} />
              </>
            )}
          </QuizResult>
        )
      }}
    />
  )
}

/** Every question of a chapter's own test, with the way back to the lesson behind each miss. */
function TestAnswers({ cards, missed }: { cards: CardStep[]; missed: CardStep[] }) {
  return (
    <ol className="test-answers">
      {cards.map((card) => {
        const wrong = missed.includes(card)
        const lesson = lessonOfCard(card.id)!
        return (
          <li key={card.id} className={wrong ? 'wrong' : 'right'}>
            <span role="img" aria-label={wrong ? 'Missed' : 'Right'}>
              <Icon name={wrong ? 'cross' : 'check'} />
            </span>
            <div>
              <span dangerouslySetInnerHTML={{ __html: isBookStep(card) ? card.item.q : card.text }} />{' '}
              {wrong && <Link to={`/lesson/${lesson.id}`}>Review: {lesson.title}</Link>}
            </div>
          </li>
        )
      })}
    </ol>
  )
}

function QuizResult(p: { score: number; passed: boolean; correct: number; total: number; label?: string; chapterId: string; nextId?: string; missed: string[]; onRetry: () => void; children?: ReactNode }) {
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
      <span className="overline">{p.label ?? 'Chapter quiz'}</span>
      <h1>{p.score}%</h1>
      <p>
        {p.correct} of {p.total} correct. {p.passed ? 'Quiz passed!' : `You need ${QUIZ_PASS}% to pass.`}
      </p>
      {p.children}
      {weak.length > 0 && (
        <p className="muted">
          {!p.children && `Worth another look: ${weak.join(', ')}. `}Missed questions come back tomorrow in Review.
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
