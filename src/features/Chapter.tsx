import { Link, useParams } from 'react-router-dom'
import { chapters, getChapter } from '../content'
import { QUIZ_PASS, useProgress } from '../store/progress'
import { isUnlocked, stars } from '../ui/util'

export function ChapterPage() {
  const { id = '' } = useParams()
  const p = useProgress()
  const c = getChapter(id)
  if (!c) return <p className="page">Chapter not found.</p>
  if (!isUnlocked(chapters, chapters.indexOf(c), p)) {
    return (
      <div className="page narrow center">
        <div className="big-emoji">🔒</div>
        <h1>{c.title}</h1>
        <p>Pass the previous chapter's quiz to unlock this one, or open all chapters from the Progress page.</p>
        <Link className="btn primary" to="/">
          Back to chapters
        </Link>
      </div>
    )
  }
  const quiz = p.quizzes[c.id]
  const firstTodo = c.lessons.find((l) => !p.lessons[l.id])
  return (
    <div className="page narrow">
      <Link to="/" className="muted small">
        ← All chapters
      </Link>
      <h1>
        {c.num ? `Chapter ${c.num}: ` : ''}
        {c.title}
      </h1>
      <p className="muted">{c.blurb}</p>
      <div className="lesson-list">
        {c.lessons.map((l, i) => {
          const s = p.lessons[l.id]
          return (
            <Link key={l.id} to={`/lesson/${l.id}`} className={`lesson-row ${l === firstTodo ? 'next' : ''}`}>
              <span className={`lesson-idx ${s ? 'done' : ''}`}>{s ? '✓' : i + 1}</span>
              <span className="grow">
                <strong>{l.title}</strong>
                <span className="muted small"> · {l.steps.length} steps</span>
              </span>
              <span className="stars">{s ? stars(s) : ''}</span>
            </Link>
          )
        })}
        <Link to={`/quiz/${c.id}`} className="lesson-row quiz">
          <span className={`lesson-idx ${quiz !== undefined && quiz >= QUIZ_PASS ? 'done' : ''}`}>?</span>
          <span className="grow">
            <strong>Chapter quiz</strong>
            <span className="muted small"> · {QUIZ_PASS}% to pass and unlock the next chapter</span>
          </span>
          <span className="muted">{quiz !== undefined ? `Best ${quiz}%` : ''}</span>
        </Link>
      </div>
    </div>
  )
}
