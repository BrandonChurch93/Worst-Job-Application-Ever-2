import fs from 'node:fs'
import path from 'node:path'
import { args, at } from '../../tools/lib/paths.mjs'
import { ensureBuild } from '../../tools/lib/capture.mjs'
import { launch } from '../../tools/lib/browser.mjs'
import { serve } from '../../tools/lib/serve.mjs'
const a = args()
const out = String(a.out ?? '/tmp/h/f1/turn')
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
  await page.goto(`${server.url}/index.html?mode=live&format=hd&assets=web&clock=steps&quality=high&bot=keen&step=${String(a.step ?? 1)}`)
  await page.evaluate(() => window.showcase.ready)
  await page.waitForFunction(() => Boolean(window.liveRun), null, { timeout: 120000 })
  const tell = (dt) => page.evaluate((d) => { if (d > 0) window.liveRun.advance(d, true); const t = window.liveRun.told(); return { time: t.time, page: t.page, turning: t.turning, hero: t.hero } }, dt)
  const shot = async () => Buffer.from((await page.evaluate(() => window.liveRun.state().png)).split(',')[1], 'base64')
  let t = await tell(0)
  let n = 0
  const first = t.page
  while (t.page === first && n < Number(a.max ?? 6000)) { t = await tell(1 / 60); n += 1 }
  if (t.page === first) throw new Error('the page never turned')
  const seam = n
  console.log('first page', first, 'seam frame', seam, 'page', t.page)
  for (let k = 0; k <= 36; k++) {
    if (k > 0) { t = await tell(1 / 60); n += 1 }
    rows.push({ k, n, ...t })
    if (k >= 12) fs.writeFileSync(path.join(out, `k${String(k).padStart(2, '0')}.png`), await shot())
  }
  fs.writeFileSync(path.join(out, 'rows.json'), JSON.stringify({ browser: version, seam, problems: [...new Set(problems)].slice(0, 5), rows }, null, 1) + '\n')
  console.log('problems', problems.length, 'play at k', rows.find((r) => !r.turning)?.k)
  await context.close()
} finally {
  await browser.close()
  await server.close()
}
