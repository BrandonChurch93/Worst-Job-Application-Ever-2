const root = process.argv[2], out = process.argv[3], jobs = JSON.parse(process.argv[4])
import fs from 'node:fs'
const { openSession } = await import(`${root}/tools/lib/capture.mjs`)
fs.mkdirSync(out, { recursive: true })
const s0 = await openSession({ format: 'preview', assets: 'web', mode: 'live' })
const origin = new URL(s0.page.url()).origin
const browser = s0.browser
await s0.page.close()
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
for (const [W, H, dsf, kind, tag, secs, mx, my] of jobs) {
  try {
    const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: dsf || 1 })
    const page = await ctx.newPage()
    const errs = []
    page.on('pageerror', (e) => errs.push('ERR ' + String(e).slice(0, 300)))
    page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ' ' + m.text().slice(0, 300)) })
    await page.goto(`${origin}/index.html?mode=live&assets=web&step=1`)
    await page.evaluate(() => window.showcase.ready)
    await sleep(1500)
    const c = await page.evaluate(() => { const e = document.querySelector('canvas'); const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height, e.width, e.height] })
    const at = (x, y) => [c[0] + (x / 1920) * c[2], c[1] + (y / 1080) * c[3]]
    await page.evaluate(() => {
      const fr = (window.__frames = [])
      const loop = () => { const e = document.querySelector('[data-line]'); const on = !!(e && getComputedStyle(e).display !== 'none' && e.textContent); const o = document.querySelector('[data-caption-hole]')
        fr.push([Math.round(performance.now() * 10) / 10, on ? e.textContent : '', o && o.style.display !== 'none' ? 1 : 0, window.__hold ? 1 : 0]); requestAnimationFrame(loop) }
      requestAnimationFrame(loop)
      const a = window.__app
      const t = (window.__t = { sample: 0, samples: 0, show: 0, shows: 0, held: { sample: 0, samples: 0, show: 0, shows: 0, passes0: 0 } })
      if (a && a.hole) {
        const h = a.hole, s = h.sample.bind(h), w = h.show.bind(h)
        const px = new Uint8Array(4)
        const sync = () => { const g = a.engine.renderer.getContext(); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px) }
        t.calls = []
        h.sample = (...x) => { const p = h.passes; sync(); const t0 = performance.now(); s(...x); sync(); const d = performance.now() - t0; if (h.passes > p) { t.sample += d; t.samples++; t.calls.push(['s', Math.round(d * 10) / 10, x[0].samplesDone]) } else { t.idle = (t.idle || 0) + d; t.idles = (t.idles || 0) + 1 } }
        h.show = (...x) => { sync(); const t0 = performance.now(); w(...x); const d = performance.now() - t0; t.show += d; t.shows++; t.calls.push(['w', Math.round(d * 10) / 10]) }
      }
    })
    const T0 = Date.now()
    const p = at(960, 446), k = (dsf || 1) >= 1 ? 3 : 1
    const press = async (hold) => { await page.mouse.move(p[0], p[1], { steps: 2 }); await sleep(300 * k); await page.mouse.down(); await sleep(hold * k); await page.mouse.up(); await sleep(3000 * k); await page.mouse.move(...at(mx, my), { steps: 3 }) }
    await press(300)
    if (kind === 'real' && secs[1]) {
      await page.evaluate(() => { window.__hold = { x: 855.2, y: 582, width: 209.6, height: 62 }; window.__setPanel(window.__hold) })
      await sleep(secs[1] * 1000)
    }
    await press(2500)
    let pressed = Date.now(), presses = 2
    const made = () => page.evaluate(() => !!document.querySelector('[data-narrator-caption]'))
    const shots = []
    const clip = (() => { const a = at(700, 500), b = at(1220, 760); return { x: a[0], y: a[1], width: b[0] - a[0], height: b[1] - a[1] } })()
    const state = () => page.evaluate(() => { const e = document.querySelector('[data-line]'); const o = document.querySelector('[data-caption-hole]'); const r = e ? e.getBoundingClientRect() : null; const q = o ? o.getBoundingClientRect() : null; const a = window.__app; const cv = document.querySelector('canvas')
      return { on: !!(e && getComputedStyle(e).display !== 'none' && e.textContent), words: e ? e.textContent : '', box: r ? [r.left, r.top, r.right, r.bottom] : null, over: o ? { shown: o.style.display, box: [q.left, q.top, q.right, q.bottom], w: o.width, h: o.height, aria: o.getAttribute('aria-hidden'), z: o.style.zIndex } : null, passes: a && a.hole ? a.hole.passes : -1, t: window.__t, cw: cv.width, ew: a && a.engine ? a.engine.width : -1, now: performance.now() } })
    if (kind === 'held') {
      const w0 = Date.now(); while (!(await made()) && Date.now() - w0 < secs[0] * 1000) await sleep(1000)
      await sleep(8000)
      const s1 = await state()
      await page.evaluate((solo) => { window.__solo = solo }, !!secs[2])
      for (let r = 0; r < 3; r++) {
        await sleep(secs[1] * 1000)
        await page.evaluate(() => { window.__hold = { x: 855.2, y: 582, width: 209.6, height: 62 }; window.__setPanel && window.__setPanel(window.__hold) })
        await sleep(secs[1] * 1000)
        if (r < 2) await page.evaluate(() => { window.__hold = null; window.__setPanel && window.__setPanel(null) })
      }
      const sm = await state()
      if ((dsf || 1) < 1) await page.screenshot({ path: `${out}/${tag}-held.png`, clip })
      await page.evaluate(() => { window.__hold = null; window.__setPanel && window.__setPanel(null) })
      await sleep(secs[1] * 500)
      const s2 = await state()
      if ((dsf || 1) < 1) await page.screenshot({ path: `${out}/${tag}-held.png`, clip })
      shots.push({ before: s1, mid: sm, after: s2 })
    } else {
      await page.evaluate(() => {
        const raf = window.requestAnimationFrame.bind(window)
        window.__keptBack = []
        window.requestAnimationFrame = (cb) => (window.__freeze ? (window.__keptBack.push(cb), 0) : raf(cb))
        const h = window.__app.hole, w = h.show
        h.show = (...x) => { w(...x); const e = document.querySelector('[data-line]'); const o = document.querySelector('[data-caption-hole]'); if (!window.__freeze && e && e.textContent && getComputedStyle(e).display !== 'none' && o && o.style.display === 'block') { window.__freeze = true; window.__frozenAt = performance.now(); const r = e.getBoundingClientRect(), q = o.getBoundingClientRect(); window.__frozenState = { words: e.textContent, box: [r.left, r.top, r.right, r.bottom], over: [q.left, q.top, q.right, q.bottom], passes: h.passes } } }
      })
      let jig = 0
      while ((Date.now() - T0) / 1000 < secs[0]) {
        if (await page.evaluate(() => !!window.__freeze)) break
        jig++
        await page.mouse.move(...at(mx + (jig % 2), my))
        await sleep(400)
      }
      await sleep(4000)
      const s = await state()
      await page.screenshot({ path: `${out}/${tag}-frozen.png`, clip })
      await page.screenshot({ path: `${out}/${tag}-frozen-whole.png` })
      const s2 = await state()
      shots.push({ s, s2, frozen: await page.evaluate(() => [window.__freeze, window.__frozenAt, window.__keptBack.length, window.__frozenState]) })
      await sleep(3000)
    }
    const fin = await state()
    const frames = await page.evaluate(() => window.__frames)
    const log = await page.evaluate(() => { const s = window.__sound; const e = document.querySelector('[data-narrator-caption]'); return s ? { state: s.state(), now: s.said().now, log: s.log(), cap: e ? e.dataset.log || '' : 'no element' } : null })
    fs.writeFileSync(`${out}/${tag}.json`, JSON.stringify({ tag, errs, canvas: c, presses, shots, fin, frames, log }))
    console.log('ROW', tag, JSON.stringify({ errs, canvas: c, shots: shots.length, fin: { ...fin, t: fin.t }, log }).slice(0, 1500))
    await ctx.close()
  } catch (e) { console.log('FAIL', tag, String(e).slice(0, 400)) }
}
await s0.close()
