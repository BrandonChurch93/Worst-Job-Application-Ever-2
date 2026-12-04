const R = '/home/user/workspace/wjae/'
const { openSession } = await import(R + 'tools/lib/capture.mjs')
const s0 = await openSession({ format: 'preview', assets: 'web', mode: 'live' })
const origin = new URL(s0.page.url()).origin
await s0.page.close()
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
try {
  const ctx = await s0.browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 })
  const page = await ctx.newPage()
  await page.goto(`${origin}/index.html?mode=live&assets=web&quality=low`)
  await page.evaluate(() => window.showcase.ready)
  await sleep(3000)
  await page.evaluate(() => { const root = document.querySelector('#controls > div'); const n = [...root.children].find((x) => x.querySelector('p') && x.querySelector('button') && !x.querySelector('a')); if (n && !n.hidden) n.querySelector('button').click() })
  await sleep(5000)
  await page.screenshot({ path: '/tmp/sess/G10/dock-rest.png' })
  await page.mouse.move(640, 300)
  let sum = 0
  for (let i = 0; i < 11; i++) {
    const d = i === 0 ? 24 : 8
    sum += d
    await page.mouse.wheel(0, d)
    await sleep(5000)
    await page.screenshot({ path: `/tmp/sess/G10/dock-pass-${String(i).padStart(2, '0')}.png` })
    const row = await page.evaluate(() => { const root = document.querySelector('#controls > div'); const live = [...root.children].find((x) => getComputedStyle(x).display === 'flex' && x.querySelector('a')); const b = live.getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom, root.dataset.row] })
    console.log('dock', i, 'wheel sum', sum, JSON.stringify(row))
  }
  await ctx.close()
} finally {
  await s0.close()
}
