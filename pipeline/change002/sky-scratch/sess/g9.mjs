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
  const root = document.querySelector('#controls > div')
  const live = root ? [...root.children].find((x) => getComputedStyle(x).display === 'flex' && x.querySelector('a')) : null
  const kids = live ? [...live.children].map((k) => ({ name: k.getAttribute('aria-label') || k.textContent, hidden: k.hidden || getComputedStyle(k).display === 'none', box: r(k) })) : []
  const row = r(live)
  const over = row ? { right: +Math.max(0, row[2] - document.documentElement.clientWidth).toFixed(1), left: +Math.max(0, -row[0]).toFixed(1), top: +Math.max(0, -row[1]).toFixed(1), bottom: +Math.max(0, row[3] - innerHeight).toFixed(1) } : null
  return { win: [document.documentElement.clientWidth, innerHeight], scrollW: document.documentElement.scrollWidth, canvas: r(document.querySelector('canvas')), data: root ? { ...root.dataset } : null, row, over, kids }
})
try {
  for (const [W, H] of sizes) {
    const ctx = await s0.browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 })
    const page = await ctx.newPage()
    const errs = []
    page.on('pageerror', (e) => errs.push('ERR ' + String(e).slice(0, 200)))
    await page.goto(`${origin}/index.html?mode=live&assets=web&quality=low`)
    await page.evaluate(() => window.showcase.ready)
    await sleep(3000)
    await page.evaluate(() => { const root = document.querySelector('#controls > div'); const n = [...root.children].find((x) => x.querySelector('p') && x.querySelector('button') && !x.querySelector('a')); if (n && !n.hidden) n.querySelector('button').click() })
    await sleep(1500)
    console.log(`${W}x${H} ${tag} careers`, JSON.stringify(await read(page)))
    await page.screenshot({ path: `/tmp/sess/G9/${tag}-${W}x${H}-s0.png` })
    await page.goto(`${origin}/index.html?mode=live&assets=web&quality=low&step=1`)
    await page.evaluate(() => window.showcase.ready)
    await sleep(3000)
    await page.evaluate(() => { const root = document.querySelector('#controls > div'); const live = [...root.children].find((x) => x.querySelector('a') && x.children.length === 3); live.children[2].hidden = false; window.dispatchEvent(new Event('resize')) })
    await sleep(1200)
    console.log(`${W}x${H} ${tag} step1+skip`, JSON.stringify(await read(page)))
    await page.screenshot({ path: `/tmp/sess/G9/${tag}-${W}x${H}-s1.png` })
    if (errs.length) console.log('page said', errs.join('; '))
    await ctx.close()
  }
} finally {
  await s0.close()
}
