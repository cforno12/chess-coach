/** Thin promise wrapper around the Stockfish WASM worker (UCI protocol). */

export interface Level {
  name: string
  elo: string
  skill: number
  depth: number
  /** Chance of playing a random legal move instead of the engine's choice. */
  blunder: number
}

export const LEVELS: Level[] = [
  { name: 'Level 1', elo: '~400', skill: 0, depth: 1, blunder: 0.45 },
  { name: 'Level 2', elo: '~600', skill: 0, depth: 1, blunder: 0.25 },
  { name: 'Level 3', elo: '~800', skill: 0, depth: 2, blunder: 0.1 },
  { name: 'Level 4', elo: '~1000', skill: 2, depth: 3, blunder: 0 },
  { name: 'Level 5', elo: '~1200', skill: 5, depth: 5, blunder: 0 },
  { name: 'Level 6', elo: '~1500', skill: 9, depth: 7, blunder: 0 },
  { name: 'Level 7', elo: '~1800', skill: 14, depth: 10, blunder: 0 },
  { name: 'Level 8', elo: '2200+', skill: 20, depth: 14, blunder: 0 },
]

export interface Evaluation {
  /** Centipawns from White's point of view (mate scores are clamped to +-10000). */
  cp: number
  mate: number | null
  best: string | null
}

/** One line of an analysis. Scores are from the point of view of the side to move. */
export interface PvLine {
  /** Its first move. */
  uci: string
  /** Centipawns; a forced mate counts as a score beyond any other. */
  cp: number
  /** Moves until mate, negative when the side to move gets mated. */
  mate: number | null
  depth: number
  pv: string[]
}
export interface Analysis {
  depth: number
  /** Best line first. */
  lines: PvLine[]
}

interface AnalyseOptions {
  /** Only look at these moves (UCI). */
  moves?: string[]
  /** How many lines to give. */
  lines?: number
  depth?: number
  /** Time limit. */
  ms?: number
}

const MATE = 100_000

/** Reads the engine's "info … pv …" output, keeping the last word on each line. Null when there is none. */
export function readAnalysis(output: string[]): Analysis | null {
  const lines: PvLine[] = []
  for (const l of output) {
    const score = l.match(/ score (cp|mate) (-?\d+)/)
    const depth = l.match(/ depth (\d+)/)
    const pv = l.split(' pv ')[1]?.trim().split(/\s+/)
    if (!l.startsWith('info ') || !score || !depth || !pv || / (lower|upper)bound/.test(l)) continue
    const value = Number(score[2])
    const mate = score[1] === 'mate' ? value : null
    const cp = mate === null ? value : mate > 0 ? MATE - mate : -MATE - mate
    lines[Number(l.match(/ multipv (\d+)/)?.[1] ?? 1) - 1] = { uci: pv[0], cp, mate, depth: Number(depth[1]), pv }
  }
  const found = lines.filter(Boolean)
  return found.length ? { depth: Math.min(...found.map((l) => l.depth)), lines: found } : null
}

type Listener = (line: string) => void

/** How long the engine may take to start (ms) before it counts as broken. */
const START_LIMIT = 20_000

export class Engine {
  /** False once the engine is known not to work: its file didn't load, or it never answered. */
  ok = true
  private worker: Worker
  private listeners = new Set<Listener>()
  private queue: Promise<unknown> = Promise.resolve()
  private skill = -1
  /** Resolves if the engine turns out not to work. */
  private broken: Promise<null>
  /** Counts the analyses asked for: only the newest one matters. */
  private asked = 0

  constructor() {
    this.worker = new Worker(`${import.meta.env.BASE_URL}engine/stockfish-19-lite-single.js`)
    this.worker.onmessage = (e) => {
      const line = typeof e.data === 'string' ? e.data : String(e.data)
      this.listeners.forEach((l) => l(line))
    }
    this.broken = new Promise((resolve) => {
      const fail = () => {
        this.ok = false
        resolve(null)
      }
      const late = setTimeout(fail, START_LIMIT)
      this.worker.onerror = fail
      this.queue = this.run('uci', (l) => l === 'uciok').then(() => clearTimeout(late))
    })
  }

  private send(cmd: string) {
    this.worker.postMessage(cmd)
  }

  /** Sends a command and resolves with all output lines once `done` matches. */
  private run(cmd: string, done: (line: string) => boolean): Promise<string[]> {
    return new Promise((resolve) => {
      const lines: string[] = []
      const l: Listener = (line) => {
        lines.push(line)
        if (done(line)) {
          this.listeners.delete(l)
          resolve(lines)
        }
      }
      this.listeners.add(l)
      this.send(cmd)
    })
  }

  private enqueue<T>(job: () => Promise<T>): Promise<T> {
    const next = this.queue.then(job, job)
    this.queue = next.catch(() => undefined)
    return next
  }

  private async search(fen: string, skill: number, go: string): Promise<string[]> {
    if (skill !== this.skill) {
      this.send(`setoption name Skill Level value ${skill}`)
      this.skill = skill
    }
    this.send(`position fen ${fen}`)
    return this.run(`go ${go}`, (l) => l.startsWith('bestmove'))
  }

  /** Best move in UCI form (e.g. "e2e4", "e7e8q"), or null when there is none. */
  bestMove(fen: string, level: Level): Promise<string | null> {
    return this.enqueue(async () => {
      const lines = await this.search(fen, level.skill, `depth ${level.depth}`)
      const mv = lines[lines.length - 1].split(' ')[1]
      return mv && mv !== '(none)' ? mv : null
    })
  }

  evaluate(fen: string, depth = 12): Promise<Evaluation> {
    return this.enqueue(async () => {
      const lines = await this.search(fen, 20, `depth ${depth}`)
      const sign = fen.split(' ')[1] === 'b' ? -1 : 1
      let cp = 0
      let mate: number | null = null
      for (const l of lines) {
        const m = l.match(/score (cp|mate) (-?\d+)/)
        if (!m || l.includes('bound')) continue
        if (m[1] === 'cp') {
          cp = sign * Number(m[2])
          mate = null
        } else {
          mate = sign * Number(m[2])
          cp = Math.sign(mate || -sign) * 10000
        }
      }
      const best = lines[lines.length - 1].split(' ')[1]
      return { cp, mate, best: best && best !== '(none)' ? best : null }
    })
  }

  /**
   * Looks at a position until `depth` or the time limit is reached. A new request ends the one in progress, which then
   * gives what it has found so far. Null when there is nothing to give: a newer request came first, or the engine
   * doesn't work.
   */
  analyse(fen: string, { moves, lines = 1, depth = 18, ms = 1500 }: AnalyseOptions = {}): Promise<Analysis | null> {
    this.stop()
    const request = this.asked
    const job = this.enqueue(async () => {
      if (request !== this.asked) return null
      this.send(`setoption name MultiPV value ${lines}`)
      const output = await this.search(fen, 20, `depth ${depth} movetime ${ms}${moves ? ` searchmoves ${moves.join(' ')}` : ''}`)
      this.send('setoption name MultiPV value 1')
      return readAnalysis(output)
    })
    return Promise.race([job, this.broken])
  }

  /** Ends the analysis in progress and drops the one waiting. */
  stop() {
    this.asked++
    this.send('stop')
  }

  dispose() {
    this.worker.terminate()
  }
}

let shared: Engine | undefined

/** The engine that comments on moves in the lessons, started when first needed. Null where it doesn't work: lessons go on without it. */
export function lessonEngine(): Engine | null {
  try {
    shared ??= new Engine()
  } catch {
    return null // no web workers
  }
  return shared.ok ? shared : null
}
