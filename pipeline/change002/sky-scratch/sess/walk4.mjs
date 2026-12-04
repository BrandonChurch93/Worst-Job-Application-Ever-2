const R = '/tmp/g11wt/'
const { openSession } = await import(R + 'tools/lib/capture.mjs')
const s0 = await openSession({ format: 'preview', assets: 'web', mode: 'live' })
const origin = new URL(s0.page.url()).origin
await s0.page.close()
const W = 1280, H = 720
const capB = Number(process.argv[2] ?? 1100) * 1000
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const t0 = Date.now()
const sec = () => Math.round((Date.now() - t0) / 1000)
const say = (label, v) => console.log(String(sec()).padStart(4) + 's', label, v === undefined ? '' : JSON.stringify(v))
const ctx = await s0.browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 })
let page
const open = async (q) => {
  page = await ctx.newPage()
  page.on('pageerror', (e) => say('PAGE ERROR', String(e).slice(0, 200)))
  page.on('response', (r) => { if (r.status() >= 400) say('HTTP', r.status() + ' ' + r.url().slice(-60)) })
  await page.goto(`${origin}/index.html${q}`)
  await page.evaluate(() => window.showcase.ready)
}
const look = () => page.evaluate(() => {
  const box = (e) => { const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)] }
  const seen = (e) => e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden' && Number(getComputedStyle(e).opacity) > 0.05
  const controls = [...document.querySelectorAll('button, a, input')].filter(seen).map((b) => ({ name: (b.getAttribute('aria-label') || b.textContent || '').trim().slice(0, 40), pressed: b.getAttribute('aria-pressed'), value: b.tagName === 'INPUT' ? b.value : undefined, box: box(b) }))
  const c = document.querySelector('[data-narrator-caption]')
  const cap = c && getComputedStyle(c).display !== 'none' && c.textContent ? { line: c.dataset.line, words: c.textContent, y: c.dataset.y, box: box(c) } : null
  return { q: location.search, controls, cap }
})
let n = 0
const shot = async (tag) => { const f = `/tmp/sess/W/p18-1280-${String(n++).padStart(2, '0')}-${tag}-at${sec()}s.png`; try { await page.screenshot({ path: f, timeout: 90000 }); say('picture', f.split('/').pop()) } catch (e) { say('PICTURE FAILED', String(e).slice(0, 120)) } return f }
const mid = (b) => [(b.box[0] + b.box[2]) / 2, (b.box[1] + b.box[3]) / 2]
const press = async (v, re) => { const c = v.controls.find((x) => re.test(x.name)); if (!c) { say('NO CONTROL ' + re, v.controls.map((x) => x.name)); return false } await page.mouse.move(...mid(c)); await sleep(300); await page.mouse.down(); await sleep(80); await page.mouse.up(); return true }
const seenCaps = new Set()
const noteCap = (v) => { if (v.cap) { const k = v.cap.line + '|' + v.cap.words; if (!seenCaps.has(k)) { seenCaps.add(k); say('CAPTION', v.cap); return true } } return false }
try {
  // Part A: the film link and the way back, from the careers page.
  await open('')
  await sleep(3000)
  let v = await look()
  say('A careers, controls', v.controls)
  await press(v, /^Accept$/)
  await sleep(2000)
  v = await look()
  await press(v, /film/i)
  for (let i = 0; i < 8; i++) { await sleep(4000); v = await look(); noteCap(v); if (i === 0 || i === 7) say('A film mode look', { q: v.q, controls: v.controls, cap: v.cap }) }
  await shot('film-mode')
  const pos1 = v.controls.find((c) => /position/i.test(c.name))?.value
  await sleep(6000)
  v = await look(); noteCap(v)
  say('A film position moved', { before: pos1, after: v.controls.find((c) => /position/i.test(c.name))?.value })
  await press(v, /back to the application/i)
  for (let i = 0; i < 6; i++) { await sleep(4000); v = await look(); noteCap(v); if (i === 0 || i === 5) say('A after Back to the application', { q: v.q, controls: v.controls, cap: v.cap }) }
  await shot('after-back')
  // The site after the way back takes a press on Apply for a Job.
  const kb = await page.evaluate(() => { const k = document.querySelector('canvas').getBoundingClientRect(); return [k.left, k.top, k.width, k.height] })
  await page.mouse.move(kb[0] + kb[2] * 0.5, kb[1] + kb[3] * 0.46); await sleep(500)
  await page.mouse.move(kb[0] + kb[2] * 0.5, kb[1] + kb[3] * (600 / 1080)); await sleep(500); await page.mouse.down(); await sleep(80); await page.mouse.up()
  const endA = Date.now() + 240000
  let onStep = false
  while (Date.now() < endA && !onStep) { await sleep(3000); v = await look(); noteCap(v); const s = v.controls.find((c) => c.name === 'Sound'); onStep = !!s && s.box[1] < 100 }
  say('A after the way back, Apply for a Job pressed, step 1 reached', onStep)
  await shot('after-back-apply')
  await page.close()
  // Part B: step 5 and the turn back on the real clock.
  await open('?step=5')
  await sleep(2000)
  v = await look()
  say('B step 5, controls', v.controls)
  await press(v, /^Accept$/)
  const endB = Date.now() + capB
  let pressed = false, back = false, last = Date.now(), tick = 0
  while (Date.now() < endB && !back) {
    await sleep(1000)
    v = await look()
    if (noteCap(v) && /#0$/.test(v.cap.line)) await shot('cap-' + v.cap.line.replace(/^line\./, '').replace('#', '-'))
    const s = v.controls.find((c) => c.name === 'Sound')
    if (s && s.box[1] > 300) { back = true; break }
    if (!pressed && tick++ % 5 === 0) {
      const px = await page.evaluate(() => { const k = document.querySelector('canvas'); const g = document.createElement('canvas'); g.width = 8; g.height = 8; const c2 = g.getContext('2d'); try { c2.drawImage(k, k.width * 945 / 1920 - 4, k.height * 949 / 1080 - 4, 8, 8, 0, 0, 8, 8); return [...c2.getImageData(4, 4, 1, 1).data] } catch (e) { return String(e) } })
      if (Array.isArray(px) && px[0] > 150 && px[1] < 130 && px[2] < 90 && px[0] - px[2] > 90) {
        say('B Accept Rejection seen in the picture, pixel', px)
        await shot('accept-rejection')
        await page.mouse.move(945 / 1920 * W, 900 / 1080 * H); await sleep(400); await page.mouse.move(945 / 1920 * W, 949 / 1080 * H); await sleep(400); await page.mouse.down(); await sleep(80); await page.mouse.up()
        say('B pressed Accept Rejection with the mouse')
        pressed = true
      } else if (tick % 30 === 1) say('B pixel at the button place', px)
    }
    if (Date.now() - last > 120000) { last = Date.now(); await shot('b-wait') }
  }
  say('B careers page back', back)
  await shot('b-end')
  if (back) { await sleep(8000); v = await look(); noteCap(v); say('B look 8 s after', { controls: v.controls, cap: v.cap }); await shot('b-end-8s') }
} catch (e) { say('FAILED', String(e).slice(0, 300)) } finally {
  say('captions seen', [...seenCaps])
  await ctx.close(); await s0.close?.()
  process.exit(0)
}
