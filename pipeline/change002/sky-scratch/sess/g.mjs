import { openSession } from '/home/user/workspace/wjae/tools/lib/capture.mjs'
const out = '/tmp/sess/G'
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
  const wait = async (n) => { const f0 = (await meter()).frames; while ((await meter()).frames - f0 < n) await sleep(150) }
  const rects = () => page.evaluate(() => { const q = (x) => { const r = x.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom].map((v) => Math.round(v * 10) / 10) }; const root = document.querySelector('[data-step]'); const link = root.querySelector("a[href='?mode=film']"); const row = link.parentElement; const snd = row.querySelector('button'); const c = document.querySelector('canvas'); return { step: root.dataset.step, mode: root.dataset.mode, rowKind: root.dataset.row, foot: root.style.getPropertyValue('--foot'), canvas: q(c), row: q(row), sound: q(snd), link: q(link), soundLabel: snd.getAttribute('aria-label'), soundPressed: snd.getAttribute('aria-pressed'), search: location.search } })
  const c = await page.evaluate(() => { const r = document.querySelector('canvas').getBoundingClientRect(); return [r.left, r.top, r.width, r.height] })
  const at = (x, y) => [c[0] + (x / 1920) * c[2], c[1] + (y / 1080) * c[3]]
  const click = async (x, y) => { await page.mouse.move(x, y, { steps: 2 }); await sleep(300); await page.mouse.down(); await sleep(80); await page.mouse.up() }
  const toFoot = async () => { await page.mouse.move(...at(960, 540), { steps: 2 }); for (let i = 0; i < 12; i++) { await page.mouse.wheel(0, 360); await sleep(40) } await wait(8) }
  return { ctx, page, meter, wait, rects, at, click, toFoot }
}
const row = (o) => console.log('ROW', JSON.stringify(o))
const corner = async (W, H, format, press) => {
  const v = await open(W, H, format)
  await sleep(1500)
  const top = await v.rects()
  await v.toFoot()
  await v.click(...v.at(958, 598))
  await v.wait(8)
  const foot = await v.rects()
  await v.page.screenshot({ path: `${out}/foot-${W}x${H}.png` })
  const o = { what: 'corner', size: `${W}x${H}`, top, foot }
  if (press) {
    await v.click((foot.sound[0] + foot.sound[2]) / 2, (foot.sound[1] + foot.sound[3]) / 2)
    await v.wait(4)
    const a = await v.rects()
    o.sound = { at: [(foot.sound[0] + foot.sound[2]) / 2, (foot.sound[1] + foot.sound[3]) / 2], before: [foot.soundLabel, foot.soundPressed], after: [a.soundLabel, a.soundPressed] }
    await v.click((a.link[0] + a.link[2]) / 2, (a.link[1] + a.link[3]) / 2)
    await v.wait(4)
    const b = await v.page.evaluate(() => ({ mode: document.querySelector('[data-mode]')?.dataset.mode, search: location.search }))
    o.link = { at: [(a.link[0] + a.link[2]) / 2, (a.link[1] + a.link[3]) / 2], before: [a.mode, a.search], after: [b.mode, b.search] }
  }
  row(o)
  await v.ctx.close()
}
const apply = async (W, H, format, accept) => {
  const v = await open(W, H, format)
  await sleep(1500)
  const o = { what: 'apply foot', size: `${W}x${H}`, accept }
  if (accept) {
    const acc = await v.page.evaluate(() => { const b = [...document.querySelectorAll('button')].find((x) => /accept/i.test(x.className) && x.offsetParent !== null); if (!b) return null; const r = b.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2] })
    o.acceptAt = acc
    if (acc) { await v.click(acc[0], acc[1]); await sleep(800) }
  }
  await v.toFoot()
  const p = v.at(959.5, 5183.5 - 4286)
  o.press = p
  o.rowBefore = (await v.rects()).row
  await v.page.mouse.move(p[0], p[1], { steps: 3 })
  await sleep(1000)
  const m0 = await v.meter()
  await v.page.mouse.down(); await sleep(80); await v.page.mouse.up()
  let got = null
  while ((await v.meter()).frames - m0.frames < 45) { const s = (await v.rects()).step; if (s !== '0') { const m1 = await v.meter(); got = `${s} after ${m1.frames - m0.frames} frames, ${(m1.stage - m0.stage).toFixed(2)} s stage`; break } await sleep(50) }
  o.result = got ?? 'stayed 0 for 45 frames'
  row(o)
  await v.ctx.close()
}
for (const job of JSON.parse(process.argv[2])) {
  const [kind, W, H, format, flag] = job
  try { if (kind === 'corner') await corner(W, H, format, flag); else await apply(W, H, format, flag) } catch (e) { console.log('FAIL', JSON.stringify(job), String(e).slice(0, 300)) }
}
await browser.close()
process.exit(0)
