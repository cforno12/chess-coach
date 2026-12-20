/* Browser tests against the production build, served under a sub-path like GitHub Pages.
   Usage: npm run build && npm run e2e   (needs Playwright with Chromium installed) */
const { chromium } = require('playwright')
const http = require('http')
const fs = require('fs')
const path = require('path')

const DIST = path.join(__dirname, '..', 'dist')
const BASE = '/chess-coach/'
const SHOTS = path.join(__dirname, 'shots')
const key = JSON.parse(fs.readFileSync(path.join(__dirname, '.answers.json'), 'utf8'))
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.wasm': 'application/wasm', '.svg': 'image/svg+xml', '.json': 'application/json' }

function serve() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const url = req.url.split('?')[0]
      if (!url.startsWith(BASE)) return res.writeHead(404).end('outside base')
      let file = path.join(DIST, url.slice(BASE.length) || 'index.html')
      if (!file.startsWith(DIST) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) return res.writeHead(404).end('not found')
      res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream' })
      fs.createReadStream(file).pipe(res)
    })
    server.listen(0, () => resolve(server))
  })
}

let passed = 0
const failures = []
async function test(name, fn) {
  try {
    await fn()
    passed++
    console.log('  ok   ' + name)
  } catch (e) {
    failures.push(name)
    console.log('  FAIL ' + name + '\n       ' + String(e.message || e).split('\n')[0])
  }
}
function assert(cond, msg) {
  if (!cond) throw new Error(msg)
}

async function main() {
  fs.mkdirSync(SHOTS, { recursive: true })
  const server = await serve()
  const root = `http://localhost:${server.address().port}${BASE}`
  const browser = await chromium.launch()
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 820 }, deviceScaleFactor: 2 })
  const page = await ctx.newPage()
  const errors = []
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message))
  page.on('console', (m) => m.type() === 'error' && errors.push('console: ' + m.text()))
  page.on('requestfailed', (r) => errors.push('requestfailed: ' + r.url()))
  page.on('response', (r) => r.status() >= 400 && errors.push(`http ${r.status()}: ${r.url()}`))

  const go = (hash) => page.goto(root + '#' + hash)
  const coach = page.locator('[data-testid=coach]')
  const shot = (name) => page.screenshot({ path: path.join(SHOTS, name + '.png') })

  async function xy(square, orientation) {
    const box = await page.locator('cg-board').boundingBox()
    const size = box.width / 8
    let f = square.charCodeAt(0) - 97
    let r = 8 - Number(square[1])
    if (orientation === 'black') {
      f = 7 - f
      r = 7 - r
    }
    return [box.x + (f + 0.5) * size, box.y + (r + 0.5) * size]
  }
  async function drag(from, to, orientation = 'white') {
    const [x1, y1] = await xy(from, orientation)
    const [x2, y2] = await xy(to, orientation)
    await page.mouse.move(x1, y1)
    await page.mouse.down()
    await page.mouse.move((x1 + x2) / 2, (y1 + y2) / 2, { steps: 3 })
    await page.mouse.move(x2, y2, { steps: 3 })
    await page.mouse.up()
  }
  async function clickSquare(sq, orientation = 'white') {
    const [x, y] = await xy(sq, orientation)
    await page.mouse.click(x, y)
  }
  const fen = () => page.locator('[data-testid=board]').getAttribute('data-fen')
  async function waitFenChange(prev) {
    await page.waitForFunction((p) => document.querySelector('[data-testid=board]')?.getAttribute('data-fen') !== p, prev, { timeout: 8000 })
  }
  async function play(m, orientation) {
    const before = await fen()
    await drag(m.from, m.to, orientation)
    if (m.promotion) await page.locator('.promo-btn').first().click()
    await waitFenChange(before)
  }

  /** Answers the step on screen. `wrong` deliberately misses it where possible. */
  async function answer({ wrong = false } = {}) {
    await page.waitForSelector('cg-board')
    const id = await coach.getAttribute('data-step-id')
    const a = key.steps[id]
    assert(a, 'no answer key for ' + id)
    if (a.type === 'choice') {
      const idx = wrong ? (a.answer + 1) % a.options : a.answer
      await page.locator('.option').nth(idx).click()
    } else if (a.type === 'squares') {
      const all = 'abcdefgh'.split('').flatMap((f) => [1, 2, 3, 4, 5, 6, 7, 8].map((r) => f + r))
      const picks = wrong ? [all.find((s) => !a.answer.includes(s))] : a.answer
      for (const s of picks) await clickSquare(s, a.orientation)
      await page.getByRole('button', { name: 'Check' }).click()
    } else if (a.type === 'move' || a.type === 'sequence') {
      for (let i = 0; i < a.moves.length; i++) {
        await page.waitForFunction(() => document.querySelector('cg-board piece') && !document.querySelector('cg-board piece.anim'))
        if (i > 0) await page.waitForTimeout(650) // opponent's scripted reply
        await play(a.moves[i], a.orientation)
      }
    }
    if (a.type !== 'explain' && a.type !== 'drill') await page.waitForSelector('[data-testid=result]')
    return a
  }
  const next = () => page.locator('.coach-actions .btn.primary').click()

  async function completeLesson(id, { stopAt } = {}) {
    await go('/lesson/' + id)
    const steps = key.lessons.find((l) => l.id === id).steps
    for (let i = 0; i < steps.length; i++) {
      await page.waitForFunction((sid) => document.querySelector('[data-testid=coach]')?.getAttribute('data-step-id') === sid, steps[i])
      if (stopAt === i) return
      await answer()
      await next()
    }
    await page.waitForSelector('text=Lesson complete')
  }
  const store = () => page.evaluate(() => JSON.parse(localStorage.getItem('chess-coach-progress-v1')))

  console.log('Browser tests at ' + root)

  await test('home page loads under a sub-path', async () => {
    await page.goto(root)
    await page.waitForSelector('[data-testid=chapter-basics]')
    assert((await page.locator('.card').count()) === 16, 'expected 16 chapter cards')
    assert(await page.locator('[data-testid=chapter-ch1]').evaluate((e) => e.classList.contains('locked')), 'chapter 1 should start locked')
    await shot('01-home')
  })

  await test('lesson: click-the-square and multiple-choice steps', async () => {
    await completeLesson('basics-board')
    await shot('02-lesson-complete')
    const p = await store()
    assert(p.lessons['basics-board'] === 3, 'expected 3 stars, got ' + p.lessons['basics-board'])
    assert(Object.keys(p.cards).length === 5, 'expected 5 review cards')
    assert(p.streak.count === 1, 'streak should be 1')
  })

  await test('lesson: drag moves, capture, promotion picker and en passant', async () => {
    await go('/lesson/basics-pawn')
    await page.waitForSelector('cg-board piece')
    await drag('e2', 'e3') // wrong first
    await page.waitForSelector('.note.bad')
    assert((await fen()).startsWith('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP'), 'board should snap back after a wrong move')
    await drag('e2', 'e4')
    await page.waitForSelector('[data-testid=result]')
    await shot('03-lesson-move')
    await next()
    const steps = key.lessons.find((l) => l.id === 'basics-pawn').steps
    for (let i = 1; i < steps.length; i++) {
      await page.waitForFunction((sid) => document.querySelector('[data-testid=coach]')?.getAttribute('data-step-id') === sid, steps[i])
      await answer()
      if (i === 4) assert((await fen()).startsWith('4Q3/'), 'promotion should give a queen: ' + (await fen()))
      if (i === 5) assert((await fen()).startsWith('4k3/8/3P4/8'), 'en passant should remove the pawn: ' + (await fen()))
      await next()
    }
    await page.waitForSelector('text=Lesson complete')
    assert((await store()).lessons['basics-pawn'] === 2, 'one retry should give 2 stars')
  })

  await test('progress survives a reload', async () => {
    await page.reload()
    await go('/chapter/basics')
    await page.waitForSelector('.lesson-row')
    assert((await page.locator('.lesson-idx.done').count()) === 2, 'two lessons should show as done')
    await shot('04-chapter')
  })

  await test('lesson: scripted sequence with opponent replies (as Black)', async () => {
    await completeLesson('ch3-setups')
  })

  await test('drill: stalemate is caught, retry works, mate completes it', async () => {
    await completeLesson('ch4-kq', { stopAt: 4 })
    await play({ from: 'e7', to: 'f7' }, 'white')
    await page.waitForSelector('text=Stalemate!')
    await shot('05-drill-stalemate')
    await page.getByRole('button', { name: 'Try again' }).click()
    for (const [from, to] of [['c3', 'd4'], ['d4', 'e5'], ['e5', 'f6']]) {
      await play({ from, to }, 'white')
      await page.waitForTimeout(600)
    }
    await drag('e7', 'g7')
    await page.waitForSelector('[data-testid=result]')
    assert((await coach.getAttribute('data-status')) === 'solved', 'drill should be solved')
  })

  await test('quiz: failing keeps the next chapter locked', async () => {
    await go('/quiz/basics')
    for (let i = 0; i < 10; i++) {
      await page.waitForSelector('[data-testid=coach]')
      const id = await coach.getAttribute('data-step-id')
      if (key.steps[id].type === 'move') {
        // a legal but wrong move is hard to pick generically, so answer these correctly
        await answer()
      } else await answer({ wrong: true })
      await next()
    }
    await page.waitForSelector('[data-testid=quiz-result]')
    const p = await store()
    assert(p.quizzes.basics < 70, 'quiz should be failed, got ' + p.quizzes.basics)
    await go('/')
    assert(await page.locator('[data-testid=chapter-ch1]').evaluate((e) => e.classList.contains('locked')), 'chapter 1 should still be locked')
  })

  await test('quiz: passing unlocks the next chapter', async () => {
    await go('/quiz/basics')
    for (let i = 0; i < 10; i++) {
      await page.waitForSelector('[data-testid=coach]')
      await answer()
      await next()
    }
    await page.waitForSelector('[data-testid=quiz-result]')
    await shot('06-quiz-result')
    assert((await store()).quizzes.basics === 100, 'quiz should score 100')
    await go('/')
    await page.waitForSelector('[data-testid=chapter-ch1]')
    assert(!(await page.locator('[data-testid=chapter-ch1]').evaluate((e) => e.classList.contains('locked'))), 'chapter 1 should be unlocked')
  })

  await test('review: due cards are served and rescheduled', async () => {
    // make every learned card due today
    await page.evaluate(() => {
      const k = 'chess-coach-progress-v1'
      const p = JSON.parse(localStorage.getItem(k))
      for (const c of Object.values(p.cards)) c.due = '2000-01-01'
      localStorage.setItem(k, JSON.stringify(p))
    })
    await page.reload()
    await go('/review')
    await page.getByRole('button', { name: /Start review/ }).click()
    const before = await store()
    const dueBefore = Object.values(before.cards).filter((c) => c.due === '2000-01-01').length
    for (let i = 0; i < 3; i++) {
      await page.waitForSelector('[data-testid=coach]')
      const id = await coach.getAttribute('data-step-id')
      if (key.steps[id].type === 'drill') break
      await answer()
      await next()
    }
    const after = await store()
    const dueAfter = Object.values(after.cards).filter((c) => c.due === '2000-01-01').length
    assert(dueAfter < dueBefore, `due cards should drop (${dueBefore} -> ${dueAfter})`)
    await shot('07-review')
  })

  await test('opening trainer: learn with arrows, then a wrong move in test mode', async () => {
    await go('/openings')
    await page.waitForSelector('.card.link')
    await shot('08-openings')
    await go('/openings/italian')
    await page.waitForSelector('cg-board piece')
    for (const [from, to] of [['e2', 'e4'], ['g1', 'f3'], ['f1', 'c4'], ['c2', 'c3'], ['d2', 'd3'], ['e1', 'g1']]) {
      await play({ from, to }, 'white')
      await page.waitForTimeout(700)
    }
    await page.waitForSelector('[data-testid=opening-done]')
    await page.getByRole('button', { name: 'Test from memory' }).click()
    await page.waitForFunction(() => document.querySelector('[data-testid=board]').getAttribute('data-fen').startsWith('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP'))
    await drag('d2', 'd4')
    await page.waitForSelector('.note.bad')
    await shot('09-opening-test')
  })

  await test('play: the engine loads and answers moves', async () => {
    await go('/play')
    await page.getByRole('button', { name: 'Level 3' }).click()
    await page.getByRole('button', { name: 'Play as White' }).click()
    await page.waitForSelector('cg-board piece')
    for (const [from, to] of [['a2', 'a3'], ['h2', 'h3'], ['b2', 'b3']]) {
      const n = await page.locator('[data-testid=movelist] li span:not(.num):not(:empty)').count()
      await drag(from, to)
      await page.waitForFunction((k) => document.querySelectorAll('[data-testid=movelist] li span:not(.num):not(:empty)').length >= k + 2, n, { timeout: 20000 })
    }
    await shot('10-play')
    await page.getByRole('button', { name: 'Resign' }).click()
    await page.waitForSelector('text=You resigned.')
    assert((await store()).games.lost === 1, 'resignation should be recorded')
  })

  await test('play as Black: the engine moves first', async () => {
    await go('/play')
    await page.getByRole('button', { name: 'New game' }).click()
    await page.getByRole('button', { name: 'Play as Black' }).click()
    await page.waitForFunction(() => document.querySelectorAll('[data-testid=movelist] li').length >= 1, null, { timeout: 20000 })
  })

  await test('progress page, light theme and glossary search', async () => {
    await go('/progress')
    await page.waitForSelector('.stats')
    await shot('11-progress')
    await page.getByLabel('Light theme').check()
    assert((await page.evaluate(() => document.documentElement.dataset.theme)) === 'light', 'theme should switch')
    await shot('12-progress-light')
    await page.getByLabel('Light theme').uncheck()
    await go('/glossary')
    await page.getByLabel('Search glossary').fill('zugzwang')
    assert((await page.locator('.glossary dt').count()) >= 1, 'glossary search should find zugzwang')
  })

  await test('phone layout', async () => {
    const phone = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true })
    const p = await phone.newPage()
    await p.goto(root + '#/lesson/ch5-two-piece')
    await p.waitForSelector('cg-board piece')
    const box = await p.locator('cg-board').boundingBox()
    assert(box.width <= 390 && box.width > 250, 'board should fit the phone: ' + box.width)
    const overflow = await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)
    assert(!overflow, 'page should not scroll sideways')
    await p.screenshot({ path: path.join(SHOTS, '13-phone-lesson.png') })
    await p.goto(root)
    await p.waitForSelector('.cards')
    await p.screenshot({ path: path.join(SHOTS, '14-phone-home.png') })
    await phone.close()
  })

  await test('lesson text: hovering a square or move lights it up on the board', async () => {
    const hoverArrows = page.locator('cg-container svg line[stroke="#00aae6"]')
    const tinted = page.locator('cg-board square.hover')
    await completeLesson('ch2-principles', { stopAt: 2 }) // the golden-moves explanation
    await coach.locator('.coord', { hasText: /^Nf3$/ }).hover()
    await page.waitForSelector('cg-board square.hover')
    await shot('15-hover-notation')
    await page.mouse.move(5, 5)
    await page.waitForFunction(() => !document.querySelector('cg-board square.hover'))

    await go('/lesson/ch2-e4')
    await page.waitForSelector('cg-board piece')
    await coach.locator('.coord', { hasText: /^e4$/ }).hover()
    await hoverArrows.first().waitFor({ state: 'attached' }) // a straight line has no width, so it never counts as visible
    assert((await tinted.count()) === 0, 'a move should draw an arrow, not tint a square')

    // Coordinate drills must not give the answer away until they are answered.
    await completeLesson('basics-board', { stopAt: 2 })
    assert((await coach.locator('.coord').count()) === 0, 'notation should be plain text while the step is unanswered')
    await answer()
    assert((await coach.locator('.coord').count()) > 0, 'notation should be hoverable once answered')
  })

  await test('no console errors or failed requests', async () => {
    assert(errors.length === 0, errors.slice(0, 5).join(' | '))
  })

  await browser.close()
  server.close()
  console.log(`\n${passed} passed, ${failures.length} failed`)
  process.exit(failures.length ? 1 : 0)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
