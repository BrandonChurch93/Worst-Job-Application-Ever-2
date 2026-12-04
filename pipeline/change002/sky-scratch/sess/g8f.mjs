const R = '/home/user/workspace/wjae/'
const { openSession } = await import(R + 'tools/lib/capture.mjs')
const sizes = process.argv[2].split(',').map((s) => s.split('x').map(Number))
const tag = process.argv[3] ?? 'before'
const css = process.argv[4] ?? ''
const s0 = await openSession({ format: 'preview', assets: 'web', mode: 'live' })
const origin = new URL(s0.page.url()).origin
await s0.page.close()
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
try {
  for (const [W, H] of sizes) {
    const ctx = await s0.browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, reducedMotion: 'reduce' })
    const page = await ctx.newPage()
    await page.goto(`${origin}/index.html?mode=film&assets=web`)
    await page.waitForFunction(() => document.querySelector('#controls')?.children.length > 0, null, { timeout: 120000 })
    await sleep(6000)
    if (css) await page.addStyleTag({ content: css })
    await sleep(500)
    console.log(`${W}x${H} ${tag} film`, JSON.stringify(await page.evaluate(() => {
      const r = (e) => { if (!e) return null; const b = e.getBoundingClientRect(); return [+b.left.toFixed(1), +b.top.toFixed(1), +b.right.toFixed(1), +b.bottom.toFixed(1)] }
      const root = document.querySelector('#controls > div')
      const offer = [...root.querySelectorAll('div[aria-hidden="true"]')].find((x) => x.querySelector('svg') && getComputedStyle(x).display !== 'none')
      const surface = offer?.parentElement
      return { canvas: r(document.querySelector('canvas')), data: { ...root.dataset }, offer: r(offer), offerBg: offer ? getComputedStyle(offer).backgroundColor : null, offerInk: offer ? getComputedStyle(offer).color : null, surface: surface ? { box: r(surface), bg: getComputedStyle(surface).backgroundColor } : null }
    })))
    await page.screenshot({ path: `/tmp/sess/G10/${tag}-${W}x${H}-film.png` })
    await ctx.close()
  }
} finally {
  await s0.close()
}
