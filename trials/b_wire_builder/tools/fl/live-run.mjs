// scratch, never committed
import fs from 'node:fs'
import path from 'node:path'
const root = process.cwd()
const { args } = await import(path.join(root, 'tools/lib/paths.mjs'))
const { openSession } = await import(path.join(root, 'tools/lib/capture.mjs'))
const a = args()
const times = String(a.at).split(',').map(Number)
const out = String(a.out)
fs.mkdirSync(out, { recursive: true })
const session = await openSession({ format: String(a.format ?? 'preview'), assets: 'web', mode: 'live', query: `&bot=${a.bot ?? 'keen'}&seed=${a.seed ?? 1}&clock=steps&step=${a.step ?? 3}&quality=${a.quality ?? 'high'}` })
try {
  await session.page.waitForFunction(() => Boolean(window.liveRun), null, { timeout: 120000 })
  let now = (await session.page.evaluate(() => window.liveRun.advance(0, true))).time
  for (const t of times) {
    const s = await session.page.evaluate((dt) => window.liveRun.advance(dt), Math.max(0, t - now))
    now = s.time
    fs.writeFileSync(path.join(out, `t${t.toFixed(2).replace('.', 'p')}.png`), Buffer.from(s.png.split(',')[1], 'base64'))
    console.log('drew', t, 'time', s.time.toFixed(3), 'page', s.page)
  }
} finally {
  await session.close()
}
process.exit(0)
