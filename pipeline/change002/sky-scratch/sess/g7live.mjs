import fs from 'node:fs'
const R = '/home/user/workspace/wjae/'
const { openSession } = await import(R + 'tools/lib/capture.mjs')
const { logic } = await import(R + 'tools/lib/logic.mjs')
const [W, H, secs, quality] = [Number(process.argv[2]), Number(process.argv[3]), Number(process.argv[4] ?? 240), process.argv[5] ?? 'low']
const { load, close } = await logic()
const lay = await load('/src/pages/step4/layout.ts')
const fn = Object.values(lay).find((v) => typeof v === 'function' && /layout/i.test(v.name)) 
const names = Object.keys(lay)
let box = null
for (const k of names) { try { const L = typeof lay[k] === 'function' ? lay[k]() : lay[k]; if (L && L.checkbox) { box = L.checkbox; break } } catch {} }
await close()
console.log('layout exports', names.join(','), 'checkbox', JSON.stringify(box))
const s0 = await openSession({ format: 'preview', assets: 'web', mode: 'live' })
const origin = new URL(s0.page.url()).origin
await s0.page.close()
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const ctx = await s0.browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 })
const page = await ctx.newPage()
let swapped = 0
if (process.argv[6] === 'swap') await page.route('**/bundle/main-*.js', async (route) => { const r = await route.fetch(); let body = await r.text(); const n = body.split('step4:828').length - 1; swapped += n; body = body.replaceAll('step4:828', 'step4:1044'); await route.fulfill({ response: r, body }) })
const errs = []
page.on('pageerror', (e) => errs.push('ERR ' + String(e).slice(0, 200)))
try {
  await page.goto(`${origin}/index.html?mode=live&assets=web&step=4&quality=${quality}`)
  await page.evaluate(() => window.showcase.ready)
  await sleep(2500)
  const read = () => page.evaluate(() => {
    const r = (e) => { if (!e) return null; const b = e.getBoundingClientRect(); return [+b.left.toFixed(1), +b.top.toFixed(1), +b.right.toFixed(1), +b.bottom.toFixed(1)] }
    const cv = document.querySelector('canvas')
    const cap = document.querySelector('[data-narrator-caption]')
    const root = document.querySelector('#controls > div')
    const live = root ? [...root.children].find((x) => getComputedStyle(x).display === 'flex' && x.querySelector('a')) : null
    const kids = live ? [...live.children].map((k) => ({ tag: k.tagName, label: k.getAttribute('aria-label') || k.textContent || k.getAttribute('href'), hidden: k.hidden || getComputedStyle(k).display === 'none', box: r(k) })) : []
    return { win: [innerWidth, innerHeight], canvas: r(cv), on: !!(cap && cap.style.display !== 'none'), line: cap ? cap.dataset.line : null, words: cap ? (cap.getAttribute('aria-label') || cap.textContent) : null, y: cap ? cap.dataset.y : null, cap: cap && cap.style.display !== 'none' ? r(cap) : null, row: root ? root.dataset.row : null, mode: root ? root.dataset.mode : null, step: root ? root.dataset.step : null, live: r(live), kids, log: cap ? cap.dataset.log : null }
  })
  const first = await read()
  console.log('swapped', swapped)
  console.log('START', JSON.stringify(first))
  const c = first.canvas
  const at = (x, y) => [c[0] + (x / 1920) * (c[2] - c[0]), c[1] + (y / 1080) * (c[3] - c[1])]
  const p = at(box.cx ?? box.x + box.w / 2, box.cy ?? box.y + box.h / 2)
  await page.mouse.move(p[0] - 40, p[1] - 30, { steps: 4 })
  await sleep(1500)
  await page.mouse.move(p[0], p[1], { steps: 4 })
  await sleep(1500)
  await page.mouse.down(); await sleep(400); await page.mouse.up()
  const T0 = Date.now()
  let last = ''
  const seen = {}
  let shot = 0
  let seenAt = null
  while ((Date.now() - T0) / 1000 < secs) {
    const s = await read()
    const key = `${s.on ? s.line : ''}|${s.words}|${JSON.stringify(s.cap)}|${s.y}`
    if (key !== last) {
      last = key
      console.log(((Date.now() - T0) / 1000).toFixed(1), JSON.stringify({ on: s.on, line: s.line, words: s.words, y: s.y, cap: s.cap, row: s.row, live: s.live }))
    }
    if (s.on && s.line && /boss\.unfold\.2/.test(s.line) && !seen[s.words]) {
      seen[s.words] = s
      seenAt ??= (Date.now() - T0) / 1000
      await page.screenshot({ path: `/tmp/sess/G7/live-${W}x${H}-${process.argv[6] ?? 'now'}-${shot++}.png` })
      console.log('SEEN', JSON.stringify(s))
    }
    if (!s.on && s.line && /boss\.unfold\.2#1/.test(s.line)) break
    if (!s.on && Object.keys(seen).length >= 1 && (Date.now() - T0) / 1000 > (seenAt ?? 1e9) + 12) break
    await sleep(250)
  }
  const end = await read()
  console.log('END', JSON.stringify(end))
  await page.screenshot({ path: `/tmp/sess/G7/live-${W}x${H}-${process.argv[6] ?? 'now'}-end.png` })
  if (errs.length) console.log('page said', errs.join('; '))
} finally {
  await s0.close()
}
