import { useRef, useState } from 'react'
import { chapters, lessons } from '../content'
import { openings } from '../content/openings'
import { actions, getProgress, QUIZ_PASS, useProgress } from '../store/progress'
import { addDays, currentStreak, dayKey } from '../store/srs'
import { chapterDone } from '../ui/util'

export function ProgressPage() {
  const p = useProgress()
  const file = useRef<HTMLInputElement>(null)
  const [msg, setMsg] = useState<string | null>(null)
  const today = dayKey()
  const cards = Object.values(p.cards)
  const seen = cards.reduce((n, c) => n + c.seen, 0)
  const right = cards.reduce((n, c) => n + c.correct, 0)
  const days = Array.from({ length: 28 }, (_, i) => addDays(today, i - 27))
  const max = Math.max(1, ...days.map((d) => p.activity[d] ?? 0))
  const boxes = [1, 2, 3, 4, 5].map((b) => cards.filter((c) => c.box === b).length)

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(getProgress(), null, 2)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `chess-coach-progress-${today}.json`
    a.click()
    URL.revokeObjectURL(a.href)
  }
  const importJson = async (f: File | undefined) => {
    if (!f) return
    try {
      actions.importJson(await f.text())
      setMsg('Progress imported.')
    } catch {
      setMsg('That file could not be read as a progress export.')
    }
  }

  return (
    <div className="page">
      <span className="overline">Your record</span>
      <h1>Progress</h1>
      <div className="stats">
        <Stat label="Day streak" value={`${currentStreak(p.streak, today)}`} sub={`Best ${p.streak.best}`} />
        <Stat label="Lessons" value={`${lessons.filter((l) => p.lessons[l.id]).length}/${lessons.length}`} />
        <Stat label="Quizzes passed" value={`${chapters.filter((c) => (p.quizzes[c.id] ?? 0) >= QUIZ_PASS).length}/${chapters.length}`} />
        <Stat label="Accuracy" value={seen ? `${Math.round((right / seen) * 100)}%` : '–'} sub={`${seen} answers`} />
        <Stat label="Openings known" value={`${Object.keys(p.openings).length}/${openings.length}`} />
        <Stat label="Games vs computer" value={`${p.games.won}W ${p.games.drawn}D ${p.games.lost}L`} />
      </div>

      <h3 className="section-title">Last 4 weeks</h3>
      <div className="activity" aria-label="Exercises per day">
        {days.map((d) => (
          <div key={d} className="bar" title={`${d}: ${p.activity[d] ?? 0} exercises`}>
            <div style={{ height: `${((p.activity[d] ?? 0) / max) * 100}%` }} />
          </div>
        ))}
      </div>

      <h3 className="section-title">Memory strength</h3>
      <p className="muted small">Cards move right each time you remember them in Review (1, 3, 7, 16, 35 days).</p>
      <div className="boxes">
        {boxes.map((n, i) => (
          <div key={i} className="box">
            <strong>{n}</strong>
            <span className="muted small">{['Learning', '3 days', '1 week', '2 weeks', 'Mastered'][i]}</span>
          </div>
        ))}
      </div>

      <h3 className="section-title">Chapters</h3>
      <table className="table">
        <tbody>
          {chapters.map((c) => (
            <tr key={c.id}>
              <td>{c.num ? `${c.num}. ` : ''}{c.title}</td>
              <td className="muted">
                {chapterDone(c, p)}/{c.lessons.length} lessons
              </td>
              <td className={(p.quizzes[c.id] ?? 0) >= QUIZ_PASS ? 'pass' : 'muted'}>{p.quizzes[c.id] !== undefined ? `Quiz ${p.quizzes[c.id]}%` : '–'}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h3 className="section-title">Settings</h3>
      <div className="settings">
        <label className="check">
          <input type="checkbox" checked={p.settings.theme === 'dark'} onChange={(e) => actions.setSettings({ theme: e.target.checked ? 'dark' : 'light' })} /> Dark theme
        </label>
        <label className="check">
          <input type="checkbox" checked={p.settings.sound} onChange={(e) => actions.setSettings({ sound: e.target.checked })} /> Sounds
        </label>
        <label className="check">
          <input type="checkbox" checked={p.settings.haptics} onChange={(e) => actions.setSettings({ haptics: e.target.checked })} /> Haptic feedback
        </label>
        <label className="check">
          <input type="checkbox" checked={p.settings.coords} onChange={(e) => actions.setSettings({ coords: e.target.checked })} /> Board coordinates
        </label>
        <label className="check">
          <input type="checkbox" data-testid="unlock-all" checked={p.settings.unlockAll} onChange={(e) => actions.setSettings({ unlockAll: e.target.checked })} /> Unlock all chapters
        </label>
      </div>
      <p className="muted small">Progress is saved in this browser only. Export it to back it up or move it to another device.</p>
      <div className="row">
        <button className="btn" onClick={exportJson}>
          Export progress
        </button>
        <button className="btn" onClick={() => file.current?.click()}>
          Import progress
        </button>
        <input ref={file} type="file" accept="application/json" hidden onChange={(e) => importJson(e.target.files?.[0])} />
        <button
          className="btn danger"
          onClick={() => {
            if (confirm('Erase all progress in this browser?')) actions.reset()
          }}
        >
          Reset
        </button>
      </div>
      {msg && <p className="muted">{msg}</p>}
    </div>
  )
}

function Stat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="stat">
      <span className="overline">{label}</span>
      <strong>{value}</strong>
      {sub && <span className="muted small">{sub}</span>}
    </div>
  )
}
