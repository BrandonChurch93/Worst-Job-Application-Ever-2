const R = '/tmp/g11wt/'
const { openSession } = await import(R + 'tools/lib/capture.mjs')
const s0 = await openSession({ format: 'preview', assets: 'web', mode: 'live' })
const origin = new URL(s0.page.url()).origin
await s0.page.close()
const [W, H] = process.argv[2].split('x').map(Number)
const ctx = await s0.browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 })
const page = await ctx.newPage()
page.on('pageerror', (e) => console.log('PAGE ERROR', String(e).slice(0, 200)))
page.on('response', (r) => { if (r.status() >= 400) console.log('HTTP', r.status(), r.url().slice(-60)) })
const look = () => page.evaluate(() => {
  const box = (e) => { const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)] }
  const seen = (e) => e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden' && Number(getComputedStyle(e).opacity) > 0.05
  const controls = [...document.querySelectorAll('button, a, input')].filter(seen).map((b) => ({ tag: b.tagName, name: (b.getAttribute('aria-label') || b.textContent || '').trim().slice(0, 40), pressed: b.getAttribute('aria-pressed'), href: b.getAttribute('href'), box: box(b) }))
  const c = document.querySelector('[data-narrator-caption]')
  const cap = c && getComputedStyle(c).display !== 'none' && c.textContent ? { line: c.dataset.line, words: c.textContent, y: c.dataset.y, box: box(c) } : null
  return { url: location.search, controls, cap }
})
await page.goto(origin + '/index.html')
await page.evaluate(() => window.showcase.ready)
await page.waitForTimeout(3000)
let v = await look()
console.log(W, 'before', JSON.stringify(v))
const acc = v.controls.find((c) => c.name === 'Accept')
if (acc) await page.mouse.click((acc.box[0] + acc.box[2]) / 2, (acc.box[1] + acc.box[3]) / 2)
await page.waitForTimeout(1500)
v = await look()
const link = v.controls.find((c) => /film/i.test(c.name))
await page.mouse.click((link.box[0] + link.box[2]) / 2, (link.box[1] + link.box[3]) / 2)
for (let i = 0; i < 6; i++) {
  await page.waitForTimeout(5000)
  v = await look()
  console.log(W, 'after the film link', i, JSON.stringify(v), 'pages', ctx.pages().length)
}
await page.screenshot({ path: `/tmp/sess/W/filmlink-${W}.png` })
const back = v.controls.find((c) => /appl|site|play|yourself|try/i.test(c.name) && !/film/i.test(c.name))
if (back) {
  await page.mouse.click((back.box[0] + back.box[2]) / 2, (back.box[1] + back.box[3]) / 2)
  await page.waitForTimeout(6000)
  console.log(W, 'after', back.name, JSON.stringify(await look()))
  await page.screenshot({ path: `/tmp/sess/W/filmlink-${W}-back.png` })
}
await ctx.close(); await s0.close?.()
process.exit(0)
