/* What the browser tests do on a page: go places, move pieces, look at the board and at the stored progress. */
const path = require('path')

module.exports = function tools(page, root, shots) {
  const go = (hash) => page.goto(root + '#' + hash)
  const coach = page.locator('[data-testid=coach]')
  const shot = (name) => page.screenshot({ path: path.join(shots, name + '.png') })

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
  /** Until no piece is sliding across the board. */
  const still = () => page.waitForFunction(() => document.querySelector('cg-board piece') && !document.querySelector('cg-board piece.anim'))

  const next = () => page.locator('.coach-actions .btn.primary').click()
  const onStep = (sid) => page.waitForFunction((s) => document.querySelector('[data-testid=coach]')?.getAttribute('data-step-id') === s, sid)
  const store = () => page.evaluate(() => JSON.parse(localStorage.getItem('chess-coach-progress-v1')))
  /** Makes every learned card due today. */
  async function makeDue() {
    await page.evaluate(() => {
      const k = 'chess-coach-progress-v1'
      const p = JSON.parse(localStorage.getItem(k))
      for (const c of Object.values(p.cards)) c.due = '2000-01-01'
      localStorage.setItem(k, JSON.stringify(p))
    })
    await page.reload()
  }

  return { go, coach, shot, drag, clickSquare, fen, play, still, next, onStep, store, makeDue }
}
