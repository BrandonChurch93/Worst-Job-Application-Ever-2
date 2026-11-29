const R = '/tmp/g11wt/'
const { openSession } = await import(R + 'tools/lib/capture.mjs')
const s0 = await openSession({ format: 'preview', assets: 'web', mode: 'live' })
const origin = new URL(s0.page.url()).origin
await s0.page.close()
const sizes = process.argv[2].split(',').map((s) => s.split('x').map(Number))
const told = (page) => page.evaluate(() => { const t = window.liveRun.told(); return { time: t.time, pageTime: t.pageTime, page: t.page, scroll: t.scroll, turning: t.turning, finished: t.finished } })
const adv = (page, s) => page.evaluate((s) => { window.liveRun.advance(s, true) }, s)
try {
  for (const [W, H] of sizes) {
    const ctx = await s0.browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 })
    const page = await ctx.newPage()
    page.on('pageerror', (e) => console.log('ERR ' + String(e).slice(0, 200)))
    await page.goto(`${origin}/index.html?mode=live&assets=web&step=5&clock=steps`)
    await page.waitForFunction(() => window.liveRun, null, { timeout: 120000 })
    const name = `${W}x${H}`
    console.log(name, 'start', JSON.stringify(await told(page)))
    await page.mouse.move(W / 2, H * 0.4)
    const k = W / 1920
    let t = await told(page)
    let pressedAt = null
    for (let i = 0; i < 120 && t.page === 'step5'; i++) {
      await page.mouse.move(945 * k, 949 * k)
      await adv(page, 0.25)
      await page.mouse.down()
      await adv(page, 0.15)
      await page.mouse.up()
      await adv(page, 0.1)
      const u = await told(page)
      if (u.turning && pressedAt === null) pressedAt = u.time
      t = u
    }
    console.log(name, 'the stage began to turn at', pressedAt, 'left step5', JSON.stringify(t))
    for (let i = 0; i < 100 && t.turning; i++) { await adv(page, 0.5); t = await told(page) }
    console.log(name, 'after the press', JSON.stringify(t))
    await page.evaluate(() => { window.liveRun.state() })
    await page.screenshot({ path: `/tmp/sess/G13c/${name}-rejtop.png` })
    await adv(page, 2)
    await page.mouse.move(W / 2, H * 0.4)
    for (let i = 0; i < 8; i++) { await page.mouse.wheel(0, 2000); await adv(page, 0.5) }
    await adv(page, 3)
    t = await told(page)
    console.log(name, 'at the foot', JSON.stringify(t))
    await page.evaluate(() => { window.liveRun.state() })
    await page.screenshot({ path: `/tmp/sess/G13c/${name}-rejfoot.png` })
    const dom = await page.evaluate(() => { const out = []; const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n; while ((n = walk.nextNode())) { const s = n.textContent.trim(); if (!s) continue; const r = document.createRange(); r.selectNodeContents(n); const b = r.getBoundingClientRect(); if (b.width > 0 && b.bottom > innerHeight * 0.8 && b.top < innerHeight) out.push([s.slice(0, 80), +b.left.toFixed(1), +b.top.toFixed(1), +b.right.toFixed(1), +b.bottom.toFixed(1)]) } return out })
    console.log(name, 'text in the lowest fifth', JSON.stringify(dom))
    await ctx.close()
  }
} finally {
  await s0.close()
}
