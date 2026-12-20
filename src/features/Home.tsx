import { Link } from 'react-router-dom'
import { chapters, lessons, partNames } from '../content'
import { openings } from '../content/openings'
import { QUIZ_PASS, useProgress } from '../store/progress'
import { currentStreak, dayKey, isDue } from '../store/srs'
import { chapterDone, isUnlocked } from '../ui/util'
import { dueCards } from './Review'

export function HomePage() {
  const p = useProgress()
  const today = dayKey()
  const streak = currentStreak(p.streak, today)
  const due = dueCards().length
  const openingsDue = openings.filter((o) => p.openings[o.id] && isDue(p.openings[o.id], today)).length
  const next = lessons.find((l) => !p.lessons[l.id])
  const doneCount = lessons.filter((l) => p.lessons[l.id]).length

  return (
    <div className="page">
      <section className="hero">
        <div>
          <h1>{doneCount === 0 ? 'Learn chess by playing it' : 'Welcome back'}</h1>
          <p className="muted">
            {doneCount} of {lessons.length} lessons complete · 🔥 {streak} day streak
          </p>
          <div className="row">
            {next && (
              <Link className="btn primary" to={`/lesson/${next.id}`}>
                {doneCount === 0 ? 'Start the first lesson' : `Continue: ${next.title}`}
              </Link>
            )}
            {due > 0 && (
              <Link className="btn" to="/review">
                Review {due} card{due > 1 ? 's' : ''}
              </Link>
            )}
            {openingsDue > 0 && (
              <Link className="btn" to="/openings">
                {openingsDue} opening{openingsDue > 1 ? 's' : ''} to practise
              </Link>
            )}
          </div>
        </div>
      </section>

      {[0, 1, 2].map((part) => (
        <section key={part}>
          <h3 className="section-title">{partNames[part]}</h3>
          <div className="cards">
            {chapters.map((c, idx) => {
              if (c.part !== part) return null
              const open = isUnlocked(chapters, idx, p)
              const done = chapterDone(c, p)
              const quiz = p.quizzes[c.id]
              const body = (
                <>
                  <div className="card-top">
                    <span className="chapter-num">{c.num === 0 ? '♟' : c.num}</span>
                    <strong>{c.title}</strong>
                    {!open && <span className="lock" aria-label="Locked">🔒</span>}
                  </div>
                  <p className="muted small">{c.blurb}</p>
                  <div className="progress-bar thin">
                    <div style={{ width: `${(done / c.lessons.length) * 100}%` }} />
                  </div>
                  <div className="card-foot muted small">
                    <span>
                      {done}/{c.lessons.length} lessons
                    </span>
                    <span className={quiz !== undefined && quiz >= QUIZ_PASS ? 'pass' : ''}>
                      {quiz !== undefined ? `Quiz ${quiz}%` : 'Quiz not taken'}
                    </span>
                  </div>
                </>
              )
              return open ? (
                <Link key={c.id} to={`/chapter/${c.id}`} className="card link" data-testid={`chapter-${c.id}`}>
                  {body}
                </Link>
              ) : (
                <div key={c.id} className="card locked" title="Pass the previous chapter's quiz to unlock" data-testid={`chapter-${c.id}`}>
                  {body}
                </div>
              )
            })}
          </div>
        </section>
      ))}
      <p className="muted small center">
        Chapters unlock when you pass the previous quiz ({QUIZ_PASS}%). You can open everything from the Progress page.
      </p>
    </div>
  )
}
