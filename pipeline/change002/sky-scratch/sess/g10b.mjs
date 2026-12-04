const R = '/home/user/workspace/wjae/'
const { openSession } = await import(R + 'tools/lib/capture.mjs')
const tag = process.argv[2] ?? 'line'
const jobs = process.argv[3].split(',').map((s) => { const [size, steps] = s.split(':'); return { size: size.split('x').map(Number), steps: steps.split('').map(Number) } })
const s0 = await openSession({ format: 'preview', assets: 'web', mode: 'live' })
const origin = new URL(s0.page.url()).origin
await s0.page.close()
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const read = (page) => page.evaluate(() => {
  const r = (e) => { if (!e) return null; const b = e.getBoundingClientRect(); return [+b.left.toFixed(1), +b.top.toFixed(1), +b.right.toFixed(1), +b.bottom.toFixed(1)] }
  const root = document.querySelector('#controls > div')
  const live = root ? [...root.children].find((x) => getComputedStyle(x).display === 'flex' && x.querySelector('a')) : null
  const kids = live ? [...live.children].map((k) => ({ name: k.getAttribute('aria-label') || k.textContent, hidden: k.hidden || getComputedStyle(k).display === 'none', box: r(k) })) : []
  const row = r(live); const canvas = r(document.querySelector('canvas')); const w = document.documentElement.clientWidth
  const words = live ? r(live.children[2].querySelector('span')) : null
  return { win: [w, innerHeight], canvas, tight: root?.dataset.tight, rowForm: root?.dataset.row, step: root?.dataset.step, row, past: row ? +Math.max(0, row[2] - w, -row[0], -row[1]).toFixed(1) : null, gapToPicture: row && canvas ? +(canvas[1] - row[3]).toFixed(1) : null, kids, words }
})
try {
  for (const { size: [W, H], steps } of jobs) {
    const ctx = await s0.browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 })
    const page = await ctx.newPage()
    const errs = []
    page.on('pageerror', (e) => errs.push('ERR ' + String(e).slice(0, 200)))
    for (const n of steps) {
      await page.goto(`${origin}/index.html?mode=live&assets=web&quality=low${n ? `&step=${n}` : ''}`)
      await page.evaluate(() => window.showcase.ready)
      await sleep(2500)
      if (n) await page.evaluate(() => { const root = document.querySelector('#controls > div'); const live = [...root.children].find((x) => x.querySelector('a') && x.children.length === 3); live.children[2].hidden = false })
      const t0 = Date.now(); let waited = 0
      if (n) { while (Date.now() - t0 < 8000) { const f = await page.evaluate(() => { const root = document.querySelector('#controls > div'); const live = [...root.children].find((x) => x.querySelector('a') && x.children.length === 3); return root.dataset.tight !== 'false' || live.getBoundingClientRect().right <= document.documentElement.clientWidth - 8 }); if (f) break; await sleep(100) } waited = Date.now() - t0 }
      await sleep(600)
      console.log(`${W}x${H} ${tag} step${n} formAfterMs ${waited}`, JSON.stringify(await read(page)))
      await page.screenshot({ path: `/tmp/sess/G10/${tag}-${W}x${H}-s${n}.png` })
    }
    if (errs.length) console.log('page said', errs.join('; '))
    await ctx.close()
  }
} finally {
  await s0.close()
}
