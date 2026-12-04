const R = '/home/user/workspace/wjae/'
const { openSession } = await import(R + 'tools/lib/capture.mjs')
const sizes = process.argv[2].split(',').map((s) => s.split('x').map(Number))
const tag = process.argv[3] ?? 'before'
const s0 = await openSession({ format: 'preview', assets: 'web', mode: 'live' })
const origin = new URL(s0.page.url()).origin
await s0.page.close()
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
try {
  for (const [W, H] of sizes) {
    const ctx = await s0.browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 })
    const page = await ctx.newPage()
    const errs = []
    page.on('pageerror', (e) => errs.push('ERR ' + String(e).slice(0, 200)))
    await page.goto(`${origin}/index.html?mode=live&assets=web&quality=low`)
    await page.evaluate(() => window.showcase.ready)
    await sleep(6000)
    const read = () => page.evaluate(() => {
      const r = (e) => { if (!e) return null; const b = e.getBoundingClientRect(); return [+b.left.toFixed(1), +b.top.toFixed(1), +b.right.toFixed(1), +b.bottom.toFixed(1)] }
      const cv = document.querySelector('canvas')
      const root = document.querySelector('#controls > div')
      const live = root ? [...root.children].find((x) => getComputedStyle(x).display === 'flex' && x.querySelector('a')) : null
      const notice = root ? [...root.children].find((x) => x.querySelector('p') && x.querySelector('button') && !x.querySelector('a')) : null
      const kids = live ? [...live.children].map((k) => ({ tag: k.tagName, hidden: k.hidden || getComputedStyle(k).display === 'none', box: r(k) })) : []
      const np = notice ? notice.querySelector('p') : null; const ng = np ? np.querySelector('svg') : null; const nb = notice ? notice.querySelector('button') : null
      return { noticeP: r(np), noticeWords: r(ng), noticeButton: r(nb), noticePad: notice ? getComputedStyle(notice).paddingLeft : null, rowVar: root ? root.style.getPropertyValue('--row') : null, capsuleBg: live ? getComputedStyle(live).backgroundColor : null, win: [innerWidth, innerHeight], canvas: r(cv), data: root ? { ...root.dataset } : null, foot: root ? root.style.getPropertyValue('--foot') : null, row: r(live), kids, notice: notice && !notice.hidden ? r(notice) : null }
    })
    const a = await read()
    console.log(`${W}x${H} ${tag} scroll0`, JSON.stringify(a))
    await page.screenshot({ path: `/tmp/sess/G10/${tag}-${W}x${H}-top-notice.png` })
    if (a.notice) {
      await page.evaluate(() => { const root = document.querySelector('#controls > div'); const n = [...root.children].find((x) => x.querySelector('p') && x.querySelector('button') && !x.querySelector('a')); n.querySelector('button').click() })
      await sleep(3000)
      const b = await read()
      console.log(`${W}x${H} ${tag} scroll0 accepted`, JSON.stringify(b))
    }
    await page.screenshot({ path: `/tmp/sess/G10/${tag}-${W}x${H}-top.png` })
    await page.mouse.move(W / 2, H / 2)
    let last = ''
    for (let i = 0; i < 40; i++) {
      await page.mouse.wheel(0, 400)
      await sleep(i % 4 === 3 ? 4500 : 300)
      if (i % 4 === 3) { const s = await read(); const k = JSON.stringify(s.row) + s.foot; if (i > 20 && k === last && s.foot && s.foot !== '0px') break; last = k }
    }
    await sleep(9000)
    const c = await read()
    console.log(`${W}x${H} ${tag} foot`, JSON.stringify(c))
    await page.screenshot({ path: `/tmp/sess/G10/${tag}-${W}x${H}-foot.png` })
    if (errs.length) console.log('page said', errs.join('; '))
    await ctx.close()
  }
} finally {
  await s0.close()
}
