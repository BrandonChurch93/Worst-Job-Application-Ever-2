const root = process.argv[2], out = process.argv[3], jobs = JSON.parse(process.argv[4])
import fs from 'node:fs'
const { openSession } = await import(`${root}/tools/lib/capture.mjs`)
fs.mkdirSync(out, { recursive: true })
const s0 = await openSession({ format: 'preview', assets: 'web', mode: 'live' })
const origin = new URL(s0.page.url()).origin
const browser = s0.browser
await s0.page.close()
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
for (const [W, H, format, secs] of jobs) {
  try {
    const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 })
    const page = await ctx.newPage()
    await page.goto(`${origin}/index.html?mode=live${format ? '&format=' + format : ''}&assets=web&step=1`)
    await page.evaluate(() => window.showcase.ready)
    await sleep(1500)
    const c = await page.evaluate(() => { const r = document.querySelector('canvas').getBoundingClientRect(); return [r.left, r.top, r.width, r.height] })
    const at = (x, y) => [c[0] + (x / 1920) * c[2], c[1] + (y / 1080) * c[3]]
    const cap = () => page.evaluate(() => { const e = document.querySelector('[data-line]'); if (!e || getComputedStyle(e).display === 'none') return null; const r = e.getBoundingClientRect(); return { line: e.dataset.line, words: e.textContent, y: e.dataset.y, box: [r.left, r.top, r.right, r.bottom].map((v) => Math.round(v * 10) / 10), type: parseFloat(getComputedStyle(e).fontSize) } })
    const p = at(960, 446)
    await page.mouse.move(p[0], p[1], { steps: 2 }); await sleep(300); await page.mouse.down(); await sleep(200); await page.mouse.up(); await sleep(2500); await page.mouse.down(); await sleep(1200); await page.mouse.up(); await sleep(300)
    await page.mouse.move(...at(1700, 300), { steps: 2 })
    const t0 = Date.now(); const seen = {}; let shots = 0
    while (Date.now() - t0 < secs * 1000 && Object.keys(seen).length < 4) {
      const k = await cap()
      if (k) { const id = `${k.line}|${k.words}`; if (!seen[id]) { seen[id] = { ...k, at: (Date.now() - t0) / 1000 }; await page.screenshot({ path: `${out}/live-${W}-cap${shots}.png` }); const again = await cap(); seen[id].settled = again?.box ?? null; shots++ } }
      await sleep(120)
    }
    await page.screenshot({ path: `${out}/live-${W}-end.png` })
    console.log('ROW', JSON.stringify({ size: `${W}x${H}`, canvas: c, captions: Object.values(seen) }))
    await ctx.close()
  } catch (e) { console.log('FAIL', W, String(e).slice(0, 300)) }
}
await s0.close()
