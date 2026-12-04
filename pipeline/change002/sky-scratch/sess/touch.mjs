const R = '/tmp/g11wt/'
const { openSession } = await import(R + 'tools/lib/capture.mjs')
const s0 = await openSession({ format: 'preview', assets: 'web', mode: 'live' })
const origin = new URL(s0.page.url()).origin
await s0.page.close()
for (const [W, H] of [[390, 844], [844, 390]]) {
  const ctx = await s0.browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, hasTouch: true, isMobile: true })
  const page = await ctx.newPage()
  await page.goto(origin + '/index.html')
  await page.waitForTimeout(6000)
  const v = await page.evaluate(() => ({ hover: matchMedia('(any-hover: hover)').matches, fine: matchMedia('(any-pointer: fine)').matches, touch: navigator.maxTouchPoints, canvas: document.querySelectorAll('canvas').length, words: document.body.innerText.trim().slice(0, 400), links: [...document.querySelectorAll('a, button')].map((a) => a.textContent.trim() + ' -> ' + (a.getAttribute('href') || '')) }))
  console.log(W, H, JSON.stringify(v))
  await page.screenshot({ path: `/tmp/sess/W/touch-${W}x${H}.png` })
  await ctx.close()
}
await s0.close?.()
process.exit(0)
