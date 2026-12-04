const R = '/tmp/g11wt/'
const { openSession } = await import(R + 'tools/lib/capture.mjs')
const s0 = await openSession({ format: 'preview', assets: 'web', mode: 'live' })
const origin = new URL(s0.page.url()).origin
await s0.page.close()
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const cases = process.argv[2].split(',').map((s) => { const [size, where] = s.split(':'); return { size: size.split('x').map(Number), where } })
const read = (page) => page.evaluate(() => {
  const r = (e) => { if (!e) return null; const b = e.getBoundingClientRect(); return [+b.left.toFixed(1), +b.top.toFixed(1), +b.right.toFixed(1), +b.bottom.toFixed(1)] }
  const root = document.querySelector('#controls > div')
  const live = [...root.children].find((x) => getComputedStyle(x).display === 'flex' && x.querySelector('a'))
  const notice = [...root.children].find((x) => x.querySelector('p') && x.querySelector('button') && !x.querySelector('a'))
  const shown = notice && !notice.hidden
  return { win: [document.documentElement.clientWidth, innerHeight], data: { ...root.dataset }, foot: root.style.getPropertyValue('--foot'), capsule: r(live), capsuleBg: getComputedStyle(live).backgroundColor, bar: shown ? r(notice) : null, barWords: shown ? r(notice.querySelector('p svg') || notice.querySelector('p')) : null, accept: shown ? r(notice.querySelector('button')) : null, leaving: notice?.dataset.leaving ?? null }
})
try {
  for (const { size: [W, H], where } of cases) {
    const ctx = await s0.browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 })
    const page = await ctx.newPage()
    const errs = []
    page.on('pageerror', (e) => errs.push('ERR ' + String(e).slice(0, 200)))
    await page.goto(`${origin}/index.html?mode=live&assets=web`)
    await page.evaluate(() => window.showcase.ready)
    await sleep(4000)
    await page.mouse.move(W / 2, H * 0.4)
    if (where === 'foot') for (let i = 0; i < 5; i++) { await page.mouse.wheel(0, 2000); await sleep(250) }
    else { await page.mouse.wheel(0, 2000); await sleep(250); await page.mouse.wheel(0, 1270) }
    let last = null, same = 0, n = 0
    const t0 = Date.now()
    while (Date.now() - t0 < 120000 && same < 2) {
      await sleep(3000)
      const shot = (await page.screenshot({ clip: { x: Math.round(W * 0.2), y: 0, width: Math.round(W * 0.6), height: Math.round(H * 0.8) } })).toString('base64')
      same = shot === last ? same + 1 : 0
      last = shot; n++
    }
    const name = `${W}x${H}-${where}`
    const a = await read(page)
    await page.screenshot({ path: `/tmp/sess/G11/${name}-a.png` })
    console.log(name, 'a (bar showing), settled after', Date.now() - t0, 'ms', JSON.stringify(a))
    if (a.accept) {
      await page.mouse.click((a.accept[0] + a.accept[2]) / 2, (a.accept[1] + a.accept[3]) / 2)
      await sleep(1500)
      const b = await read(page)
      await page.screenshot({ path: `/tmp/sess/G11/${name}-b.png` })
      console.log(name, 'b (1.5 s after the click on Accept)', JSON.stringify(b))
      await sleep(6000)
      await page.screenshot({ path: `/tmp/sess/G11/${name}-b-later.png` })
      console.log(name, 'b later (7.5 s after)', JSON.stringify(await read(page)))
    } else console.log(name, 'NO BAR')
    if (errs.length) console.log('page said', errs.join('; '))
    await ctx.close()
  }
} finally {
  await s0.close()
}
