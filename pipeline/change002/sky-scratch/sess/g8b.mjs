const R = '/home/user/workspace/wjae/'
const { openSession } = await import(R + 'tools/lib/capture.mjs')
const sizes = process.argv[2].split(',').map((s) => s.split('x').map(Number))
const tag = process.argv[3] ?? 'before'
const s0 = await openSession({ format: 'preview', assets: 'web', mode: 'live' })
const origin = new URL(s0.page.url()).origin
await s0.page.close()
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const read = (page) => page.evaluate(() => {
  const r = (e) => { if (!e) return null; const b = e.getBoundingClientRect(); return [+b.left.toFixed(1), +b.top.toFixed(1), +b.right.toFixed(1), +b.bottom.toFixed(1)] }
  const cv = document.querySelector('canvas')
  const root = document.querySelector('#controls > div')
  const live = root ? [...root.children].find((x) => getComputedStyle(x).display === 'flex' && x.querySelector('a')) : null
  const kids = live ? [...live.children].map((k) => ({ tag: k.tagName, name: k.getAttribute('aria-label') || k.textContent, hidden: k.hidden || getComputedStyle(k).display === 'none', box: r(k), deco: getComputedStyle(k).textDecorationLine, shadow: getComputedStyle(k).boxShadow.slice(0, 60) })) : []
  const offer = root ? [...root.querySelectorAll('div[aria-hidden="true"]')].find((x) => x.querySelector('svg') && getComputedStyle(x).display !== 'none') : null
  const surface = offer ? offer.parentElement : null
  return { win: [innerWidth, innerHeight], canvas: r(cv), data: root ? { ...root.dataset } : null, row: r(live), kids, offer: r(offer), surface: surface ? { box: r(surface), bg: getComputedStyle(surface).backgroundColor, filter: getComputedStyle(surface).backdropFilter } : null }
})
try {
  for (const [W, H] of sizes) {
    const ctx = await s0.browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, reducedMotion: 'reduce' })
    const page = await ctx.newPage()
    const errs = []
    page.on('pageerror', (e) => errs.push('ERR ' + String(e).slice(0, 200)))
    if (process.argv[4] !== 'nofilm') {
    await page.goto(`${origin}/index.html?mode=film&assets=web`)
    await page.waitForFunction(() => document.querySelector('#controls')?.children.length > 0, null, { timeout: 120000 })
    await sleep(6000)
    console.log(`${W}x${H} ${tag} film`, JSON.stringify(await read(page)))
    await page.screenshot({ path: `/tmp/sess/G8/${tag}-${W}x${H}-film.png` })
    }
    await page.goto(`${origin}/index.html?mode=live&assets=web&step=1&quality=low&clock=steps`)
    await page.waitForFunction(() => Boolean(window.liveRun), null, { timeout: 120000 })
    await sleep(3000)
    await page.evaluate(() => { window.liveRun.advance(22, true) })
    const T0 = Date.now()
    let s = null
    while (Date.now() - T0 < 60000) {
      s = await read(page)
      if (s.kids.length === 3 && !s.kids[2].hidden) break
      await sleep(1000)
    }
    await sleep(2500)
    s = await read(page)
    console.log(`${W}x${H} ${tag} skip after ${((Date.now() - T0) / 1000).toFixed(0)} s`, JSON.stringify(s))
    await page.screenshot({ path: `/tmp/sess/G8/${tag}-${W}x${H}-skip.png` })
    await page.keyboard.press('Tab'); await page.keyboard.press('Tab'); await page.keyboard.press('Tab')
    await sleep(600)
    console.log(`${W}x${H} ${tag} focus`, await page.evaluate(() => { const a = document.activeElement; return a ? `${a.tagName} ${a.textContent} outline ${getComputedStyle(a).outlineStyle} ${getComputedStyle(a).outlineWidth}` : 'none' }))
    await page.screenshot({ path: `/tmp/sess/G8/${tag}-${W}x${H}-skip-focus.png` })
    if (errs.length) console.log('page said', errs.join('; '))
    await ctx.close()
  }
} finally {
  await s0.close()
}
