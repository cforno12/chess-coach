import { Link } from 'react-router-dom'
import { chapters, lessons } from '../content'
import { openings } from '../content/openings'
import { dueCards } from '../store/due'
import { QUIZ_PASS, useProgress } from '../store/progress'
import { currentStreak, dayKey, isDue } from '../store/srs'
import { Icon } from '../ui/icons'
import { PieceLineup, Seal, Silhouette, SplitEmblem, type PieceName } from '../ui/pieces'
import { chapterDone, chapterLabel, isUnlocked } from '../ui/util'

/** Each part opens with a two-tone band, the way the parts of a book open with a full-page plate. */
const parts: { label: string; level: string; sub: string; piece: PieceName }[] = [
  { label: 'The Basics', level: 'Start here', sub: 'The board, the pieces, the rules', piece: 'pawn' },
  { label: 'Part One', level: '0–800 Elo', sub: 'Beginner', piece: 'knight' },
  { label: 'Part Two', level: '800–1800 Elo', sub: 'Intermediate', piece: 'king' },
  { label: 'Part Three', level: '1800+ Elo', sub: 'Advanced', piece: 'queen' },
]

function PartBanner({ part }: { part: number }) {
  const p = parts[part]
  return (
    <header className="part-banner">
      <div className="pb-dark">
        <h2 className="pb-label">{p.label}</h2>
      </div>
      <div className="pb-light">
        <span className="pb-elo">{p.level}</span>
        <span className="pb-sub">{p.sub}</span>
      </div>
      <SplitEmblem piece={p.piece} tile={false} darkSide="left" stand className="pb-emblem" />
    </header>
  )
}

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
        <div className="hero-text">
          <span className="overline">An interactive chess course</span>
          {doneCount === 0 ? (
            <h1>
              Learn chess <span className="accent">by playing it</span>
            </h1>
          ) : (
            <h1>
              Welcome <span className="accent">back</span>
            </h1>
          )}
          <p className="muted">
            {doneCount} of {lessons.length} lessons complete · {streak} day streak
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
        <div className="hero-art">
          <PieceLineup />
        </div>
        {streak > 0 ? (
          <Seal className="hero-seal" label={`${streak} day streak`}>
            <strong>{streak}</strong>
            <span>day streak</span>
          </Seal>
        ) : (
          <Seal className="hero-seal" label={`${lessons.length} lessons`}>
            <strong>{lessons.length}</strong>
            <span>lessons</span>
          </Seal>
        )}
      </section>

      {parts.map((_, part) => (
        <section key={part}>
          <PartBanner part={part} />
          <div className="cards">
            {chapters.map((c, idx) => {
              if (c.part !== part) return null
              const open = isUnlocked(chapters, idx, p)
              const done = chapterDone(c, p)
              const quiz = p.quizzes[c.id]
              const body = (
                <>
                  <div className="card-top">
                    <div className="grow">
                      <span className="overline">{chapterLabel(c.num)}</span>
                      <strong className="card-title">{c.title}</strong>
                    </div>
                    {!open && (
                      <span className="lock" aria-label="Locked">
                        <Icon name="lock" />
                      </span>
                    )}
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
      <div className="end-mark">
        <Silhouette piece="rook" />
      </div>
      <p className="muted small center">
        Chapters unlock when you pass the previous quiz ({QUIZ_PASS}%). Chapters 16 to 18 are always open, and you can open
        everything from the Progress page.
      </p>
    </div>
  )
}
