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

type Listener = (line: string) => void

export class Engine {
  private worker: Worker
  private listeners = new Set<Listener>()
  private queue: Promise<unknown> = Promise.resolve()
  private skill = -1

  constructor() {
    this.worker = new Worker(`${import.meta.env.BASE_URL}engine/stockfish-19-lite-single.js`)
    this.worker.onmessage = (e) => {
      const line = typeof e.data === 'string' ? e.data : String(e.data)
      this.listeners.forEach((l) => l(line))
    }
    this.queue = this.run('uci', (l) => l === 'uciok')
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

  private async search(fen: string, skill: number, depth: number): Promise<string[]> {
    if (skill !== this.skill) {
      this.send(`setoption name Skill Level value ${skill}`)
      this.skill = skill
    }
    this.send(`position fen ${fen}`)
    return this.run(`go depth ${depth}`, (l) => l.startsWith('bestmove'))
  }

  /** Best move in UCI form (e.g. "e2e4", "e7e8q"), or null when there is none. */
  bestMove(fen: string, level: Level): Promise<string | null> {
    return this.enqueue(async () => {
      const lines = await this.search(fen, level.skill, level.depth)
      const mv = lines[lines.length - 1].split(' ')[1]
      return mv && mv !== '(none)' ? mv : null
    })
  }

  evaluate(fen: string, depth = 12): Promise<Evaluation> {
    return this.enqueue(async () => {
      const lines = await this.search(fen, 20, depth)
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

  dispose() {
    this.worker.terminate()
  }
}
