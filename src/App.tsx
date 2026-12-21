import { lazy, Suspense, useEffect } from 'react'
import { HashRouter, NavLink, Route, Routes, useLocation } from 'react-router-dom'
import { HomePage } from './features/Home'
import { dueCards } from './store/due'
import { useProgress } from './store/progress'
import { Icon, type IconName } from './ui/icons'
import { SplitEmblem } from './ui/pieces'

// Every page but Home loads on first visit, so the board, engine and trainers stay out of the first download.
const ChapterPage = lazy(() => import('./features/Chapter').then((m) => ({ default: m.ChapterPage })))
const GlossaryPage = lazy(() => import('./features/Glossary').then((m) => ({ default: m.GlossaryPage })))
const LessonPage = lazy(() => import('./features/Lesson').then((m) => ({ default: m.LessonPage })))
const PracticePage = lazy(() => import('./features/Lesson').then((m) => ({ default: m.PracticePage })))
const OpeningsPage = lazy(() => import('./features/Openings').then((m) => ({ default: m.OpeningsPage })))
const OpeningTrainer = lazy(() => import('./features/Openings').then((m) => ({ default: m.OpeningTrainer })))
const PlayPage = lazy(() => import('./features/Play').then((m) => ({ default: m.PlayPage })))
const ProgressPage = lazy(() => import('./features/Progress').then((m) => ({ default: m.ProgressPage })))
const QuizPage = lazy(() => import('./features/Quiz').then((m) => ({ default: m.QuizPage })))
const ReviewPage = lazy(() => import('./features/Review').then((m) => ({ default: m.ReviewPage })))

function Nav() {
  useProgress()
  const due = dueCards().length
  const items: [string, string, IconName][] = [
    ['/', 'Learn', 'learn'],
    ['/review', 'Review', 'review'],
    ['/openings', 'Openings', 'openings'],
    ['/play', 'Play', 'play'],
    ['/progress', 'Progress', 'progress'],
    ['/glossary', 'Glossary', 'glossary'],
  ]
  return (
    <nav className="nav">
      <NavLink to="/" className="brand" aria-label="Chess Coach, home">
        <SplitEmblem piece="knight" className="brand-mark" size={30} />
        <span className="wordmark">
          Chess <em>Coach</em>
        </span>
      </NavLink>
      <div className="nav-links">
        {items.map(([to, label, icon]) => (
          <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => (isActive ? 'active' : '')}>
            <span className="nav-icon">
              <Icon name={icon} />
            </span>
            <span className="nav-label">{label}</span>
            {to === '/review' && due > 0 && <span className="pill">{due}</span>}
          </NavLink>
        ))}
      </div>
    </nav>
  )
}

function ScrollTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

export default function App() {
  const theme = useProgress().settings.theme
  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])
  return (
    <HashRouter>
      <ScrollTop />
      <Nav />
      <main>
        <Suspense fallback={null}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/chapter/:id" element={<ChapterPage />} />
            <Route path="/lesson/:id" element={<LessonPage />} />
            <Route path="/practice/:id" element={<PracticePage />} />
            <Route path="/quiz/:id" element={<QuizPage />} />
            <Route path="/review" element={<ReviewPage />} />
            <Route path="/openings" element={<OpeningsPage />} />
            <Route path="/openings/:id" element={<OpeningTrainer />} />
            <Route path="/play" element={<PlayPage />} />
            <Route path="/progress" element={<ProgressPage />} />
            <Route path="/glossary" element={<GlossaryPage />} />
            <Route path="*" element={<HomePage />} />
          </Routes>
        </Suspense>
      </main>
    </HashRouter>
  )
}
