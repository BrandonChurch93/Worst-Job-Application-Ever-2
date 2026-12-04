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
const shot = async (tag) => { const f = `/tmp/sess/W/p18-1280-C-${String(n++).padStart(2, '0')}-${tag}-at${sec()}s.png`; try { await page.screenshot({ path: f, timeout: 90000 }); say('picture', f.split('/').pop()) } catch (e) { say('PICTURE FAILED', String(e).slice(0, 120)) } return f }
const mid = (b) => [(b.box[0] + b.box[2]) / 2, (b.box[1] + b.box[3]) / 2]
const press = async (v, re) => { const c = v.controls.find((x) => re.test(x.name)); if (!c) { say('NO CONTROL ' + re, v.controls.map((x) => x.name)); return false } await page.mouse.move(...mid(c)); await sleep(300); await page.mouse.down(); await sleep(80); await page.mouse.up(); return true }
const seenCaps = new Set()
const noteCap = (v) => { if (v.cap) { const k = v.cap.line + '|' + v.cap.words; if (!seenCaps.has(k)) { seenCaps.add(k); say('CAPTION', v.cap); return true } } return false }
try {
  let v
  // Part B: step 5 and the turn back on the real clock.
  await open('')
  await sleep(3000)
  v = await look()
  await press(v, /^Accept$/)
  say('C Accept pressed on the sound notice')
  await sleep(1500)
  await page.mouse.move(640, 330); await sleep(500); await page.mouse.move(640, 400); await sleep(500); await page.mouse.down(); await sleep(80); await page.mouse.up()
  say('C Apply for a Job pressed')
  for (let step = 1; step <= 4; step++) {
    const end = Date.now() + 700000
    let got = false
    while (Date.now() < end && !got) { await sleep(1000); v = await look(); noteCap(v); got = v.controls.some((c) => /skip/i.test(c.name)) }
    if (!got) { say('C NO SKIP CONTROL on step ' + step); await shot('noskip'); throw new Error('no skip control') }
    await press(v, /skip/i)
    say('C skip pressed on step ' + step)
    const end2 = Date.now() + 240000
    while (Date.now() < end2 && got) { await sleep(1000); v = await look(); noteCap(v); got = v.controls.some((c) => /skip/i.test(c.name)) }
  }
  say('C on step 5')
  const endB = Date.now() + capB
  let pressed = false, back = false, last = Date.now(), tick = 0
  while (Date.now() < endB && !back) {
    await sleep(1000)
    v = await look()
    if (noteCap(v) && /#0$/.test(v.cap.line)) await shot('cap-' + v.cap.line.replace(/^line\./, '').replace('#', '-'))
    const s = v.controls.find((c) => c.name === 'Sound')
    if (s && s.box[1] > 300) { back = true; break }
    if (!pressed && tick++ % 5 === 0) {
      const px = await (async () => { try { const buf = await page.screenshot({ clip: { x: 945 / 1920 * W - 2, y: 949 / 1080 * H - 2, width: 4, height: 4 }, timeout: 60000 }); return await page.evaluate(async (u) => { const im = new Image(); im.src = u; await im.decode(); const g = document.createElement('canvas'); g.width = 4; g.height = 4; const c2 = g.getContext('2d'); c2.drawImage(im, 0, 0); return [...c2.getImageData(2, 2, 1, 1).data] }, 'data:image/png;base64,' + buf.toString('base64')) } catch (e) { return String(e).slice(0, 80) } })()
      if (Array.isArray(px) && px[0] > 150 && px[1] < 130 && px[2] < 90 && px[0] - px[2] > 90) {
        say('C Accept Rejection seen in the picture, pixel', px)
        await shot('accept-rejection')
        await page.mouse.move(945 / 1920 * W, 900 / 1080 * H); await sleep(400); await page.mouse.move(945 / 1920 * W, 949 / 1080 * H); await sleep(400); await page.mouse.down(); await sleep(80); await page.mouse.up()
        say('C pressed Accept Rejection with the mouse')
        pressed = true
      } else if (tick % 30 === 1) say('C pixel at the button place', px)
    }
    if (Date.now() - last > 120000) { last = Date.now(); await shot('b-wait') }
  }
  say('C careers page back', back)
  await shot('b-end')
  if (back) { await sleep(8000); v = await look(); noteCap(v); say('C look 8 s after', { controls: v.controls, cap: v.cap }); await shot('b-end-8s') }
} catch (e) { say('FAILED', String(e).slice(0, 300)) } finally {
  say('captions seen', [...seenCaps])
  await ctx.close(); await s0.close?.()
  process.exit(0)
}
