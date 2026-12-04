const R = '/home/user/workspace/wjae/'
import fs from 'node:fs'
const { openSession, drawStill, stillFrom } = await import(R + 'tools/lib/capture.mjs')
const tag = process.argv[3] ?? 'before'
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const read = (page) => page.evaluate(() => {
  const r = (e) => { if (!e) return null; const b = e.getBoundingClientRect(); return [+b.left.toFixed(1), +b.top.toFixed(1), +b.right.toFixed(1), +b.bottom.toFixed(1)] }
  const root = document.querySelector('#controls > div')
  const live = root ? [...root.children].find((x) => getComputedStyle(x).display === 'flex' && x.querySelector('a')) : null
  const kids = live ? [...live.children].map((k) => { const c = getComputedStyle(k); const hit = getComputedStyle(k, '::before'); return { tag: k.tagName, name: k.getAttribute('aria-label') || k.textContent, hidden: k.hidden || c.display === 'none', box: r(k), deco: c.textDecorationLine, shadow: c.boxShadow.slice(0, 60), radius: c.borderRadius, hit: hit.content === 'none' ? null : [hit.width, hit.height], glyph: k.querySelector('svg[data-icon]')?.dataset.icon ?? null } }) : []
  return { win: [innerWidth, innerHeight], data: root ? { ...root.dataset } : null, row: r(live), kids }
})
for (const format of process.argv[2].split(',')) {
  const session = await openSession({ format, assets: 'web' })
  try {
    const spec = { ...stillFrom({ page: 'step1', live: 'low' }).spec, interface: true }
    const { png } = await drawStill(session, spec)
    fs.writeFileSync(`/tmp/sess/G8/${tag}-${format}-skip.png`, png)
    console.log(`${format} ${tag} skip`, JSON.stringify(await read(session.page)))
    for (let i = 0; i < 6; i++) {
      await session.page.keyboard.press('Tab')
      const a = await session.page.evaluate(() => document.activeElement?.textContent ?? '')
      if (/Skip/.test(a)) break
    }
    await sleep(500)
    console.log(`${format} ${tag} focus`, await session.page.evaluate(() => { const a = document.activeElement; const c = getComputedStyle(a); return `${a.tagName} "${a.textContent}" visible ${a.matches(':focus-visible')} outline ${c.outlineStyle} ${c.outlineWidth} ${c.outlineColor} offset ${c.outlineOffset}` }))
    await session.page.screenshot({ path: `/tmp/sess/G8/${tag}-${format}-skip-focus.png` })
    if (session.problems?.length) console.log('page said', session.problems.join('; '))
  } finally {
    await session.close()
  }
}
