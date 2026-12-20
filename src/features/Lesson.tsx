import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { getChapter, getLesson, nextLesson } from '../content'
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

function LessonPlayer({ id }: { id: string }) {
  const lesson = getLesson(id)!
  const chapter = getChapter(lesson.chapterId)!
  const nav = useNavigate()
  const [i, setI] = useState(0)
  const [missed, setMissed] = useState(0)
  const [finished, setFinished] = useState<number | null>(null)
  const step = lesson.steps[i]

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

  const onDone = () => {
    if (i + 1 < lesson.steps.length) return setI(i + 1)
    const s = missed === 0 ? 3 : missed <= 2 ? 2 : 1
    actions.completeLesson(id, s)
    sound.done()
    setFinished(s)
  }

  return (
    <div className="page player">
      <header className="player-head">
        <Link to={`/chapter/${chapter.id}`} className="back" aria-label="Back to chapter">
          ✕
        </Link>
        <div className="progress-bar" aria-label={`Step ${i + 1} of ${lesson.steps.length}`}>
          <div style={{ width: `${(i / lesson.steps.length) * 100}%` }} />
        </div>
        <span className="muted small">
          {i + 1}/{lesson.steps.length}
        </span>
      </header>
      <h2 className="player-title">
        <span className="overline">{chapterLabel(chapter.num)}</span>
        {lesson.title}
      </h2>
      <StepView
        key={step.id}
        step={step}
        onResult={(ok) => {
          actions.answerCard(step.id, ok)
          if (!ok) setMissed((m) => m + 1)
        }}
        onDone={onDone}
        continueLabel={i + 1 < lesson.steps.length ? 'Continue' : 'Finish lesson'}
      />
    </div>
  )
}
