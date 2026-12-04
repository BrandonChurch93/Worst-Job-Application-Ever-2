const R = '/home/user/workspace/wjae/'
const { openSession } = await import(R + 'tools/lib/capture.mjs')
const s0 = await openSession({ format: 'preview', assets: 'web', mode: 'live' })
const origin = new URL(s0.page.url()).origin
await s0.page.close()
try {
  const ctx = await s0.browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 })
  const page = await ctx.newPage()
  await page.goto(`${origin}/index.html?mode=live&assets=web&quality=low&step=1`)
  await page.evaluate(() => window.showcase.ready)
  const got = await page.evaluate(() => new Promise((res) => {
    const t0 = performance.now()
    const root = document.querySelector('#controls > div'); const live = [...root.children].find((x) => x.querySelector('a') && x.children.length === 3); const skip = live.children[2]
    const mo = new MutationObserver(() => { if (!skip.hidden) { mo.disconnect(); const b = live.getBoundingClientRect(); res({ ms: Math.round(performance.now() - t0), tightInTheSameTurn: root.dataset.tight, row: [b.left, b.top, b.right, b.bottom].map((v) => +v.toFixed(1)), win: document.documentElement.clientWidth }) } })
    mo.observe(skip, { attributes: true, attributeFilter: ['hidden'] })
    setTimeout(() => { mo.disconnect(); res({ ms: Math.round(performance.now() - t0), came: false }) }, 100000)
  }))
  console.log('390x844 the site shows the skip control itself', JSON.stringify(got))
  await page.screenshot({ path: '/tmp/sess/G10/line-390x844-own.png' })
  await ctx.close()
} finally {
  await s0.close()
}
