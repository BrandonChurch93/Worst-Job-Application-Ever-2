const root = process.argv[2], out = process.argv[3], jobs = JSON.parse(process.argv[4])
import fs from 'node:fs'
const { openSession } = await import(`${root}/tools/lib/capture.mjs`)
fs.mkdirSync(out, { recursive: true })
const s0 = await openSession({ format: 'preview', assets: 'web', mode: 'live' })
const origin = new URL(s0.page.url()).origin
const browser = s0.browser
await s0.page.close()
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
for (const [W, H, format, secs, waitReady] of jobs) {
  try {
    const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 })
    const page = await ctx.newPage()
    const net = []
    page.on('response', (r) => { if (r.url().includes('/audio/')) net.push([Date.now(), r.status(), r.url().split('/audio/')[1]]) })
    await page.goto(`${origin}/index.html?mode=live${format ? '&format=' + format : ''}&assets=web&step=1`)
    await page.evaluate(() => window.showcase.ready)
    await sleep(1500)
    const c = await page.evaluate(() => { const r = document.querySelector('canvas').getBoundingClientRect(); return [r.left, r.top, r.width, r.height] })
    const at = (x, y) => [c[0] + (x / 1920) * c[2], c[1] + (y / 1080) * c[3]]
    await page.evaluate(() => {
      const seen = (window.__seen = []); let last = ''; const t0 = performance.now()
      const look = () => { const e = document.querySelector('[data-line]'); if (!e || getComputedStyle(e).display === 'none' || !e.textContent) { if (last !== '') { last = ''; seen.push({ gone: true }) } return }
        const r = e.getBoundingClientRect(); const id = [e.dataset.line, e.textContent, e.dataset.y, r.left, r.top, r.right, r.bottom].join('|'); if (id === last) return; last = id
        seen.push({ t: Math.round(performance.now() - t0) / 1000, line: e.dataset.line, words: e.textContent, y: e.dataset.y, box: [r.left, r.top, r.right, r.bottom].map((v) => Math.round(v * 10) / 10), type: parseFloat(getComputedStyle(e).fontSize) }) }
      new MutationObserver(look).observe(document.body, { subtree: true, childList: true, attributes: true, characterData: true }); setInterval(look, 50)
      const states = (window.__states = []); let ls = ''
      setInterval(() => { const s = window.__sound; const v = s ? `${s.state()}|${s.backend()}|${s.muted()}|${s.available()}` : 'none'; if (v !== ls) { ls = v; states.push([Math.round(performance.now() - t0) / 1000, v]) } }, 100)
    })
    const T0 = Date.now()
    const snd = () => page.evaluate(() => { const s = window.__sound; return s ? { state: s.state(), backend: s.backend(), muted: s.muted(), log: s.log(), said: s.said() } : null })
    const p = at(960, 446)
    await page.mouse.move(p[0], p[1], { steps: 2 }); await sleep(300); await page.mouse.down(); await sleep(200); await page.mouse.up()
    const marks = { click1: (Date.now() - T0) / 1000 }
    if (waitReady) { while ((Date.now() - T0) / 1000 < secs) { const s = await snd(); if (s && s.state !== 'locked' && s.state !== 'loading') break; await sleep(1000) } marks.readyWait = (Date.now() - T0) / 1000 } else await sleep(2500)
    await page.mouse.down(); await sleep(1200); await page.mouse.up(); await sleep(300)
    marks.click2 = (Date.now() - T0) / 1000
    await page.mouse.move(...at(1700, 300), { steps: 2 })
    let seen = []
    while ((Date.now() - T0) / 1000 < secs) { seen = await page.evaluate(() => window.__seen); const s = await snd(); if (seen.length && seen[seen.length - 1].gone) break; if (!waitReady && s && s.state === 'ready' && (Date.now() - T0) / 1000 > marks.click2 + 150) break; await sleep(1000) }
    marks.end = (Date.now() - T0) / 1000
    await page.screenshot({ path: `${out}/b-${W}-${waitReady ? 'ready' : 'asis'}.png` })
    const fin = await snd(); const states = await page.evaluate(() => window.__states)
    console.log('ROW', JSON.stringify({ size: `${W}x${H}`, waitReady, marks, states, sound: fin, seen, net: net.map((n) => [(n[0] - T0) / 1000, n[1], n[2]]) }))
    await ctx.close()
  } catch (e) { console.log('FAIL', W, String(e).slice(0, 300)) }
}
await s0.close()
