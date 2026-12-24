/* Browser tests for the chapters that follow a book (16 to 18). run.cjs runs them along with the others. */
const tools = require('./tools.cjs')

/** Answers the steps of the book lessons and tests. */
function answers(page, key, assert, { coach, clickSquare, play, still }) {
  const ready = async () => {
    await page.waitForSelector('[data-testid=coach]:not([data-motion])')
    await still()
  }
  /** Answers the step on screen; `wrong` misses it. */
  return async function answer({ wrong = false } = {}) {
    await page.waitForSelector('cg-board')
    const id = await coach.getAttribute('data-step-id')
    const a = key.steps[id]
    assert(a, 'no answer key for ' + id)
    if (a.type === 'book-read' || a.type === 'book-line') return a
    const check = () => page.getByRole('button', { name: 'Check', exact: true }).click()
    if (a.type === 'book-choice') {
      for (const i of wrong ? a.wrong.slice(0, 1) : a.answer) await page.locator(`[data-option="${i}"]`).click()
      if (a.multi) await check()
    }
    if (a.type === 'book-square') await clickSquare(wrong ? a.wrong[0] : a.answer[0], a.orientation)
    if (a.type === 'book-sort') {
      for (const [i, bin] of a.answer.entries()) {
        await page.locator(`[data-item="${i}"] .toggles button`).nth(wrong ? (bin + 1) % a.bins : bin).click()
      }
      await check()
    }
    if (a.type === 'book-move') {
      for (const m of wrong ? [a.listed ?? a.unlisted] : a.moves) {
        await ready()
        await play(m, a.orientation)
      }
    }
    await page.waitForSelector('[data-testid=result]')
    return a
  }
}

async function bookTests({ browser, root, key, test, assert, watch, shots }) {
  // A visitor who has done nothing yet.
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 820 }, deviceScaleFactor: 2 })
  const page = await ctx.newPage()
  watch(page)
  const on = tools(page, root, shots)
  const { go, coach, shot, fen, play, still, next, onStep, store, makeDue } = on
  const answer = answers(page, key, assert, on)
  const button = (name) => page.getByRole('button', { name, exact: true })
  const isLocked = (id) => page.locator(`[data-testid=chapter-${id}]`).evaluate((e) => e.classList.contains('locked'))

  /** Opens a lesson and answers its way to a step. */
  async function openStep(lessonId, n) {
    await go('/') // so that a lesson that is open already starts again
    await go('/lesson/' + lessonId)
    for (let i = 0; i <= n; i++) {
      await onStep(`${lessonId}#${i}`)
      if (i === n) return still()
      await answer()
      await next()
    }
  }
  /** Takes a chapter's test, missing the questions with these numbers. */
  async function takeTest(chapter, misses = []) {
    await go('/quiz/' + chapter.id)
    for (const [i, id] of chapter.test.entries()) {
      await onStep(id)
      assert((await page.locator('.player-title').innerText()).toLowerCase() === `quiz · ${chapter.id}`, 'a test must not name the lesson behind a question')
      assert((await page.getByTestId('try-moves').count()) === 0, 'no trying out moves before the question is answered')
      await answer({ wrong: misses.includes(i) })
      assert((await coach.getAttribute('data-status')) === (misses.includes(i) ? 'failed' : 'solved'), `question ${i + 1} was graded wrongly`)
      await next()
    }
    await page.waitForSelector('[data-testid=quiz-result]')
  }

  await test('book: chapters 16 to 18 are open to a new visitor', async () => {
    await go('/')
    await page.waitForSelector('[data-testid=chapter-knights]')
    assert(await isLocked('ch1'), 'chapter 1 should start locked')
    for (const { id } of key.book) assert(!(await isLocked(id)), id + ' should be open')
    assert((await page.locator('.part-banner').count()) === 4, 'expected a band for Part Three')
    await page.locator('[data-testid=chapter-knights]').scrollIntoViewIfNeeded()
    await shot('16-home-part-three')
    await page.locator('[data-testid=chapter-imbalances]').click()
    await page.waitForSelector('text=How to Reassess Your Chess')
    const row = page.locator('.lesson-row', { hasText: 'Statics vs. dynamics' })
    assert((await row.locator('.lesson-idx').innerText()) === '10', 'the lessons on the imbalances keep their numbers')
    await shot('17-book-chapter')
  })

  for (const chapter of key.book) {
    await test(`book: every lesson of "${chapter.id}"`, async () => {
      for (const lesson of chapter.lessons) {
        await go('/lesson/' + lesson.id)
        for (const id of lesson.steps) {
          await onStep(id)
          assert((await page.locator('.coach-text').evaluate((e) => e.scrollTop)) === 0, `${id} should open at the top, with its question in sight`)
          const a = await answer()
          if (a.type === 'book-line') {
            for (const [tab, last] of a.last.entries()) {
              if (a.last.length > 1) await page.getByRole('group', { name: 'Variations' }).getByRole('button').nth(tab).click()
              await button('Last position').click()
              assert((await fen()) === last, `${id}: variation ${tab + 1} should end in ${last}`)
            }
          }
          const text = await coach.innerText()
          assert(!/undefined|NaN|\[object|<\/?[a-z]/.test(text), `${id} shows something odd: ${text}`)
          await next()
        }
        await page.waitForSelector('text=Lesson complete')
        assert((await store()).lessons[lesson.id] === 3, `${lesson.id} should give 3 stars`)
      }
    })
  }

  await test('book: stepping through variations', async () => {
    await openStep('bishops-active-bishop', 2)
    const start = await fen()
    await page.keyboard.press('ArrowRight')
    assert((await fen()) !== start, 'the arrow key should play a move')
    assert((await page.locator('.line-note').innerText()).startsWith('dxc5?? This leads to annihilation.'), 'the comment on the move should show')
    await shot('18-book-line')
    await button('Last position').click()
    await page.keyboard.press('ArrowLeft')
    assert(await button('Forward one move').isEnabled(), 'the arrow keys should go on working at the end of a line')
    await button('1…Rad8').click()
    assert((await fen()) === start, 'another variation starts from the same position')
  })

  await test('book: sorting bishops from different games', async () => {
    await openStep('bishops-tall-pawn-cures', 7)
    const pages = page.getByRole('group', { name: 'Positions' }).getByRole('button')
    const seen = new Set()
    for (const n of [1, 2, 3, 4, 5]) {
      await page.waitForSelector(`[data-item="${n - 1}"]`)
      assert((await page.locator('.sort-item').count()) === 1, 'only the bishop on the board should be asked about')
      assert((await page.locator('cg-board square.ring-b').count()) === 1, 'the bishop should be framed on the board')
      seen.add(await fen())
      if (n === 2) await shot('25-book-sort')
      await page.locator('.sort-item .toggles button').first().click()
    }
    assert(seen.size === 5, 'every bishop should bring its own position')
    await button('Check').click()
    await page.waitForSelector('text=2 of 5 right.')
    await page.waitForSelector('[data-item="2"]')
    assert((await pages.nth(2).getAttribute('aria-label')) === 'Position 3 of 5, Active, wrong', 'the numbers should say how each answer did')
    await shot('26-book-sort-checked')
    await openStep('imbalances-three-thinkers', 6)
    await page.waitForSelector('cg-board square.last-move')
    await shot('27-book-sort-thoughts')
  })

  await test('book: pointing at a move in the text shows it on the board', async () => {
    await openStep('imbalances-material', 3)
    const here = await fen()
    // Played in the position on the board: an arrow is enough.
    await coach.locator('.coord', { hasText: /Kh8$/ }).hover()
    await page.locator('cg-container svg line[stroke="#3f0a06"]').first().waitFor({ state: 'attached' })
    assert((await page.locator('.preview-tag').count()) === 0, 'the position on the board needs no preview')
    // Played one move later: the board shows that position for as long as the pointer is there.
    await coach.locator('.coord', { hasText: /Bg2$/ }).hover()
    await page.waitForSelector('.preview-tag')
    assert((await fen()) !== here, 'a preview should show the position the move is played in')
    await shot('19-book-preview')
    await page.mouse.move(5, 5)
    await page.waitForSelector('.preview-tag', { state: 'detached' })
    assert((await fen()) === here, 'the position should come back')
  })

  await test('book: wrong moves, Stockfish\'s comment, hints and "Show me"', async () => {
    const id = 'imbalances-minor-piece#2'
    const { listed, unlisted, orientation } = key.steps[id]
    await openStep('imbalances-minor-piece', 2)
    const start = await fen()
    await play(listed, orientation)
    await page.waitForSelector('.note.bad')
    assert((await page.locator('.engine').count()) === 0, 'the lesson has its own answer to this move')
    await page.waitForSelector('[data-testid=coach]:not([data-motion])')
    assert((await fen()) === start, 'the position should come back after a wrong move')
    await play(unlisted, orientation)
    await page.waitForSelector('.engine >> text=/Stockfish: /', { timeout: 30000 })
    await shot('20-book-stockfish')
    // Its line is played out, and stays on the board until the learner has seen enough.
    await page.waitForSelector('[data-testid=coach][data-motion=held]')
    await button('Reset position').click()
    assert((await fen()) === start, 'the position should come back when asked')
    while (await button('Hint').isEnabled()) await button('Hint').click()
    await page.waitForSelector('text=Last hint')
    await button('Show me').click()
    await page.waitForSelector('[data-testid=result]')
    assert((await page.locator('.note-label').innerText()).toLowerCase() === 'here it is.', 'the answer was given away')
    assert((await store()).cards[id].box === 1, 'an exercise that needed its answer shown comes back soon')
  })

  await test('book: trying out moves', async () => {
    await openStep('imbalances-space', 0)
    await button('Show territory').click()
    assert((await page.locator('.lands').innerText()).startsWith('White 35'), 'White should have 35 squares')
    const [start, before] = [await fen(), JSON.stringify((await store()).cards)]
    await page.getByTestId('try-moves').click()
    await play({ from: 'd3', to: 'e2' })
    await play({ from: 'a7', to: 'a6' })
    await page.waitForSelector('[data-testid=evalbar]')
    await page.waitForSelector('.engine .score', { timeout: 30000 })
    await shot('21-book-try-moves')
    await button('Undo').click()
    await button('Undo').click()
    assert((await fen()) === start, 'undo should take the moves back')
    await button('Back to lesson').click()
    assert((await page.locator('[data-testid=evalbar]').count()) === 0, 'the lesson has no evaluation bar')
    assert((await coach.getAttribute('data-status')) === 'active', 'the question should still be waiting')
    assert(JSON.stringify((await store()).cards) === before, 'trying out moves must not count')
  })

  await test('book: a failed test leads back to the lessons', async () => {
    const bishops = key.book.find((c) => c.id === 'bishops')
    await takeTest(bishops, [0, 1, 2, 3])
    assert((await store()).quizzes.bishops === 43, 'three of seven is 43%')
    assert((await page.locator('.test-answers .wrong').count()) === 4, 'the four misses should be marked')
    await page.waitForSelector('text=Review the lessons linked below')
    await shot('22-book-test-failed')
    await page.locator('.test-answers a').first().click()
    await page.waitForSelector('[data-step-id="bishops-tall-pawn#0"]')
  })

  await test('book: the tests can be passed', async () => {
    for (const chapter of key.book) {
      if (chapter.id === 'imbalances') continue
      await takeTest(chapter)
      assert((await store()).quizzes[chapter.id] === 100, `${chapter.id} should score 100`)
      assert((await page.locator('.test-answers a').count()) === 0, 'nothing to go back to')
    }
    await page.waitForSelector('text=Your knights are ready for battle.')
  })

  await test('book: questions come back in Review, with the lesson to reread', async () => {
    await makeDue()
    await go('/review')
    await page.getByRole('button', { name: /Start review/ }).click()
    await page.waitForSelector('[data-testid=coach]')
    const id = await coach.getAttribute('data-step-id')
    await answer()
    const card = (await store()).cards[id]
    assert(card.due > '2000-01-01', 'an answered card should be rescheduled')
    await next()
    await page.locator('[data-testid=reread-open]').click()
    await page.waitForSelector('[data-testid=reread] [data-step-type^=book]')
    await shot('23-book-reread')
  })

  await ctx.close()

  await test('book: phone layout', async () => {
    const phone = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true })
    const p = await phone.newPage()
    watch(p)
    await p.goto(root + '#/lesson/imbalances-development')
    await p.waitForSelector('cg-board piece')
    await p.getByRole('button', { name: 'Forward one move' }).tap()
    const [note, title] = [await p.locator('.line-note').boundingBox(), await p.locator('.coach h3').boundingBox()]
    assert(note.y < title.y, 'the comment on a move belongs right under the board')
    const overflow = await p.evaluate(() => document.documentElement.scrollWidth > screen.width)
    assert(!overflow, 'page should not scroll sideways')
    await p.screenshot({ path: `${shots}/24-phone-book.png` })
    await p.getByRole('button', { name: 'Continue' }).tap()
    await p.waitForSelector('[data-step-id="imbalances-development#1"]')
    assert((await p.evaluate(() => window.scrollY)) === 0, 'the next step should open at the top of the page')
    // Without a pointer to hover with, a tap on a move in the text shows it until the next tap.
    await p.goto(root + '#/lesson/imbalances-minor-piece')
    await p.locator('[data-option="0"]').tap()
    const square = p.locator('.coach .coord').first()
    await square.tap()
    await p.waitForSelector('cg-board square.hover')
    await p.locator('.board-shield').tap()
    assert((await p.locator('.coord.pointed').count()) === 0, 'a tap on the board ends it')
    await phone.close()
  })
}

module.exports = bookTests
module.exports.answers = answers
