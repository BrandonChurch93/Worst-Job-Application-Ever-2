const R = '/home/user/workspace/wjae/'
const { openSession } = await import(R + 'tools/lib/capture.mjs')
const s0 = await openSession({ format: 'preview', assets: 'web', mode: 'live' })
const origin = new URL(s0.page.url()).origin
await s0.page.close()
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const read = (page) => page.evaluate(() => {
  const root = document.querySelector('#controls > div')
  const live = [...root.children].find((x) => x.querySelector('a') && x.children.length === 3)
  const b = live.children[2]; const w = b.querySelector('span'); const cs = getComputedStyle(w); const r = w.getBoundingClientRect(); const br = b.getBoundingClientRect()
  return { tight: root.dataset.tight, title: b.getAttribute('title'), aria: b.getAttribute('aria-label'), text: b.textContent, wordsAria: w.getAttribute('aria-label'), wordsRole: w.getAttribute('role'), hover: b.matches(':hover'), focusVisible: b.matches(':focus-visible'), words: { clip: cs.clipPath, w: +r.width.toFixed(1), h: +r.height.toFixed(1), pos: cs.position, scrollW: w.scrollWidth }, button: [+br.left.toFixed(1), +br.top.toFixed(1), +br.right.toFixed(1), +br.bottom.toFixed(1)], outline: getComputedStyle(b).outline, tips: document.querySelectorAll('[role=tooltip]').length, row: +live.getBoundingClientRect().right.toFixed(1) }
})
try {
  for (const [W, H] of [[360, 640], [390, 844], [414, 896]]) {
    const ctx = await s0.browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 })
    const page = await ctx.newPage()
    await page.goto(`${origin}/index.html?mode=live&assets=web&quality=low&step=1`)
    await page.evaluate(() => window.showcase.ready)
    await sleep(3000)
    await page.evaluate(() => { const root = document.querySelector('#controls > div'); const live = [...root.children].find((x) => x.querySelector('a') && x.children.length === 3); live.children[2].hidden = false; window.dispatchEvent(new Event('resize')) })
    await sleep(1200)
    console.log(`${W}x${H} rest`, JSON.stringify(await read(page)))
    const named = await page.getByRole('button', { name: 'Skip step (Accept Defeat)' }).count()
    console.log(`${W}x${H} buttons found by role and the name "Skip step (Accept Defeat)":`, named)
    const b = (await read(page)).button
    await page.mouse.move((b[0] + b[2]) / 2, (b[1] + b[3]) / 2)
    await sleep(2500)
    console.log(`${W}x${H} hover`, JSON.stringify(await read(page)))
    await page.screenshot({ path: `/tmp/sess/G9/hover-${W}x${H}.png` })
    await page.mouse.move(5, 5)
    await page.keyboard.press('Tab'); await page.keyboard.press('Tab'); await page.keyboard.press('Tab')
    await sleep(1500)
    const act = await page.evaluate(() => document.activeElement?.textContent || document.activeElement?.getAttribute('aria-label') || document.activeElement?.tagName)
    console.log(`${W}x${H} focus on`, act, JSON.stringify(await read(page)))
    await page.screenshot({ path: `/tmp/sess/G9/focus-${W}x${H}.png` })
    // the width the words take when shown, and the width of the first word alone
    const wide = await page.evaluate(() => { const root = document.querySelector('#controls > div'); root.dataset.tight = 'false'; const live = [...root.children].find((x) => x.querySelector('a') && x.children.length === 3); const b = live.children[2]; const w = b.querySelector('span'); const r = w.getBoundingClientRect(); const kids = [...w.querySelectorAll('*')].slice(0, 40).map((k) => [k.tagName, +k.getBoundingClientRect().left.toFixed(1), +k.getBoundingClientRect().right.toFixed(1)]); return { words: [+r.left.toFixed(1), +r.right.toFixed(1), +r.height.toFixed(1)], button: [+b.getBoundingClientRect().left.toFixed(1), +b.getBoundingClientRect().right.toFixed(1)], html: w.innerHTML.slice(0, 300), kids } })
    console.log(`${W}x${H} wide`, JSON.stringify(wide).slice(0, 2500))
    await ctx.close()
  }
} finally {
  await s0.close()
}
