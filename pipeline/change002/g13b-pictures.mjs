const R = '/tmp/g11wt/'
const { openSession } = await import(R + 'tools/lib/capture.mjs')
const s0 = await openSession({ format: 'preview', assets: 'web', mode: 'live' })
const origin = new URL(s0.page.url()).origin
await s0.page.close()
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const cases = process.argv[2].split(',').map((s) => { const [size, where] = s.split(':'); return { size: size.split('x').map(Number), where } })
const cap = (page) => page.evaluate(() => {
  const e = document.querySelector('[data-narrator-caption]')
  if (!e) return null
  const b = e.getBoundingClientRect()
  const c = document.querySelector('canvas').getBoundingClientRect()
  return { shown: getComputedStyle(e).display !== 'none', box: [+b.left.toFixed(1), +b.top.toFixed(1), +b.right.toFixed(1), +b.bottom.toFixed(1)], y: e.dataset.y, line: e.dataset.line, words: e.textContent, canvas: [c.left, c.top, c.width, c.height], win: [innerWidth, innerHeight] }
})
try {
  for (const { size: [W, H], where } of cases) {
    const ctx = await s0.browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 })
    const page = await ctx.newPage()
    const errs = []
    page.on('pageerror', (e) => errs.push('ERR ' + String(e).slice(0, 200)))
    await page.goto(`${origin}/index.html?mode=live&assets=web${where === 'rej' ? '&step=5' : ''}`)
    await page.evaluate(() => window.showcase.ready)
    await sleep(3000)
    await page.mouse.move(W / 2, H * 0.4)
    if (where === 'foot') for (let i = 0; i < 5; i++) { await page.mouse.wheel(0, 2000); await sleep(250) }
    else if (where === 'half') { await page.mouse.wheel(0, 2000); await sleep(250); await page.mouse.wheel(0, 1270) }
    if (where !== 'top') await sleep(12000)
    const name = `${W}x${H}-${where}`
    if (where === 'rej') {
      await page.mouse.click(W / 2, H * 0.4)
      let went = false
      const t1 = Date.now()
      while (Date.now() - t1 < 90000 && !went) {
        went = await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find((x) => !x.hidden && /Accept Rejection/.test(x.textContent ?? '')); if (!b) return false; b.click(); return true })
        await sleep(500)
      }
      console.log(name, 'pressed Accept Rejection', went, Date.now() - t1, 'ms')
      await sleep(6000)
      await page.mouse.move(W / 2, H * 0.4)
      for (let i = 0; i < 5; i++) { await page.mouse.wheel(0, 2000); await sleep(250) }
      await sleep(9000)
      const c0 = await cap(page)
      await page.screenshot({ path: `/tmp/sess/G13b/${name}-cap0.png` })
      console.log(name, 'caption', JSON.stringify(c0), 'scroll', await page.evaluate(() => JSON.stringify(window.showcase?.liveRun?.state?.() ?? null)).catch(() => 'unknown'))
      await page.evaluate(() => { const e = document.querySelector('[data-narrator-caption]'); if (e) e.style.visibility = 'hidden' })
      await page.screenshot({ path: `/tmp/sess/G13b/${name}-clean.png` })
      await ctx.close()
      continue
    }
    const acc = await page.evaluate(() => { const root = document.querySelector('#controls > div'); const n = [...root.children].find((x) => x.querySelector('p') && x.querySelector('button') && !x.querySelector('a')); if (!n || n.hidden) return null; const b = n.querySelector('button').getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2] })
    if (!acc) { console.log(name, 'NO BAR'); await ctx.close(); continue }
    await page.mouse.click(acc[0], acc[1])
    const t0 = Date.now()
    let c = null
    while (Date.now() - t0 < 40000) { c = await cap(page); if (c && c.shown && c.words) break; await sleep(100) }
    for (let i = 0; i < 2; i++) {
      const before = await cap(page)
      await page.screenshot({ path: `/tmp/sess/G13b/${name}-cap${i}.png` })
      const after = await cap(page)
      console.log(name, 'picture', i, Date.now() - t0, 'ms after the click', JSON.stringify({ shown: before?.shown, box: before?.box, y: before?.y, words: before?.words }), 'after the picture', JSON.stringify({ shown: after?.shown, box: after?.box, y: after?.y, words: after?.words }))
    }
    await page.evaluate(() => { document.querySelector('[data-narrator-caption]').style.visibility = 'hidden' })
    await page.screenshot({ path: `/tmp/sess/G13b/${name}-clean.png` })
    if (errs.length) console.log('page said', errs.join('; '))
    await ctx.close()
  }
} finally {
  await s0.close()
}
