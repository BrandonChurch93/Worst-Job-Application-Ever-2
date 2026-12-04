import fs from 'node:fs'
import { openSession } from '/tmp/wt-trial/tools/lib/capture.mjs'
const out = '/tmp/sess/F'
const only = process.argv[2] ? JSON.parse(process.argv[2]) : null
const SIZES = { hd: [1920, 1080], preview: [960, 540] }
const BOX = { top: [1646, 20, 207, 52, 0], headline: [685, 568, 550, 78, 0], foot: [683, 5150, 553, 67, 4286], beside: [683, 5150, 553, 67, 4286], circle: [683, 5150, 553, 67, 4286] }
const s0 = await openSession({ format: 'preview', assets: 'web', mode: 'live' })
const origin = new URL(s0.page.url()).origin
const browser = s0.browser
await s0.page.close()
const rows = []
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const LIST = only ?? []
for (const tag of LIST) {
  const [format, sound, button] = tag.split('-')
  const plain = button === 'beside' || button === 'circle'
  const [W, H] = SIZES[format]
  const k = W / 1920
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 })
  const page = await ctx.newPage()
  const errs = []
  page.on('pageerror', (e) => errs.push(String(e).slice(0, 120)))
  await page.goto(`${origin}/index.html?mode=live&format=${format}&assets=web`)
  await page.evaluate(() => window.showcase.ready)
  await page.evaluate(() => { const m = (window.__m = { frames: 0, stage: 0 }); let last = 0; const f = (t) => { if (last) { m.frames++; m.stage += Math.min(0.1, (t - last) / 1000) } last = t; requestAnimationFrame(f) }; requestAnimationFrame(f) })
  const meter = () => page.evaluate(() => ({ ...window.__m }))
  const step = () => page.evaluate(() => document.querySelector('[data-step]')?.dataset.step ?? 'none')
  const row = { tag, format, sound, button }
  await sleep(2000)
  const notice = await page.evaluate(() => { const b = [...document.querySelectorAll('button')].map((x) => { const r = x.getBoundingClientRect(); return { cls: x.className, hid: x.offsetParent === null, r: [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)], label: x.getAttribute('aria-label') ?? x.textContent } }); return b })
  row.buttons = notice.filter((b) => !b.hid).map((b) => `${String(b.label).slice(0, 18)}@${b.r.join(',')}`)
  if (sound === 'accepted') {
    const acc = notice.find((b) => !b.hid && /accept/i.test(b.cls + ' ' + b.label))
    row.accept = acc ? acc.r : 'not found'
    if (acc) {
      const ax = acc.r[0] + acc.r[2] / 2, ay = acc.r[1] + acc.r[3] / 2
      await page.mouse.move(ax, ay, { steps: 2 })
      await page.mouse.down(); await sleep(60); await page.mouse.up()
      await sleep(800)
      row.acceptLeft = await page.evaluate(() => [...document.querySelectorAll('button')].filter((x) => /accept/i.test(x.className) && x.offsetParent !== null).length === 0)
    }
  }
  const [bx, by, bw, bh, sc] = BOX[button]
  if (sc) {
    await page.mouse.move(W / 2, H / 2, { steps: 2 })
    for (let i = 0; i < 12; i++) { await page.mouse.wheel(0, 360); await sleep(40) }
    row.wheel = '12 x 360'
    await sleep(1500)
  }
  const box = [bx * k, (by - sc) * k, (bx + bw) * k, (by + bh - sc) * k].map((v) => Math.round(v * 10) / 10)
  let px = (bx + bw / 2) * k, py = (by + bh / 2 - sc) * k
  if (button === 'beside') { px = 958 * k; py = 598 * k }
  if (button === 'circle') { px = 958 * k; py = 294 * k }
  row.box = box
  row.press = [Math.round(px * 10) / 10, Math.round(py * 10) / 10]
  await page.mouse.move(px, py, { steps: 3 })
  await sleep(1200)
  row.before = await step()
  await page.screenshot({ path: `${out}/${tag}-before.png` })
  const tries = []
  for (let n = 0; n < (plain ? 1 : 2); n++) {
    const t0 = Date.now()
    const m0 = await meter()
    await page.mouse.down(); await sleep(80); await page.mouse.up()
    let got = null
    while ((await meter()).frames - m0.frames < (plain ? 30 : 45)) {
      const v = await step()
      if (v !== row.before) { const m1 = await meter(); got = { v, sec: (Date.now() - t0) / 1000, frames: m1.frames - m0.frames, stage: m1.stage - m0.stage }; break }
      await sleep(50)
    }
    tries.push(got ? `${got.v} in ${got.sec.toFixed(2)} s wall, ${got.frames} frames, ${got.stage.toFixed(2)} s stage` : `stayed ${((Date.now() - t0) / 1000).toFixed(0)} s wall, ${(await meter()).frames - m0.frames} frames`)
    if (n === 0) await page.screenshot({ path: `${out}/${tag}-after.png` })
    if (got) break
  }
  row.tries = tries
  row.after = await step()
  await sleep(1500)
  await page.screenshot({ path: `${out}/${tag}-after2.png` })
  row.errs = errs
  rows.push(row)
  console.log('ROW', JSON.stringify(row))
  await ctx.close()
}

await browser.close()
process.exit(0)
