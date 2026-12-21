import { useSyncExternalStore } from 'react'
import { bumpStreak, dayKey, grade, type CardState, type Streak } from './srs'

export interface Settings {
  theme: 'dark' | 'light'
  sound: boolean
  /** Vibration on Android; a system tick on iOS 18+ via a hidden switch. */
  haptics: boolean
  /** Let every chapter be opened without passing the previous quiz. */
  unlockAll: boolean
  coords: boolean
}

export interface Progress {
  version: 1
  /** lessonId -> stars (1-3) */
  lessons: Record<string, number>
  /** chapterId -> best quiz score, 0-100 */
  quizzes: Record<string, number>
  cards: Record<string, CardState>
  /** opening line id -> review state */
  openings: Record<string, CardState>
  streak: Streak
  /** day -> exercises answered */
  activity: Record<string, number>
  games: { won: number; lost: number; drawn: number }
  settings: Settings
}

const KEY = 'chess-coach-progress-v1'
export const QUIZ_PASS = 70

export function emptyProgress(): Progress {
  return {
    version: 1,
    lessons: {},
    quizzes: {},
    cards: {},
    openings: {},
    streak: { count: 0, best: 0, last: null },
    activity: {},
    games: { won: 0, lost: 0, drawn: 0 },
    settings: { theme: 'light', sound: true, haptics: true, unlockAll: false, coords: true },
  }
}

/** Merges saved data over defaults so older saves keep working when fields are added. */
export function normalize(raw: unknown): Progress {
  const base = emptyProgress()
  if (!raw || typeof raw !== 'object') return base
  const r = raw as Partial<Progress>
  return {
    ...base,
    ...r,
    version: 1,
    streak: { ...base.streak, ...r.streak },
    games: { ...base.games, ...r.games },
    settings: { ...base.settings, ...r.settings },
  }
}

function load(): Progress {
  try {
    return normalize(JSON.parse(localStorage.getItem(KEY) ?? 'null'))
  } catch {
    return emptyProgress()
  }
}

let state: Progress = typeof localStorage === 'undefined' ? emptyProgress() : load()
const listeners = new Set<() => void>()

function set(next: Progress) {
  state = next
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    /* storage full or blocked: keep working in memory */
  }
  listeners.forEach((l) => l())
}

export function getProgress(): Progress {
  return state
}

export function useProgress(): Progress {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => state,
  )
}

function touch(p: Progress, exercises = 0): Progress {
  const today = dayKey()
  return {
    ...p,
    streak: bumpStreak(p.streak, today),
    activity: { ...p.activity, [today]: (p.activity[today] ?? 0) + exercises },
  }
}

export const actions = {
  /** Records an answer to a card (lesson, quiz or review) and schedules its next review. */
  answerCard(id: string, correct: boolean, reschedule = true) {
    const p = touch(state, 1)
    const prev = p.cards[id]
    const today = dayKey()
    // A first-time correct answer in a lesson only introduces the card; it is due tomorrow.
    const next = reschedule || !prev ? grade(prev, correct, today) : prev
    set({ ...p, cards: { ...p.cards, [id]: next } })
  },
  /** Counts a generated practice exercise towards the streak and daily activity. It is never scheduled for review. */
  practiced() {
    set(touch(state, 1))
  },
  completeLesson(id: string, stars: number) {
    const p = touch(state)
    set({ ...p, lessons: { ...p.lessons, [id]: Math.max(p.lessons[id] ?? 0, stars) } })
  },
  finishQuiz(chapterId: string, score: number) {
    const p = touch(state)
    set({ ...p, quizzes: { ...p.quizzes, [chapterId]: Math.max(p.quizzes[chapterId] ?? 0, score) } })
  },
  answerOpening(id: string, correct: boolean) {
    const p = touch(state, 1)
    set({ ...p, openings: { ...p.openings, [id]: grade(p.openings[id], correct, dayKey()) } })
  },
  recordGame(result: 'won' | 'lost' | 'drawn') {
    const p = touch(state)
    set({ ...p, games: { ...p.games, [result]: p.games[result] + 1 } })
  },
  setSettings(s: Partial<Settings>) {
    set({ ...state, settings: { ...state.settings, ...s } })
  },
  importJson(text: string) {
    set(normalize(JSON.parse(text)))
  },
  reset() {
    set(emptyProgress())
  },
}
