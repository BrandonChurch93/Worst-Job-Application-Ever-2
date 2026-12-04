import { openSession } from '/tmp/wt-trial/tools/lib/capture.mjs'
const out = '/tmp/sess/F'
const SIZES = { hd: [1920, 1080], preview: [960, 540] }
const s0 = await openSession({ format: 'preview', assets: 'web', mode: 'live' })
const origin = new URL(s0.page.url()).origin
const browser = s0.browser
await s0.page.close()
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
for (const format of JSON.parse(process.argv[2])) {
  const [W, H] = SIZES[format]
  const k = W / 1920
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 })
  const page = await ctx.newPage()
  await page.goto(`${origin}/index.html?mode=live&format=${format}&assets=web`)
  await page.evaluate(() => window.showcase.ready)
  await page.evaluate(() => { const m = (window.__m = { frames: 0 }); const f = () => { m.frames++; requestAnimationFrame(f) }; requestAnimationFrame(f) })
  const frames = () => page.evaluate(() => window.__m.frames)
  const rects = () => page.evaluate(() => { const root = document.querySelector('[data-step]'); const o = []; for (const x of [root, ...root.querySelectorAll('a,button,div,p')]) { if (x !== root && x.offsetParent === null) continue; const r = x.getBoundingClientRect(); if (!r.width) continue; o.push(`${x.tagName.toLowerCase()}${x.getAttribute('href') ? '[' + x.getAttribute('href') + ']' : ''} ${(x.getAttribute('aria-label') ?? '').slice(0, 14)} ${[r.left, r.top, r.right, r.bottom].map((v) => Math.round(v * 10) / 10).join(',')}`) } return { row: root.dataset.row, list: o } })
  await sleep(2000)
  await page.mouse.move(W / 2, H / 2, { steps: 2 })
  for (let i = 0; i < 12; i++) { await page.mouse.wheel(0, 360); await sleep(40) }
  let f0 = await frames()
  while ((await frames()) - f0 < 8) await sleep(200)
  console.log('RECT', format, 'bar on', JSON.stringify(await rects()))
  await page.mouse.move(958 * k, 598 * k, { steps: 2 })
  await page.mouse.down(); await sleep(80); await page.mouse.up()
  f0 = await frames()
  while ((await frames()) - f0 < 12) await sleep(200)
  console.log('RECT', format, 'bar left', JSON.stringify(await rects()))
  await page.screenshot({ path: `${out}/corner-${format}.png` })
  await ctx.close()
}
await browser.close()
process.exit(0)
