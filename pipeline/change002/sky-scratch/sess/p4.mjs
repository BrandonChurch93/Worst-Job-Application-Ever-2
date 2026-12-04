const root = process.argv[2], out = process.argv[3], jobs = JSON.parse(process.argv[4])
import fs from 'node:fs'
const { openSession } = await import(`${root}/tools/lib/capture.mjs`)
fs.mkdirSync(out, { recursive: true })
const s0 = await openSession({ format: 'preview', assets: 'web', mode: 'live' })
const origin = new URL(s0.page.url()).origin
const browser = s0.browser
await s0.page.close()
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
for (const [step, W, H, format, secs] of jobs) {
  try {
    const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 })
    const page = await ctx.newPage()
    await page.goto(`${origin}/index.html?mode=live${format ? '&format=' + format : ''}&assets=web&step=${step}`)
    await page.evaluate(() => window.showcase.ready)
    await sleep(1500)
    const c = await page.evaluate(() => { const r = document.querySelector('canvas').getBoundingClientRect(); return [r.left, r.top, r.width, r.height] })
    const rects = () => page.evaluate(() => { const q = (x) => { const r = x.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom].map((v) => Math.round(v * 10) / 10) }; const root = document.querySelector('[data-step]'); const link = root.querySelector("a[href='?mode=film']"); const row = link.parentElement; const snd = row.querySelector('button'); return { step: root.dataset.step, rowKind: root.dataset.row, backing: root.dataset.backing, row: q(row), sound: q(snd), link: q(link), type: parseFloat(getComputedStyle(link).fontSize) } })
    const cap = () => page.evaluate(() => { const e = document.querySelector('[data-line]'); if (!e || getComputedStyle(e).display === 'none') return null; const r = e.getBoundingClientRect(); return { line: e.dataset.line, words: e.textContent, y: e.dataset.y, box: [r.left, r.top, r.right, r.bottom].map((v) => Math.round(v * 10) / 10) } })
    const acc = await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find((x) => /accept/i.test(x.className) && x.offsetParent !== null); if (!b) return null; const r = b.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2] })
    const pt = acc ?? [c[0] + (40 / 1920) * c[2], c[1] + (500 / 1080) * c[3]]
    await page.mouse.move(pt[0], pt[1], { steps: 2 }); await sleep(200); await page.mouse.down(); await sleep(80); await page.mouse.up()
    await page.mouse.move(c[0] + (40 / 1920) * c[2], c[1] + (500 / 1080) * c[3], { steps: 2 })
    const t0 = Date.now(); const seen = {}; let shots = 0
    const first = await rects()
    while (Date.now() - t0 < secs * 1000) {
      const k = await cap()
      if (k) { const id = `${k.line}|${k.words}`; if (!seen[id]) { seen[id] = { ...k, at: (Date.now() - t0) / 1000 }; if (shots < 2) { await page.screenshot({ path: `${out}/s${step}-${W}-cap${shots}.png` }); shots++ } } }
      await sleep(150)
    }
    await page.screenshot({ path: `${out}/s${step}-${W}-end.png` })
    console.log('ROW', JSON.stringify({ step, size: `${W}x${H}`, canvas: c, accepted: !!acc, first, last: await rects(), captions: Object.values(seen) }))
    await ctx.close()
  } catch (e) { console.log('FAIL', step, W, String(e).slice(0, 300)) }
}
await s0.close()
