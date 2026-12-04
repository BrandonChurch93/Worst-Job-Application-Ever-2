const R = '/tmp/g11wt/'
const { openSession } = await import(R + 'tools/lib/capture.mjs')
const s0 = await openSession({ format: 'preview', assets: 'web', mode: 'live' })
const origin = new URL(s0.page.url()).origin
await s0.page.close()
const sizes = process.argv[2].split(',').map((s) => s.split('x').map(Number))
const DT = 0.05
const SPEED = 2600
const step = (page, dt, aim) => page.evaluate(([dt, aim]) => {
  if (dt > 0) window.liveRun.advance(dt, true)
  const t = window.liveRun.told()
  const c = document.querySelector('canvas').getBoundingClientRect()
  const h = t.hint
  let over = null
  if (h) {
    const x = c.left + (h.x / 1920) * c.width, y = c.top + ((h.y - t.scroll) / 1080) * c.height
    const e = document.elementFromPoint(x, y)
    over = e ? (e.tagName === 'CANVAS' ? 'canvas' : `${e.tagName}.${(e.textContent || e.getAttribute('aria-label') || '').slice(0, 30)}`) : 'nothing'
  }
  return { time: t.time, pageTime: t.pageTime, page: t.page, gag: t.gag, finished: t.finished, turning: t.turning, skipOffered: t.skipOffered, scroll: t.scroll, hint: h, control: t.control, canvas: [c.left, c.top, c.width, c.height], over }
}, [dt, aim])
const controls = (page) => page.evaluate(() => [...document.querySelectorAll('button, a, [role=button]')].filter((b) => b.getClientRects().length > 0 && getComputedStyle(b).visibility !== 'hidden').map((b) => { const r = b.getBoundingClientRect(); return [(b.textContent || b.getAttribute('aria-label') || '').trim().slice(0, 28), Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)] }))
try {
  for (const [W, H] of sizes) {
    const ctx = await s0.browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 })
    const page = await ctx.newPage()
    page.on('pageerror', (e) => console.log('ERR ' + String(e).slice(0, 200)))
    await page.goto(`${origin}/index.html?mode=live&assets=web&clock=steps`)
    await page.waitForFunction(() => window.liveRun, null, { timeout: 180000 })
    const name = `${W}x${H}`
    let t = await step(page, 0)
    let mx = 960, my = 540, down = false, held = { left: false, right: false }, lastKey = '', lastKeyAt = -1
    let cur = '', n = 0, entered = 0, shots = 0, covered = new Map(), slow = false
    const toClient = (x, y) => [t.canvas[0] + (x / 1920) * t.canvas[2], t.canvas[1] + (y / 1080) * t.canvas[3]]
    const shot = async (tag) => { await page.evaluate(() => { window.liveRun.state() }); await page.screenshot({ path: `/tmp/sess/W/${name}-${String(shots++).padStart(2, '0')}-${tag}.png` }) }
    console.log(name, 'canvas', JSON.stringify(t.canvas.map((v) => Math.round(v))), 'controls', JSON.stringify(await controls(page)))
    for (let i = 0; i < 12000; i++) {
      const key = `${t.page}${t.finished ? ':end' : ''}`
      if (key !== cur && !t.turning) {
        console.log(name, 'PAGE', key, 'at', t.time.toFixed(2), 's; controls', JSON.stringify(await controls(page)))
        cur = key; entered = t.time; n++
        await shot(key.replace(':', '-') + '-in')
        slow = false
      }
      if (t.finished && t.time - entered > 6) break
      if (!t.finished && !slow && t.pageTime > 20.5 && !t.turning) { slow = true; console.log(name, 'still on', t.page, 'at page time', t.pageTime.toFixed(1), 'gag', t.gag, 'skip offered', t.skipOffered, 'controls', JSON.stringify(await controls(page))); await shot(t.page + '-20s') }
      if (!t.finished && t.pageTime > 240) { console.log(name, 'STUCK on', t.page, 'gag', t.gag, 'hint', JSON.stringify(t.hint)); await shot(t.page + '-stuck'); break }
      const h = t.turning ? null : t.hint
      if (h) {
        const ty = h.dodge ? h.dodge.y - t.scroll : h.y - t.scroll
        const tx = h.dodge ? h.dodge.x : h.x
        if (ty < 90 || ty > 990) await page.mouse.wheel(0, ty < 90 ? -120 : 120)
        const gx = tx, gy = Math.min(1070, Math.max(10, ty))
        const d = Math.hypot(gx - mx, gy - my), max = SPEED * DT
        if (d <= max) { mx = gx; my = gy } else { mx += ((gx - mx) / d) * max; my += ((gy - my) / d) * max }
        const [cx, cy] = toClient(mx, my)
        await page.mouse.move(cx, cy)
        const near = Math.hypot(h.x - mx, h.y - t.scroll - my) <= 22
        const wantLeft = (h.down && near) || h.flipLeft === true
        const wantRight = h.flipRight === true
        if (h.down && near && t.over !== 'canvas') covered.set(`${t.page}: ${t.over}`, (covered.get(`${t.page}: ${t.over}`) ?? 0) + 1)
        if (wantLeft !== held.left) { await (wantLeft ? page.mouse.down({ button: 'left' }) : page.mouse.up({ button: 'left' })); held.left = wantLeft }
        if (wantRight !== held.right) { await (wantRight ? page.mouse.down({ button: 'right' }) : page.mouse.up({ button: 'right' })); held.right = wantRight }
        if (h.key !== undefined && near && (h.key !== lastKey || t.time - lastKeyAt > 0.2)) { await page.keyboard.press(h.key === ' ' ? 'Space' : h.key); lastKey = h.key; lastKeyAt = t.time }
      } else {
        if (held.left) { await page.mouse.up({ button: 'left' }); held.left = false }
        if (held.right) { await page.mouse.up({ button: 'right' }); held.right = false }
      }
      t = await step(page, DT)
    }
    console.log(name, 'END', JSON.stringify({ time: t.time, page: t.page, finished: t.finished, gag: t.gag }), 'pages seen', n, 'press targets under something that is not the picture', JSON.stringify([...covered]))
    await shot('end')
    await ctx.close()
  }
} finally {
  await s0.close()
}
