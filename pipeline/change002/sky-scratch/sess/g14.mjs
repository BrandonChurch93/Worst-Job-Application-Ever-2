// Usage: node g14.mjs <tag> ; pictures of the sound bar (real clock) and of line 8's first phrase on step 5 (stepped clock, the panel made by the site's own module).
const R = '/tmp/g11wt/'
const tag = process.argv[2]
const only = process.env.ONLY ?? ''
const widths = (process.argv[3] ?? '360x780,390x844,414x896,1280x720,1920x1080').split(',').map((s) => s.split('x').map(Number))
const origin = 'http://localhost:5199'
const { openSession } = await import(R + 'tools/lib/capture.mjs')
const s0 = await openSession({ format: 'preview', assets: 'web', mode: 'live' })
await s0.page.close()
const out = '/tmp/sess/G14/'
const fs = await import('node:fs'); fs.mkdirSync(out, { recursive: true })
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
for (const [W, H] of widths) {
  const ctx = await s0.browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 })
  let page
  if (only !== 'cap') {
  // The sound bar.
  page = await ctx.newPage()
  page.on('pageerror', (e) => console.log(W, 'PAGE ERROR', String(e).slice(0, 200)))
  await page.goto(origin + '/index.html')
  await page.evaluate(() => window.showcase.ready)
  let bar = null
  for (let i = 0; i < 40 && !bar; i++) {
    await sleep(500)
    bar = await page.evaluate(() => {
      const b = [...document.querySelectorAll('button')].find((x) => x.textContent.trim() === 'Accept' && x.getClientRects().length)
      if (!b) return null
      const n = b.parentElement, p = n.querySelector('p'), box = (e) => { const r = e.getBoundingClientRect(); return [+r.left.toFixed(1), +r.top.toFixed(1), +r.right.toFixed(1), +r.bottom.toFixed(1)] }
      if (!p.dataset.drawn) return null
      const svgs = [...p.querySelectorAll('svg')].map((s) => s.getBoundingClientRect())
      const rows = [...new Set(svgs.map((r) => Math.round(r.top)))].length
      const k = document.querySelector('canvas').getBoundingClientRect()
      return { notice: box(n), words: box(p), inkLeft: Math.min(...svgs.map((r) => r.left)), inkRight: Math.max(...svgs.map((r) => r.right)), inkTop: Math.min(...svgs.map((r) => r.top)), inkBottom: Math.max(...svgs.map((r) => r.bottom)), rows, pieces: svgs.length, accept: box(b), canvas: [k.left, k.top, k.width, k.height] }
    })
  }
  await sleep(800)
  console.log(tag, W, 'BAR', JSON.stringify(bar))
  await page.screenshot({ path: `${out}${tag}-bar-${W}.png` })
  if (bar) await page.screenshot({ path: `${out}${tag}-barclip-${W}.png`, clip: { x: Math.max(0, bar.notice[0]), y: bar.notice[1], width: Math.min(W, bar.notice[2]) - Math.max(0, bar.notice[0]), height: bar.notice[3] - bar.notice[1] } })
  await page.close()
  }
  // Line 8's first phrase on step 5.
  page = await ctx.newPage()
  page.on('pageerror', (e) => console.log(W, 'PAGE ERROR', String(e).slice(0, 200)))
  await page.goto(origin + '/index.html?mode=live&assets=web&clock=steps&step=5')
  await page.evaluate(() => window.showcase.ready)
  await page.evaluate(() => { for (let i = 0; i < 90; i++) window.liveRun.advance(0.05) })
  await sleep(1500)
  console.log(tag, W, 'TOLD', JSON.stringify(await page.evaluate(() => { const t = window.liveRun.told(); return { page: t.page, pageTime: t.pageTime } })))
  for (const [n, words] of (process.env.PHRASES ? JSON.parse(process.env.PHRASES) : [['p0', 'After careful consideration,'], ['p4', 'with other candidates.']])) {
    const cap = await page.evaluate(async (words) => {
      document.querySelectorAll('[data-narrator-caption]').forEach((e) => e.remove())
      const m = await import('/src/ui/said.ts')
      const c = m.makeCaption(() => ({ now: 0.5, lines: [{ id: 'line.decision.letter.0', words, start: 0, end: 1 }] }))
      c.place(m.captionLow('step5'))
      c.wake()
      for (let i = 0; i < 40; i++) { await new Promise((r) => setTimeout(r, 250)); const e = document.querySelector('[data-narrator-caption]'); if (e && e.dataset.drawn && e.style.display === 'block' && i > 3) break }
      const e = document.querySelector('[data-narrator-caption]'), r = e.getBoundingClientRect(), k = document.querySelector('canvas').getBoundingClientRect()
      return { drawn: e.dataset.drawn ?? null, y: e.dataset.y, maxWidth: e.style.maxWidth, fontSize: e.style.fontSize, box: [+r.left.toFixed(2), +r.top.toFixed(2), +r.right.toFixed(2), +r.bottom.toFixed(2)], canvas: [k.left, k.top, k.width, k.height] }
    }, words)
    console.log(tag, W, 'CAP', n, JSON.stringify(cap))
    await page.screenshot({ path: `${out}${tag}-cap-${n}-${W}.png` })
  }
  await ctx.close()
}
await s0.close?.()
process.exit(0)
