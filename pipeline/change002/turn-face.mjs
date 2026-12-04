// node pipeline/change002/turn-face.mjs --button hero|nav|foot [--scroll px] [--from 0 --to 74 --every 1] --out dir
// The built live site, stepped at 1920 by 1080, level high: a hand presses one of the three Apply buttons of the careers page, and every step of the turn to step 1 is kept as a picture, 1/60 s apart.
// `--scroll`: how far the page is wheeled down before the press. Software GL.
import fs from 'node:fs'
import path from 'node:path'
import { args, at } from '../../tools/lib/paths.mjs'
import { ensureBuild } from '../../tools/lib/capture.mjs'
import { launch } from '../../tools/lib/browser.mjs'
import { serve } from '../../tools/lib/serve.mjs'

const a = args()
const button = String(a.button ?? 'hero')
const out = String(a.out ?? '/tmp/tf/run')
const from = Number(a.from ?? 0)
const to = Number(a.to ?? 74)
const every = Number(a.every ?? 1)
const HZ = 60
const SEATS = { hero: 'hero-cta-cap', nav: 'nav-cta-cap', foot: 'final-cta-cap' }
fs.mkdirSync(out, { recursive: true })

ensureBuild()
const server = await serve(at('dist'), { mounts: { '/assets-full/': at('assets-full') } })
const { browser, version } = await launch()
const rows = []
try {
  const context = await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 })
  const page = await context.newPage()
  const problems = []
  page.on('pageerror', (e) => problems.push(String(e && e.message ? e.message : e)))
  await page.goto(`${server.url}/index.html?mode=live&format=hd&assets=web&clock=steps&quality=high`)
  await page.evaluate(() => window.showcase.ready)
  await page.waitForFunction(() => Boolean(window.liveRun), null, { timeout: 120000 })
  const tell = (dt) =>
    page.evaluate((d) => {
      if (d > 0) window.liveRun.advance(d, true)
      const t = window.liveRun.told()
      return { time: t.time, page: t.page, turning: t.turning, scroll: t.scroll, hint: t.hint }
    }, dt)
  const seat = (id) =>
    page.evaluate((name) => {
      const st = window.__live ? window.__live.stage() : null
      const f = st ? st.frameAt(st.time) : null
      const s = f ? f.list.find((x) => x.id === name) : null
      return s ? { x: s.x, y: s.y, w: s.w, h: s.h, fixed: s.fixed === true } : null
    }, id)
  let t = await tell(0)
  for (let i = 0; i < 30; i++) t = await tell(1 / HZ)
  await page.mouse.move(960, 540)
  const want = button === 'foot' ? 1e9 : Number(a.scroll ?? 0)
  let last = -1
  for (let i = 0; i < 400 && t.scroll < want && !(i > 40 && i % 10 === 0 && t.scroll === last); i++) {
    if (i % 10 === 0) {
      last = t.scroll
      await page.mouse.wheel(0, Math.min(120, want - t.scroll))
    }
    t = await tell(1 / HZ)
  }
  for (let i = 0; i < 30; i++) t = await tell(1 / HZ)
  const s = await seat(SEATS[button])
  const hint = t.hint
  const aim = s ? { x: s.x + s.w / 2, y: s.y + s.h / 2 - t.scroll } : button === 'hero' && hint ? { x: hint.x, y: hint.y - t.scroll } : null
  if (!aim) throw new Error(`no place for the button ${button}`)
  for (let i = 1; i <= 12; i++) {
    await page.mouse.move(960 + ((aim.x - 960) * i) / 12, 540 + ((aim.y - 540) * i) / 12)
    t = await tell(1 / HZ)
  }
  for (let i = 0; i < 6; i++) t = await tell(1 / HZ)
  await page.mouse.down()
  for (let i = 0; i < 4; i++) t = await tell(1 / HZ)
  await page.mouse.up()
  let waited = 0
  while (!t.turning && waited < 600) {
    t = await tell(1 / HZ)
    waited += 1
  }
  if (!t.turning) throw new Error(`the page never turned after the press at ${aim.x}, ${aim.y}`)
  const shot = async () => Buffer.from((await page.evaluate(() => window.liveRun.state().png)).split(',')[1], 'base64')
  const turnOf = () => page.evaluate(() => {
    const st = window.__live ? window.__live.stage() : null
    const f = st ? st.frameAt(st.time) : null
    return f ? { turn: f.turn, settle: f.settle ?? null } : null
  })
  for (let n = 0; n <= to; n++) {
    if (n > 0) t = await tell(1 / HZ)
    const of = await turnOf()
    rows.push({ n, time: t.time, page: t.page, turning: t.turning, scroll: t.scroll, ...(of ?? {}) })
    if (n >= from && (n - from) % every === 0) fs.writeFileSync(path.join(out, `f${String(n).padStart(3, '0')}.png`), await shot())
  }
  fs.writeFileSync(path.join(out, 'rows.json'), JSON.stringify({ button, browser: version, aim, scroll: rows[0].scroll, waited, problems: [...new Set(problems)].slice(0, 5), rows }, null, 1) + '\n')
  console.log(button, 'pressed at', JSON.stringify(aim), 'scroll', rows[0].scroll, 'waited', waited, 'problems', problems.length)
  await context.close()
} finally {
  await browser.close()
  await server.close()
}
