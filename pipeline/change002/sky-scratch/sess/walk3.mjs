const R = '/tmp/g11wt/'
const { openSession } = await import(R + 'tools/lib/capture.mjs')
const s0 = await openSession({ format: 'preview', assets: 'web', mode: 'live' })
const origin = new URL(s0.page.url()).origin
await s0.page.close()
const [sizeArg, query = '', plan = 'full', budgetArg = '900'] = process.argv.slice(2)
const [W, H] = sizeArg.split('x').map(Number)
const budget = Number(budgetArg) * 1000
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const t0 = Date.now()
const at = () => ((Date.now() - t0) / 1000).toFixed(0).padStart(4) + 's'
const name = `${W}x${H}${query ? '-' + query.replace(/[^a-z0-9]/gi, '') : ''}`
const ctx = await s0.browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 })
const page = await ctx.newPage()
page.on('pageerror', (e) => console.log(at(), 'PAGE ERROR', String(e).slice(0, 200)))
page.on('response', (r) => { if (r.status() >= 400) console.log(at(), 'HTTP', r.status(), r.url().slice(-60)) })
page.on('console', (m) => { if (m.type() === 'error') console.log(at(), 'CONSOLE', m.text().slice(0, 160)) })
const look = () => page.evaluate(() => {
  const box = (e) => { const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)] }
  const seen = (e) => e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden' && Number(getComputedStyle(e).opacity) > 0.05
  const controls = [...document.querySelectorAll('button, a')].filter(seen).map((b) => ({ name: (b.getAttribute('aria-label') || b.textContent || '').trim().slice(0, 30), pressed: b.getAttribute('aria-pressed'), box: box(b) }))
  const c = document.querySelector('[data-narrator-caption]')
  const cap = c && getComputedStyle(c).display !== 'none' && c.textContent ? { line: c.dataset.line, words: c.textContent, y: c.dataset.y, box: box(c) } : null
  const bar = [...document.querySelectorAll('p')].filter(seen).map((p) => ({ words: p.textContent.trim().slice(0, 60), box: box(p) }))
  const k = document.querySelector('canvas').getBoundingClientRect()
  return { controls, cap, bar, canvas: [Math.round(k.left), Math.round(k.top), Math.round(k.width), Math.round(k.height)] }
})
let shots = 0
const shot = async (tag) => { const f = `/tmp/sess/W/live-${name}-${String(shots++).padStart(2, '0')}-${tag}.png`; await page.screenshot({ path: f }); return f }
const say = (label, v) => console.log(at(), name, label, JSON.stringify(v))
const client = (v, x, y) => [v.canvas[0] + (x / 1920) * v.canvas[2], v.canvas[1] + (y / 1080) * v.canvas[3]]
const find = (v, re) => v.controls.find((c) => re.test(c.name))
const mid = (b) => [(b.box[0] + b.box[2]) / 2, (b.box[1] + b.box[3]) / 2]
const lines = new Map()
// Waits until ok(view) or the wall budget ends; notes every new caption phrase on the way and pictures the first phrase of each line.
const until = async (label, ok, ms) => {
  const end = Date.now() + ms
  let v = await look()
  while (Date.now() < end) {
    v = await look()
    if (v.cap) {
      const key = `${v.cap.line}|${v.cap.words}`
      if (!lines.has(key)) {
        const first = ![...lines.keys()].some((k) => k.startsWith(v.cap.line + '|'))
        lines.set(key, v.cap)
        say('CAPTION', v.cap)
        if (first) await shot('cap-' + String(v.cap.line).replace(/^line\./, ''))
      }
    }
    if (ok(v)) { say(label + ' reached', {}); return v }
    await sleep(250)
  }
  say(label + ' NOT REACHED in ' + ms / 1000 + ' s of wall time', {})
  return null
}
try {
  await page.goto(`${origin}/index.html${query ? '?' + query : ''}`)
  await page.evaluate(() => window.showcase.ready)
  await sleep(4000)
  const rate = await page.evaluate(() => new Promise((done) => { let n = 0; const t = performance.now(); const f = () => { n++; if (performance.now() - t > 6000) done(n / 6); else requestAnimationFrame(f) }; requestAnimationFrame(f) }))
  say('animation frames a second', rate.toFixed(2))
  let v = await look()
  say('first look', v)
  await shot('first')
  const accept = v.controls.find((c) => v.bar.some((p) => c.box[1] >= p.box[1] - 80 && c.box[3] <= p.box[3] + 80) && !c.pressed) ?? null
  const sound = v.controls.find((c) => c.pressed !== null)
  say('sound bar', { bar: v.bar, accept, sound })
  if (plan !== 'nosound') {
    if (accept) { await page.mouse.click(...mid(accept)) } else { await page.mouse.click(...client(v, 300, 700)) }
    v = await until('first caption', (x) => x.cap !== null, budget)
    if (v) { say('with the first caption', v) }
    v = await look()
    const s1 = v.controls.find((c) => c.pressed !== null)
    if (s1) {
      await page.mouse.click(...mid(s1)); await sleep(1500)
      const off = await look(); say('sound control after one press', { control: off.controls.find((c) => c.name === s1.name), cap: off.cap })
      await shot('sound-off')
      await page.mouse.click(...mid(s1)); await sleep(1500)
      const on = await look(); say('sound control after two presses', { control: on.controls.find((c) => c.name === s1.name) })
    } else say('NO SOUND CONTROL FOUND', v.controls)
  }
  if (plan === 'careers') throw new Error('done')
  if (plan === 'watch') { v = await until('watch: caption of line 9', (x) => x.cap !== null && /decision\.reset/.test(x.cap.line), budget); await sleep(8000); await shot('end'); say('end', await look()); throw new Error('done') }
  if (!/step=/.test(query)) {
    v = await look()
    await page.mouse.move(...client(v, 960, 500)); await sleep(500)
    await page.mouse.click(...client(v, 960, 600))
    say('pressed the picture at page (960, 600), Apply for a Job', {})
  }
  const order = /step=(\d)/.test(query) ? Number(query.match(/step=(\d)/)[1]) : 1
  for (let step = order; step <= 5; step++) {
    if (step === 5) {
      v = await until('step 5: caption of line 9', (x) => x.cap !== null && /decision\.reset/.test(x.cap.line), budget * 2)
      await sleep(8000)
      await shot('end')
      say('end', await look())
      break
    }
    v = await until(`step ${step}: skip control`, (x) => x.controls.some((c) => /skip/i.test(c.name)), budget)
    if (!v) { await shot(`step${step}-noskip`); say('look', await look()); break }
    await shot(`step${step}-skip`)
    const skip = v.controls.find((c) => /skip/i.test(c.name))
    say(`step ${step}: controls`, v.controls)
    await page.mouse.click(...mid(skip))
    const gone = await until(`step ${step}: skip control gone after the press`, (x) => !x.controls.some((c) => /skip/i.test(c.name)), 120000)
    if (!gone) { await shot(`step${step}-skipstays`); break }
  }
} catch (e) { if (String(e.message) !== 'done') console.log(at(), 'FAILED', String(e).slice(0, 300)) } finally {
  say('captions seen', [...lines.keys()])
  await ctx.close(); await s0.close()
}
