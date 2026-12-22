import { Link, useParams } from 'react-router-dom'
import { chapters, getChapter } from '../content'
import { hasPractice } from '../content/practice'
import { QUIZ_PASS, useProgress } from '../store/progress'
import { Icon } from '../ui/icons'
import { Silhouette, SplitEmblem } from '../ui/pieces'
import { chapterLabel, isUnlocked, stars } from '../ui/util'

export function ChapterPage() {
  const { id = '' } = useParams()
  const p = useProgress()
  const c = getChapter(id)
  if (!c) return <p className="page">Chapter not found.</p>
  if (!isUnlocked(chapters, chapters.indexOf(c), p)) {
    return (
      <div className="page narrow center">
        <div className="status-art">
          <SplitEmblem piece="rook" size="100%" />
        </div>
        <span className="overline">{chapterLabel(c.num)}</span>
        <h1>{c.title}</h1>
        <p>
          <Icon name="lock" /> Pass the previous chapter's quiz to unlock this one, or open all chapters from the Progress page.
        </p>
        <Link className="btn primary" to="/">
          Back to chapters
        </Link>
      </div>
    )
  }
  const quiz = p.quizzes[c.id]
  const passed = quiz !== undefined && quiz >= QUIZ_PASS
  const firstTodo = c.lessons.find((l) => !p.lessons[l.id])
  /** The lessons on the ten imbalances have numbers of their own, which the texts refer to. */
  const numbered = c.lessons.some((l) => l.n)
  return (
    <div className="page narrow">
      <Link to="/" className="back-link">
        ← All chapters
      </Link>
      <header className="opener">
        <span className="overline">{chapterLabel(c.num)}</span>
        <h1>{c.title}</h1>
        <p className="lede">{c.blurb}</p>
        {c.pages && (
          <p className="muted small">
            These lessons follow <cite>How to Reassess Your Chess</cite> by Jeremy Silman (4th edition, {c.pages}).
          </p>
        )}
      </header>
      <section className="framed">
        <div className="frame-mark">
          <Silhouette piece="king" />
        </div>
        <h2 className="frame-title">In this chapter</h2>
        <div className="lesson-list">
          {c.lessons.map((l, i) => {
            const s = p.lessons[l.id]
            return (
              <div key={l.id} className={`lesson-row ${l === firstTodo ? 'next' : ''}`}>
                <Link to={`/lesson/${l.id}`} className="lesson-main">
                  <span className={`lesson-idx ${s ? 'done' : ''}`}>{s ? <Icon name="check" /> : numbered ? (l.n ?? '•') : i + 1}</span>
                  <span className="grow">
                    <strong>{l.title}</strong>
                    <span className="muted small">
                      {' · '}
                      {l.n && `Imbalance ${l.n} · `}
                      {l.pages && `${l.pages} · `}
                      {l.steps.length} steps
                    </span>
                  </span>
                  <span className="stars" aria-label={s ? `${s} of 3 stars` : undefined}>
                    {s ? stars(s) : ''}
                  </span>
                </Link>
                {s && hasPractice(l.id) && (
                  <Link to={`/practice/${l.id}`} className="btn ghost small" aria-label={`Practise ${l.title}`}>
                    Practise
                  </Link>
                )}
              </div>
            )
          })}
        </div>
      </section>
      <Link to={`/quiz/${c.id}`} className="lesson-row quiz">
        <span className={`lesson-idx ${passed ? 'done' : ''}`}>{passed ? <Icon name="check" /> : '?'}</span>
        <span className="grow">
          <strong>{c.test?.title ?? 'Chapter quiz'}</strong>
          <span className="muted small">
            {c.test
              ? ` · ${c.test.pages} · ${c.test.questions.length} questions · ${QUIZ_PASS}% to pass`
              : ` · ${QUIZ_PASS}% to pass and unlock the next chapter`}
          </span>
        </span>
        <span className="muted">{quiz !== undefined ? `Best ${quiz}%` : ''}</span>
      </Link>
    </div>
  )
}
