import { useEffect } from 'react'
import { HashRouter, NavLink, Route, Routes, useLocation } from 'react-router-dom'
import { ChapterPage } from './features/Chapter'
import { GlossaryPage } from './features/Glossary'
import { HomePage } from './features/Home'
import { LessonPage } from './features/Lesson'
import { OpeningsPage, OpeningTrainer } from './features/Openings'
import { PlayPage } from './features/Play'
import { ProgressPage } from './features/Progress'
import { QuizPage } from './features/Quiz'
import { dueCards, ReviewPage } from './features/Review'
import { useProgress } from './store/progress'
import { Icon, type IconName } from './ui/icons'
import { SplitEmblem } from './ui/pieces'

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
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/chapter/:id" element={<ChapterPage />} />
          <Route path="/lesson/:id" element={<LessonPage />} />
          <Route path="/quiz/:id" element={<QuizPage />} />
          <Route path="/review" element={<ReviewPage />} />
          <Route path="/openings" element={<OpeningsPage />} />
          <Route path="/openings/:id" element={<OpeningTrainer />} />
          <Route path="/play" element={<PlayPage />} />
          <Route path="/progress" element={<ProgressPage />} />
          <Route path="/glossary" element={<GlossaryPage />} />
          <Route path="*" element={<HomePage />} />
        </Routes>
      </main>
    </HashRouter>
  )
}
