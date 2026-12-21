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
let current = ''
async function test(name, fn) {
  current = name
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
  // Pin the dice, so practice rounds hold the positions the answer key was written for.
  await ctx.addInitScript((seed) => localStorage.setItem('chess-coach-seed', String(seed)), key.seed)
  const page = await ctx.newPage()
  const errors = []
  // Each error is tagged with the test that was running, so a failure says where it came from.
  const err = (msg) => errors.push(`[${current}] ${msg}`)
  page.on('pageerror', (e) => err('pageerror: ' + e.message))
  page.on('console', (m) => m.type() === 'error' && err('console: ' + m.text()))
  page.on('requestfailed', (r) => err('requestfailed: ' + r.url()))
  page.on('response', (r) => r.status() >= 400 && err(`http ${r.status()}: ${r.url()}`))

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
    const steps = allSteps(id)
    for (let i = 0; i < steps.length; i++) {
      await onStep(steps[i])
      if (stopAt === i) return
      await answer()
      await next()
    }
    await page.waitForSelector('text=Lesson complete')
  }
  /** A lesson's own steps, then the slide that opens its practice round, then the round. */
  function allSteps(id) {
    const l = key.lessons.find((x) => x.id === id)
    return l.practice.length ? [...l.steps, id + '#practice', ...l.practice] : l.steps
  }
  const onStep = (sid) => page.waitForFunction((s) => document.querySelector('[data-testid=coach]')?.getAttribute('data-step-id') === s, sid)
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
    const steps = allSteps('basics-pawn')
    for (let i = 1; i < steps.length; i++) {
      await onStep(steps[i])
      await answer()
      if (i === 4) assert((await fen()).startsWith('4Q3/'), 'promotion should give a queen: ' + (await fen()))
      if (i === 5) assert((await fen()).startsWith('4k3/8/3P4/8'), 'en passant should remove the pawn: ' + (await fen()))
      await next()
    }
    await page.waitForSelector('text=Lesson complete')
    assert((await store()).lessons['basics-pawn'] === 2, 'one retry should give 2 stars')
  })

  await test('lesson: going back to an earlier slide and returning', async () => {
    const steps = allSteps('basics-knight')
    await go('/lesson/basics-knight')
    await onStep(steps[0])
    assert((await page.locator('[data-testid=step-back]').count()) === 0, 'no Back button on the first slide')
    await next()
    await onStep(steps[1])
    // Stuck on an exercise: go back and reread the slide before it, then come back.
    await page.locator('[data-testid=step-back]').click()
    await onStep(steps[0])
    assert((await page.locator('.coach-actions .btn.primary').innerText()) === 'Next', 'an earlier slide should offer Next')
    await page.locator('[data-testid=step-resume]').click()
    await onStep(steps[1])
    assert((await coach.getAttribute('data-status')) === 'active', 'the unanswered exercise should still be waiting')
    await answer()
    await next()
    await onStep(steps[2])
    const cards = Object.keys((await store()).cards).length
    // An answered exercise is read-only when revisited: it shows its answer and is not graded again.
    await page.locator('.steps-bar button').nth(1).click()
    await onStep(steps[1])
    assert((await coach.getAttribute('data-status')) === 'solved', 'a revisited exercise should show as answered')
    assert((await page.locator('[data-testid=result]').innerText()).includes('ANSWER') || (await page.locator('[data-testid=result]').innerText()).includes('Answer'), 'a revisited exercise should show its answer')
    await shot('04b-lesson-back')
    assert(Object.keys((await store()).cards).length === cards, 'revisiting must not record anything')
    assert(await page.locator('.steps-bar button').nth(3).isDisabled(), 'steps not yet reached cannot be jumped to')
    await page.locator('[data-testid=step-resume]').click()
    for (let i = 2; i < steps.length; i++) {
      await onStep(steps[i])
      if (steps[i].endsWith('#practice')) await shot('04c-practice-intro')
      await answer()
      await next()
    }
    await page.waitForSelector('text=Lesson complete')
    assert((await store()).lessons['basics-knight'] === 3, 'going back should not cost stars')
  })

  await test('practice: a round on its own, from the chapter page', async () => {
    await go('/chapter/basics')
    await page.getByRole('link', { name: 'Practise The knight' }).click()
    const before = await store()
    for (const sid of key.lessons.find((l) => l.id === 'basics-knight').practice) {
      await onStep(sid)
      await answer()
      await next()
    }
    await page.waitForSelector('[data-testid=practice-result]')
    await shot('04d-practice-result')
    const after = await store()
    assert(Object.keys(after.cards).length === Object.keys(before.cards).length, 'generated exercises are not review cards')
    const day = Object.keys(after.activity)[0]
    assert(after.activity[day] === before.activity[day] + 6, 'six practice exercises should count as activity')
    await page.getByRole('button', { name: 'Another round' }).click()
    await onStep('basics-knight#g0')
  })

  await test('progress survives a reload', async () => {
    await page.reload()
    await go('/chapter/basics')
    await page.waitForSelector('.lesson-row')
    assert((await page.locator('.lesson-idx.done').count()) === 3, 'three lessons should show as done')
    await shot('04-chapter')
  })

  await test('lesson: scripted sequence with opponent replies (as Black)', async () => {
    await completeLesson('ch3-setups')
  })

  await test('drill: stalemate is caught, retry works, mate completes it', async () => {
    await completeLesson('ch4-kq', { stopAt: 4 })
    assert((await coach.getAttribute('data-step-type')) === 'drill', 'expected the drill step')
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

  await test('review: rereading the lesson first counts the card as missed', async () => {
    await page.waitForSelector('[data-testid=coach]')
    const id = await coach.getAttribute('data-step-id')
    await page.locator('[data-testid=reread-open]').click()
    await page.waitForSelector('[data-testid=reread] cg-board')
    await shot('07b-reread')
    const card = (await store()).cards[id]
    assert(card.box === 1 && card.due > '2000-01-01', 'a reread card should be rescheduled as missed: ' + JSON.stringify(card))
    await page.locator('[data-testid=reread] .back').click()
    assert((await page.locator('[data-testid=reread]').count()) === 0, 'the panel should close')
    assert((await coach.getAttribute('data-step-id')) === id, 'the same card should still be waiting')
    if (key.steps[id].type !== 'drill') {
      const seen = (await store()).cards[id].seen
      await answer()
      assert((await store()).cards[id].seen === seen, 'the card must not be graded a second time')
    }
  })

  await test('quiz: no rereading during a quiz', async () => {
    await go('/quiz/basics')
    await page.waitForSelector('[data-testid=coach]')
    assert((await page.locator('[data-testid=reread-open]').count()) === 0, 'quizzes are closed-book')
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

  await test('progress page, dark theme and glossary search', async () => {
    await go('/progress')
    await page.waitForSelector('.stats')
    await shot('11-progress')
    await page.getByLabel('Dark theme').check()
    assert((await page.evaluate(() => document.documentElement.dataset.theme)) === 'dark', 'theme should switch')
    await shot('12-progress-dark')
    await page.getByLabel('Dark theme').uncheck()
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
    const hoverArrows = page.locator('cg-container svg line[stroke="#3f0a06"]')
    // Chessground hides highlight squares it no longer needs (display: none) instead of removing them, so count only visible ones.
    const tintedNow = () => page.evaluate(() => [...document.querySelectorAll('cg-board square.hover')].filter((e) => e.style.display !== 'none').length)
    await completeLesson('ch2-principles', { stopAt: 2 }) // the golden-moves explanation
    await coach.locator('.coord', { hasText: /^Nf3$/ }).hover()
    await page.waitForSelector('cg-board square.hover')
    await shot('15-hover-notation')
    await page.mouse.move(5, 5)
    await page.waitForFunction(() => ![...document.querySelectorAll('cg-board square.hover')].some((e) => e.style.display !== 'none'))

    await go('/lesson/ch2-e4')
    await page.waitForSelector('cg-board piece')
    await coach.locator('.coord', { hasText: /^e4$/ }).hover()
    await hoverArrows.first().waitFor({ state: 'attached' }) // a straight line has no width, so it never counts as visible
    assert((await tintedNow()) === 0, 'a move should draw an arrow, not tint a square')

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
