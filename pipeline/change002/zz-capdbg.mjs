import fs from 'node:fs'
import { args, at, config } from '../../tools/lib/paths.mjs'
import { ensureBuild } from '../../tools/lib/capture.mjs'
import { launch } from '../../tools/lib/browser.mjs'
import { serve } from '../../tools/lib/serve.mjs'
const a = args()
ensureBuild()
const server = await serve(at('dist'), { mounts: { '/assets-full/': at('assets-full') } })
const { browser } = await launch(['--autoplay-policy=no-user-gesture-required', ...(a.mute ? ['--mute-audio'] : [])])
try {
  const context = await browser.newContext({ viewport: { width: Number(a.wide ?? 390), height: Number(a.high ?? 844) }, deviceScaleFactor: 1 })
  await context.addInitScript(() => {
    window.__ctx = null
    const AC = window.AudioContext
    const W = function (...x) { const c = new AC(...x); window.__ctx = c; return c }
    W.prototype = AC.prototype
    window.AudioContext = W
  })
  const page = await context.newPage()
  page.on('pageerror', (e) => console.log('pageerror', String(e.message)))
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') console.log('console', m.type(), m.text().slice(0, 200)) })
  await page.goto(`${server.url}/index.html?mode=live&format=hd&assets=web&bot=keen&seed=${config().seed}&step=${String(a.step ?? 1)}`)
  await page.evaluate(() => window.showcase.ready)
  await page.mouse.click(5, 800)
  for (let i = 0; i < Number(a.n ?? 6); i++) {
    await page.waitForTimeout(5000)
    const s = await page.evaluate(() => { const el = document.querySelector('[data-narrator-caption]'); const root = document.getElementById('controls')?.firstElementChild; return { cap: el ? { display: el.style.display, line: el.dataset.line, log: el.dataset.log, words: el.textContent.slice(0, 60) } : null, ctx: window.__ctx ? { state: window.__ctx.state, t: window.__ctx.currentTime } : null, root: root ? { ...root.dataset } : null, liveRun: Boolean(window.liveRun) } })
    console.log(JSON.stringify(s))
    await page.screenshot({ path: `/tmp/h/f1/capdbg-${i}.png` })
  }
  await context.close()
} finally {
  await browser.close()
  await server.close()
}
