import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { getCard, getChapter, getLesson, nextLesson } from '../content'
import { hasPractice, practiceRound } from '../content/practice'
import type { Step } from '../content/types'
import { actions } from '../store/progress'
import { sound } from '../ui/sound'
import { Seal, SplitEmblem } from '../ui/pieces'
import { chapterLabel, stars } from '../ui/util'
import { StepView } from './StepView'

export function LessonPage() {
  const { id = '' } = useParams()
  const lesson = getLesson(id)
  if (!lesson) return <p className="page">Lesson not found.</p>
  return <LessonPlayer key={id} id={id} />
}

/** A practice round on its own, for drilling a finished lesson again. */
export function PracticePage() {
  const { id = '' } = useParams()
  const [round, setRound] = useState(0)
  if (!getLesson(id) || !hasPractice(id)) return <p className="page">Nothing to practise here.</p>
  return <LessonPlayer key={`${id}-${round}`} id={id} practiceOnly onAgain={() => setRound(round + 1)} />
}

/** The slide that separates the lesson from its practice round. */
const practiceIntro = (lessonId: string, n: number): Step => ({
  id: `${lessonId}#practice`,
  type: 'explain',
  text: `**Practice round.** That is the lesson. Now make it stick: here are ${n} fresh positions on the same idea.\n\nThey are different every time, and you can go back to any earlier slide if you want to read it again.`,
})

function LessonPlayer({ id, practiceOnly = false, onAgain }: { id: string; practiceOnly?: boolean; onAgain?: () => void }) {
  const lesson = getLesson(id)!
  const chapter = getChapter(lesson.chapterId)!
  const nav = useNavigate()
  const [steps] = useState<Step[]>(() => {
    const round = hasPractice(id) ? practiceRound(id) : []
    if (practiceOnly) return round
    return round.length ? [...lesson.steps, practiceIntro(id, round.length), ...round] : lesson.steps
  })
  const [i, setI] = useState(0)
  /** The furthest step reached. Everything up to it can be revisited. */
  const [furthest, setFurthest] = useState(0)
  const [answered, setAnswered] = useState<ReadonlySet<number>>(new Set())
  const [missed, setMissed] = useState(0)
  const [finished, setFinished] = useState<number | null>(null)
  const step = steps[i]
  const practiceFrom = practiceOnly ? 0 : lesson.steps.length

  if (finished !== null && practiceOnly) {
    return (
      <div className="page narrow center" data-testid="practice-result">
        <div className="status-art">
          <SplitEmblem piece="knight" size="100%" />
        </div>
        <h1>Practice complete</h1>
        <p className="muted">
          {lesson.title} · {missed === 0 ? 'No mistakes!' : `${missed} of ${steps.length} needed a retry`}
        </p>
        <div className="row center">
          <Link className="btn ghost" to={`/chapter/${chapter.id}`}>
            Back to chapter
          </Link>
          <button className="btn primary" autoFocus onClick={onAgain}>
            Another round
          </button>
        </div>
      </div>
    )
  }

  if (finished !== null) {
    const next = nextLesson(id)
    return (
      <div className="page narrow center">
        <div className="status-art">
          <SplitEmblem piece="king" size="100%" />
          <Seal label={`${finished} of 3 stars`}>
            <strong>{finished}/3</strong>
            <span>stars</span>
          </Seal>
        </div>
        <h1>Lesson complete</h1>
        <p className="stars big" aria-hidden>
          {stars(finished)}
        </p>
        <p className="muted">
          {lesson.title} · {missed === 0 ? 'No mistakes!' : `${missed} exercise${missed > 1 ? 's' : ''} needed a retry`}
        </p>
        <p className="muted">The exercises from this lesson are now in your review queue.</p>
        <div className="row center">
          <Link className="btn ghost" to={`/chapter/${chapter.id}`}>
            Back to chapter
          </Link>
          {hasPractice(id) && (
            <Link className="btn ghost" to={`/practice/${id}`}>
              Practise more
            </Link>
          )}
          {next ? (
            <button className="btn primary" autoFocus onClick={() => nav(`/lesson/${next.id}`)}>
              Next lesson: {next.title}
            </button>
          ) : (
            <button className="btn primary" autoFocus onClick={() => nav(`/quiz/${chapter.id}`)}>
              Take the chapter quiz
            </button>
          )}
        </div>
      </div>
    )
  }

  const last = i + 1 >= steps.length
  const behind = i < furthest

  const onDone = () => {
    if (!last) {
      setI(i + 1)
      setFurthest(Math.max(furthest, i + 1))
      return
    }
    const s = missed === 0 ? 3 : missed <= 2 ? 2 : 1
    if (!practiceOnly) actions.completeLesson(id, s)
    sound.done()
    setFinished(s)
  }

  return (
    <div className="page player">
      <header className="player-head">
        <Link to={`/chapter/${chapter.id}`} className="back" aria-label="Back to chapter">
          ✕
        </Link>
        <div className="steps-bar" role="group" aria-label={`Step ${i + 1} of ${steps.length}`}>
          {steps.map((s, k) => (
            <button
              key={s.id}
              className={`${k < furthest ? 'done' : ''} ${k === i ? 'current' : ''} ${k === practiceFrom && k > 0 ? 'gap' : ''}`}
              disabled={k > furthest}
              aria-label={`Go to step ${k + 1}`}
              aria-current={k === i ? 'step' : undefined}
              onClick={() => setI(k)}
            />
          ))}
        </div>
        <span className="muted small" data-testid="step-count">
          {i + 1}/{steps.length}
        </span>
      </header>
      <h2 className="player-title">
        <span className="overline">{chapterLabel(chapter.num)}</span>
        {lesson.title}
        {lesson.pages && (
          <span className="pages">
            {lesson.n && `Imbalance ${lesson.n} of ${chapter.lessons.filter((l) => l.n).length} · `}
            Book {lesson.pages}
          </span>
        )}
        {i >= practiceFrom && <span className="muted"> · Practice</span>}
      </h2>
      <StepView
        key={step.id}
        step={step}
        review={answered.has(i)}
        onResult={(ok) => {
          // Lesson and pool exercises are review cards; generated ones never come back, so they only count as activity.
          if (getCard(step.id)) actions.answerCard(step.id, ok)
          else actions.practiced()
          setAnswered((a) => new Set(a).add(i))
          if (!ok) setMissed((m) => m + 1)
        }}
        onDone={onDone}
        continueLabel={behind ? 'Next' : last ? (practiceOnly ? 'Finish' : 'Finish lesson') : 'Continue'}
        extraActions={
          <>
            {i > 0 && (
              <button className="btn ghost" data-testid="step-back" onClick={() => setI(i - 1)}>
                ← Back
              </button>
            )}
            {behind && (
              <button className="btn ghost" data-testid="step-resume" onClick={() => setI(furthest)}>
                Resume
              </button>
            )}
          </>
        }
      />
    </div>
  )
}
