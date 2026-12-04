const root = process.argv[2], out = process.argv[3], jobs = JSON.parse(process.argv[4])
import fs from 'node:fs'
const { openSession } = await import(`${root}/tools/lib/capture.mjs`)
fs.mkdirSync(out, { recursive: true })
const s0 = await openSession({ format: 'preview', assets: 'web', mode: 'live' })
const origin = new URL(s0.page.url()).origin
const browser = s0.browser
await s0.page.close()
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const open = async (W, H, format) => {
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 })
  const page = await ctx.newPage()
  await page.goto(`${origin}/index.html?mode=live${format ? '&format=' + format : ''}&assets=web`)
  await page.evaluate(() => window.showcase.ready)
  await page.evaluate(() => { const m = (window.__m = { frames: 0, stage: 0 }); let last = 0; const f = (t) => { if (last) { m.frames++; m.stage += Math.min(0.1, (t - last) / 1000) } last = t; requestAnimationFrame(f) }; requestAnimationFrame(f) })
  const meter = () => page.evaluate(() => ({ ...window.__m }))
  const wait = async (n) => { const f0 = (await meter()).frames; while ((await meter()).frames - f0 < n) await sleep(120) }
  const rects = () => page.evaluate(() => { const q = (x) => { const r = x.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom].map((v) => Math.round(v * 10) / 10) }; const root = document.querySelector('[data-step]'); const link = root.querySelector("a[href='?mode=film']"); const row = link.parentElement; const snd = row.querySelector('button'); const fs = (x) => parseFloat(getComputedStyle(x).fontSize); return { step: root.dataset.step, rowKind: root.dataset.row, row: q(row), sound: q(snd), link: q(link), type: fs(link), hitSound: document.elementFromPoint((q(snd)[0] + q(snd)[2]) / 2, (q(snd)[1] + q(snd)[3]) / 2 - 11) === snd || snd.contains(document.elementFromPoint((q(snd)[0] + q(snd)[2]) / 2, (q(snd)[1] + q(snd)[3]) / 2 - 11)), hitLink: link.contains(document.elementFromPoint((q(link)[0] + q(link)[2]) / 2, (q(link)[1] + q(link)[3]) / 2 + 11)) } })
  const cap = () => page.evaluate(() => { const e = document.querySelector('[data-line]'); if (!e || getComputedStyle(e).display === 'none') return null; const r = e.getBoundingClientRect(); return { line: e.dataset.line, words: e.textContent, y: e.dataset.y, box: [r.left, r.top, r.right, r.bottom].map((v) => Math.round(v * 10) / 10), pe: getComputedStyle(e).pointerEvents } })
  const c = await page.evaluate(() => { const r = document.querySelector('canvas').getBoundingClientRect(); return [r.left, r.top, r.width, r.height] })
  const at = (x, y) => [c[0] + (x / 1920) * c[2], c[1] + (y / 1080) * c[3]]
  const click = async (x, y) => { await page.mouse.move(x, y, { steps: 2 }); await sleep(200); await page.mouse.down(); await sleep(80); await page.mouse.up() }
  return { ctx, page, meter, wait, rects, cap, at, click, c }
}
const say = (o) => console.log('ROW', JSON.stringify(o))
for (const [kind, W, H, format, arg] of jobs) {
  try {
    const v = await open(W, H, format)
    await sleep(1200)
    if (kind === 'row') {
      const acc = await v.page.evaluate(() => { const b = [...document.querySelectorAll('button')].find((x) => /accept/i.test(x.className) && x.offsetParent !== null); if (!b) return null; const r = b.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2] })
      if (acc) { await v.click(acc[0], acc[1]); await sleep(600) }
      await v.page.mouse.move(...v.at(960, 300), { steps: 2 })
      let now = 0
      for (const s of arg) {
        await v.page.mouse.wheel(0, s - now); now = s
        await v.wait(5)
        await v.page.screenshot({ path: `${out}/row-${W}-${s}.png` })
        say({ kind, size: `${W}x${H}`, scroll: s, canvas: v.c, ...(await v.rects()) })
      }
    } else {
      await v.page.mouse.move(...v.at(960, 540), { steps: 2 })
      for (let i = 0; i < 12; i++) { await v.page.mouse.wheel(0, 360); await sleep(40) }
      await v.wait(5)
      await v.click(...v.at(958, 598))
      const t0 = Date.now(); const seen = {}; let shot = false; let press = null
      const btn = [...v.at(683, 864), ...v.at(1236, 931)], under = [...v.at(800, 953), ...v.at(1120, 964.6)]
      while (Date.now() - t0 < (arg ? 40000 : 30000)) {
        const k = await v.cap()
        if (k) {
          const id = `${k.line}|${k.words}`
          const oy = Math.min(k.box[3], btn[3]) - Math.max(k.box[1], btn[1]), uy = Math.min(k.box[3], under[3]) - Math.max(k.box[1], under[1])
          if (!seen[id]) seen[id] = { ...k, at: (Date.now() - t0) / 1000, overButtonPx: Math.round(oy * 10) / 10, overUnderPx: Math.round(uy * 10) / 10 }
          else { seen[id].last = k.box; seen[id].lastY = k.y }
          if (!shot && (Date.now() - t0) > 1500) { await v.page.screenshot({ path: `${out}/cap-${W}.png` }); shot = true }
          if (arg && !press && oy > 2) {
            const px = (Math.max(k.box[0], btn[0]) + Math.min(k.box[2], btn[2])) / 2, py = Math.max(k.box[1], btn[1]) + oy / 2
            const el = await v.page.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return e ? e.tagName + '.' + String(e.className).slice(0, 30) : null }, [px, py])
            const m0 = await v.meter()
            await v.click(px, py)
            press = { at: [px, py], element: el, caption: k.words, m0 }
          }
        }
        if (press && !press.result) { const st = (await v.rects().catch(() => null))?.step; if (st && st !== '0') { const m1 = await v.meter(); press.result = `${st} after ${m1.frames - press.m0.frames} frames, ${(m1.stage - press.m0.stage).toFixed(2)} s stage`; break } }
        await sleep(100)
      }
      if (press) delete press.m0
      say({ kind, size: `${W}x${H}`, button: btn.map((x) => Math.round(x * 10) / 10), under: under.map((x) => Math.round(x * 10) / 10), captions: Object.values(seen), press })
    }
    await v.ctx.close()
  } catch (e) { console.log('FAIL', kind, W, String(e).slice(0, 300)) }
}
await browser.close()
process.exit(0)
