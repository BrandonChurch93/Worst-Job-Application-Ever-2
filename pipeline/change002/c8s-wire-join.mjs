// The joins of the boss video on the site built with the switch ON (the source stays OFF): the join in after the visitor's tick, and the hand-back.
//   node pipeline/change002/c8s-wire-join.mjs [--way stand|live] [--only 1920x1080,390x844] [--part in|back|both|walk] [--skip] [--keep]
// --part walk: the site at the real clock with the keen bot, from the tick through the video to step 5 (--skip: the skip link is pressed 1.5 s into the video).
// The site is built into out/work/c8s-wire/dist-<way> with LIVE.bossFilm turned on by a plugin of this run; nothing in src/ is changed. --keep uses the build already there.
// Pictures are screenshots of the page as the browser composites it. Differences are per channel out of 255; the picture of a difference is times 8.
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'
import { build } from 'vite'
import { args, at, writeJson } from '../../tools/lib/paths.mjs'
import { launch } from '../../tools/lib/browser.mjs'
import { serve } from '../../tools/lib/serve.mjs'

const a = args()
const way = a.way === 'live' ? 'live' : 'stand'
const part = typeof a.part === 'string' ? a.part : 'both'
const out = at('out', 'work', 'c8s-wire', `join-${way}`)
const dist = at('out', 'work', 'c8s-wire', `dist-${way}`)
fs.mkdirSync(out, { recursive: true })
const SIZES = [[1920, 1080], [390, 844]].map(([w, h]) => ({ w, h, id: `${w}x${h}` })).filter((s) => !a.only || String(a.only).split(',').includes(s.id))
const QUERY = 'mode=live&step=4&bot=keen&seed=1&video=trace&clock=steps&quality=high'

if (!a.keep || !fs.existsSync(path.join(dist, 'index.html'))) {
  const flip = {
    name: 'c8s-wire-switch-on',
    enforce: 'pre',
    transform(code, id) {
      if (!id.replace(/\\/g, '/').endsWith('src/pages/step4/video/table.ts')) return null
      const next = code.replace('bossFilm: false', 'bossFilm: true').replace(/handBack: '(live|stand)'/, `handBack: '${way}'`)
      if (next === code && way === 'stand' && !code.includes("handBack: 'stand'")) throw new Error('The switch was not found in the table')
      if (!next.includes('bossFilm: true')) throw new Error('The switch was not found in the table')
      return next
    }
  }
  await build({ configFile: at('vite.config.ts'), logLevel: 'warn', plugins: [flip], build: { outDir: dist, emptyOutDir: true } })
}
const server = await serve(dist)
const { browser, version } = await launch(['--autoplay-policy=no-user-gesture-required'])
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

async function open(size) {
  const context = await browser.newContext({ viewport: { width: size.w, height: size.h }, deviceScaleFactor: 1 })
  const page = await context.newPage()
  const problems = []
  page.on('pageerror', (e) => problems.push(String(e.message || e)))
  await page.goto(`${server.url}/index.html?${QUERY}`)
  await page.evaluate(() => window.showcase.ready)
  await page.waitForFunction(() => window.bossBridge && window.bossBridge.player && window.bossBridge.player.ready(), null, { timeout: 20000 }).catch(async (e) => {
    console.log(JSON.stringify(await page.evaluate(() => ({ url: location.href, bridge: window.bossBridge ? { off: window.bossBridge.off, ready: window.bossBridge.player?.ready() } : null, trace: window.bossTrace ? { loaded: window.bossTrace.loaded, waits: window.bossTrace.waits } : null, videos: [...document.querySelectorAll('video')].map((v) => ({ rs: v.readyState, t: v.currentTime, seeking: v.seeking, err: v.error?.message ?? null })) }))), problems)
    throw e
  })
  await page.evaluate(() => { window.bossBridge.hold = { in: true, out: true } })
  return { context, page, problems }
}
const VIDEO = 'video:last-of-type'
const rect = (page) => page.evaluate((sel) => {
  const c = document.getElementById('stage')
  const r = c.getBoundingClientRect()
  const q = document.querySelector(sel).getBoundingClientRect()
  return { x: r.left, y: r.top, width: r.width, height: r.height, buffer: [c.width, c.height], video: [q.left, q.top, q.width, q.height], file: window.bossTrace.width }
}, VIDEO)
const shot = (page, r) => page.screenshot({ clip: { x: r.x, y: r.y, width: r.width, height: r.height }, type: 'png' })
const showVideo = (page, on) => page.evaluate(([sel, v]) => { document.querySelector(sel).style.opacity = v ? '1' : '0' }, [VIDEO, on])
const media = (page) => page.evaluate((sel) => document.querySelector(sel).currentTime, VIDEO)

async function differ(one, two, file) {
  const A = await sharp(one).removeAlpha().raw().toBuffer({ resolveWithObject: true })
  const B = await sharp(two).removeAlpha().raw().toBuffer({ resolveWithObject: true })
  const n = A.info.width * A.info.height
  let sum = 0
  let most = 0
  let differing = 0
  let over8 = 0
  const pic = Buffer.alloc(n * 3)
  for (let i = 0; i < n; i++) {
    let big = 0
    for (let c = 0; c < 3; c++) {
      const d = Math.abs(A.data[i * 3 + c] - B.data[i * 3 + c])
      sum += d
      if (d > big) big = d
      pic[i * 3 + c] = Math.min(255, d * 8)
    }
    if (big > most) most = big
    if (big > 0) differing++
    if (big > 8) over8++
  }
  await sharp(pic, { raw: { width: A.info.width, height: A.info.height, channels: 3 } }).png().toFile(file)
  // The same after a blur of 8 px (a Gaussian of sigma 8) on both pictures: grain and soft letters fall away and what is left is a difference of light or of place.
  const soft = async (x) => sharp(x).removeAlpha().blur(8).raw().toBuffer()
  const [SA, SB] = [await soft(one), await soft(two)]
  const blurPic = Buffer.alloc(n * 3)
  let bSum = 0
  let bMost = 0
  let bOver8 = 0
  for (let i = 0; i < n; i++) {
    let big = 0
    for (let c = 0; c < 3; c++) {
      const d = Math.abs(SA[i * 3 + c] - SB[i * 3 + c])
      bSum += d
      if (d > big) big = d
      blurPic[i * 3 + c] = Math.min(255, d * 8)
    }
    if (big > bMost) bMost = big
    if (big > 8) bOver8++
  }
  await sharp(blurPic, { raw: { width: A.info.width, height: A.info.height, channels: 3 } }).png().toFile(file.replace('.png', '-blur8.png'))
  return { width: A.info.width, height: A.info.height, pixels: n, differing, over8, largest: most, mean: Number((sum / n / 3).toFixed(3)), blur8: { over8: bOver8, largest: bMost, mean: Number((bSum / n / 3).toFixed(3)) } }
}

const results = { way, chromium: version, sizes: [] }
// The walk: the built site at the real clock with the keen bot, from the tick to step 5. Times in ms of the page's clock.
async function walk(size) {
  const dir = path.join(out, size.id)
  fs.mkdirSync(dir, { recursive: true })
  const context = await browser.newContext({ viewport: { width: size.w, height: size.h }, deviceScaleFactor: 1 })
  const page = await context.newPage()
  const problems = []
  page.on('pageerror', (e) => problems.push(String(e.message || e)))
  await page.goto(`${server.url}/index.html?mode=live&step=4&bot=keen&seed=1&video=trace${a.quality ? `&quality=${a.quality}` : ''}`)
  await page.evaluate(() => window.showcase.ready)
  const box = async () => page.evaluate(() => { const r = document.getElementById('stage').getBoundingClientRect(); return { x: r.left, y: r.top, width: r.width, height: r.height } })
  const snap = async (name) => fs.writeFileSync(path.join(dir, name), await page.screenshot({ clip: await box(), type: 'png' }))
  await page.waitForFunction(() => window.bossTrace && window.bossTrace.played >= 0, null, { timeout: 120000, polling: 50 })
  await sleep(1500)
  await snap('walk-play.png')
  if (a.skip) await page.evaluate(() => { const b = [...document.querySelectorAll('#controls button, #controls a')].find((x) => /Accept Defeat/i.test(x.textContent || '')); if (b) b.click(); window.__skipFound = !!b })
  await page.waitForFunction(() => window.bossBridge.player.standing(), null, { timeout: 120000, polling: 20 })
  const stoodAt = await page.evaluate(() => performance.now())
  await sleep(700)
  await snap('walk-stand.png')
  const stand = await page.evaluate((sel) => ({ media: document.querySelector(sel).currentTime, cursor: document.getElementById('stage').style.cursor, named: [...document.querySelectorAll('#controls button')].map((b) => b.textContent || b.getAttribute('aria-label')).filter(Boolean), skipFound: window.__skipFound ?? null }), VIDEO)
  await page.waitForFunction(() => !window.bossBridge.player.standing(), null, { timeout: 60000, polling: 20 })
  const wentAt = await page.evaluate(() => performance.now())
  await sleep(1500)
  await snap('walk-run.png')
  await page.waitForFunction(() => window.bossTrace.left >= 0, null, { timeout: 120000, polling: 20 })
  await sleep(1500)
  await snap('walk-after.png')
  const t = await page.evaluate((sel) => {
    const v = document.querySelector(sel)
    const q = v.getVideoPlaybackQuality()
    const tr = window.bossTrace
    return { asked: tr.asked, shown: tr.shown, played: tr.played, fell: tr.fell, faded: tr.faded, left: tr.left, waits: tr.waits, pictures: tr.frames.length, cues: window.bossBridge.cues, total: q.totalVideoFrames, dropped: q.droppedVideoFrames, gaveUp: window.bossBridge.gaveUp, opacity: v.style.opacity }
  }, VIDEO)
  const late = t.cues.map((c) => (c.clock - c.at) * 1000)
  const r = {
    size: size.id, walk: true, skip: !!a.skip, askedToShownMs: Number((t.shown - t.asked).toFixed(1)), fadeInMs: Number((t.played - t.shown).toFixed(1)), playToStandS: Number(((stoodAt - t.played) / 1000).toFixed(2)), stoodS: Number(((wentAt - stoodAt) / 1000).toFixed(2)),
    standToFadeS: Number(((t.fell - wentAt) / 1000).toFixed(2)), fadeOutMs: Number((t.faded - t.fell).toFixed(1)), stand, picturesShown: t.pictures, decoded: t.total, dropped: t.dropped, cuesSounded: t.cues.length, cueLateMs: late.length ? { mean: Number((late.reduce((x, y) => x + y, 0) / late.length).toFixed(1)), worst: Number(Math.max(...late.map(Math.abs)).toFixed(1)) } : null,
    gaveUp: t.gaveUp, videoOpacityAfter: t.opacity, problems
  }
  await context.close()
  return r
}
if (part === 'walk') {
  for (const size of SIZES) {
    const r = await walk(size)
    results.sizes.push(r)
    console.log(JSON.stringify(r))
  }
  await browser.close()
  await server.close()
  writeJson(path.join(out, `result-walk${a.skip ? '-skip' : ''}.json`), results)
  process.exit(0)
}
for (const size of SIZES) {
  const dir = path.join(out, size.id)
  fs.mkdirSync(dir, { recursive: true })
  const r = { size: size.id }
  const first = await open(size)
  const steps = await first.page.evaluate(() => {
    let n = 0
    while (window.liveRun.told().control !== 'film' && n < 240 * 60) { window.liveRun.advance(1 / 240, true); n++ }
    return n
  })
  await first.context.close()
  const { context, page, problems } = await open(size)
  const timed = async (fn) => { const t = Date.now(); const v = await fn(); return [v, (Date.now() - t) / 1000] }
  const draw = () => page.evaluate(() => { window.liveRun.state() })
  const step = (n) => page.evaluate((k) => { for (let i = 0; i < k; i++) window.liveRun.advance(1 / 240, true) }, n)
  await step(steps - 1)
  await draw()
  const box = await rect(page)
  r.box = box
  r.stepsToJoin = steps
  if (part !== 'back') {
    const before = await shot(page, box)
    await step(1)
    const [, drawSeconds] = await timed(draw)
    r.drawSeconds = drawSeconds
    const liveIn = await shot(page, box)
    await showVideo(page, true)
    await sleep(400)
    const videoIn = await shot(page, box)
    r.mediaIn = await media(page)
    fs.writeFileSync(path.join(dir, 'in-tick.png'), before)
    fs.writeFileSync(path.join(dir, 'in-live.png'), liveIn)
    fs.writeFileSync(path.join(dir, 'in-video.png'), videoIn)
    r.tickToVideo = await differ(before, videoIn, path.join(dir, 'in-tick-diff-x8.png'))
    r.in = await differ(liveIn, videoIn, path.join(dir, 'in-diff-x8.png'))
  } else await step(1)
  if (part !== 'in') {
    await page.evaluate(() => { window.bossBridge.hold.in = false })
    await page.waitForFunction((sel) => window.bossTrace.played >= 0 && !document.querySelector(sel).paused, VIDEO, { timeout: 60000 })
    const m = JSON.parse(fs.readFileSync(at('src', 'pages', 'step4', 'video', 'manifest.json'), 'utf8'))
    const stand = (m.stand.frame - m.first) / m.fps
    await page.evaluate(([sel, t]) => { document.querySelector(sel).currentTime = t }, [VIDEO, stand - 0.4])
    await page.waitForFunction(() => window.bossBridge.player.standing(), null, { timeout: 120000 })
    await step(2)
    await sleep(400)
    r.mediaStand = await media(page)
    r.toldStand = await page.evaluate(() => ({ control: window.liveRun.told().control, button: window.showcase?.pageButton?.() ?? null }))
    const [, drawSeconds] = await timed(draw)
    r.drawSecondsStand = drawSeconds
    await showVideo(page, true)
    await sleep(200)
    const videoOut = await shot(page, box)
    await showVideo(page, false)
    await sleep(200)
    const liveOut = await shot(page, box)
    await showVideo(page, true)
    fs.writeFileSync(path.join(dir, 'out-video.png'), videoOut)
    fs.writeFileSync(path.join(dir, 'out-live.png'), liveOut)
    r.out = await differ(videoOut, liveOut, path.join(dir, 'out-diff-x8.png'))
  }
  r.problems = problems
  await context.close()
  results.sizes.push(r)
  console.log(JSON.stringify(r))
}
await browser.close()
await server.close()
writeJson(path.join(out, 'result.json'), results)
