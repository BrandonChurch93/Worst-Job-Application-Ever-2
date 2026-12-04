import fs from 'node:fs'
import path from 'node:path'
import { args, at, config } from '../../tools/lib/paths.mjs'
import { ensureBuild } from '../../tools/lib/capture.mjs'
import { launch } from '../../tools/lib/browser.mjs'
import { serve } from '../../tools/lib/serve.mjs'
const a = args()
const out = String(a.out ?? '/tmp/h/f1/cap390')
const SECONDS = Number(a.seconds ?? 150)
const STEP = Number(a.step ?? 1)
fs.mkdirSync(out, { recursive: true })
const watch = () => {
  window.__seen = {}
  window.__order = []
  const tick = () => {
    const el = document.querySelector('[data-narrator-caption]')
    if (el && el.style.display !== 'none') {
      const id = el.dataset.line || ''
      const b = el.getBoundingClientRect()
      const box = [b.left, b.top, b.right, b.bottom].map((v) => Math.round(v * 10) / 10)
      let page = null
      try { page = window.liveRun ? window.liveRun.told().page : null } catch { page = null }
      const key = `${id}@${page}`
      let e = window.__seen[key]
      if (!e) {
        e = window.__seen[key] = { line: id, page, words: el.textContent, first: performance.now(), frames: 0, boxes: {}, lowest: box, y: [] }
        window.__order.push(key)
      }
      e.frames += 1
      e.last = performance.now()
      const k = box.join(' ')
      e.boxes[k] = (e.boxes[k] ?? 0) + 1
      if (box[3] > e.lowest[3] || (box[3] === e.lowest[3] && box[2] - box[0] > e.lowest[2] - e.lowest[0])) e.lowest = box
      e.now = box
      e.fontSize = el.style.fontSize
    }
    requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick)
}
ensureBuild()
const server = await serve(at('dist'), { mounts: { '/assets-full/': at('assets-full') } })
const { browser, version } = await launch(['--autoplay-policy=no-user-gesture-required', '--mute-audio'])
try {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 })
  await context.addInitScript(watch)
  const page = await context.newPage()
  const problems = []
  page.on('pageerror', (e) => problems.push(String(e && e.message ? e.message : e)))
  await page.goto(`${server.url}/index.html?mode=live&format=hd&assets=web&bot=keen&seed=${config().seed}&step=${STEP}`)
  await page.evaluate(() => window.showcase.ready)
  await page.mouse.click(5, 800)
  const began = process.hrtime.bigint()
  const taken = new Map()
  for (;;) {
    const seconds = Number(process.hrtime.bigint() - began) / 1e9
    const st = await page.evaluate(() => { const k = window.__order.at(-1); const e = k ? window.__seen[k] : null; return e ? { key: k, age: performance.now() - e.first, live: performance.now() - e.last < 120, n: window.__order.length } : null })
    if (st && st.live && st.age > 450 && !taken.has(st.key)) {
      const file = path.join(out, `line-${String(taken.size + 1).padStart(2, '0')}.png`)
      await page.screenshot({ path: file })
      const after = await page.evaluate((k) => { const e = window.__seen[k]; return { live: performance.now() - e.last < 200, box: e.now } }, st.key)
      taken.set(st.key, { file, box: after.box, live: after.live, seconds })
      console.log(`${seconds.toFixed(1)} s ${st.key} ${after.live ? 'shot' : 'gone at the shot'}`)
    }
    if (seconds > SECONDS) break
    await new Promise((r) => setTimeout(r, 100))
  }
  const got = await page.evaluate(() => {
    const r = (e) => { const b = e.getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom].map((v) => Math.round(v * 10) / 10) }
    return { canvas: r(document.querySelector('canvas')), window: [window.innerWidth, window.innerHeight], order: window.__order, seen: window.__seen, hasLiveRun: Boolean(window.liveRun) }
  })
  fs.writeFileSync(path.join(out, 'cap.json'), JSON.stringify({ browser: version, step: STEP, seconds: SECONDS, problems: [...new Set(problems)].slice(0, 5), shots: Object.fromEntries(taken), ...got }, null, 1) + '\n')
  console.log('lines', got.order.length, 'problems', problems.length)
  await context.close()
} finally {
  await browser.close()
  await server.close()
}
