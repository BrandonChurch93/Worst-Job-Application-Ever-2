import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { build } from 'vite'
import { launch } from '../../tools/lib/browser.mjs'
import { serve } from '../../tools/lib/serve.mjs'
import { buildInfoPlugin } from '../../tools/lib/hashes.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..')
const work = path.join(root, 'out', 'work', 'finish-harness')
const out = process.argv[2] ?? '/tmp/khands'
const ARROW = { x: 900, y: 520 }
const BOSS = { x: 1500, y: 670, heading: Math.PI }
const M = { arms: 0, charge: 0.1, fire: 4.13, end: 6.26 }
const ask = (time, cam) => ({ input: { time, arrow: ARROW, marks: { ...M, thrust: M.fire - 0.45 }, target: { x: BOSS.x, y: BOSS.y }, scale: 1.5, charge: Math.min(1, Math.max(0, (time - M.charge) / (M.fire - M.charge - 0.3))), shot: 1 }, cam, bare: true, samples: 2 })
const CAMS = { front: { turn: 0, far: 1021 }, palms: { turn: 1.75, lift: 0.12, far: 150, fov: 46.4 }, side: { az: Math.PI / 2, el: 0.3, far: 420, fov: 46.4 }, behind: { az: -2.2, el: 0.6, far: 420, fov: 46.4 } }
const TIMES = (process.argv[3] ?? 'charge:3.3,fire:4.4').split(',').map((s) => s.split(':'))

await build({ configFile: false, root: path.join(root, 'src', 'cursor', 'stand', 'harness'), base: './', publicDir: path.join(root, 'public'), logLevel: 'warn', plugins: [buildInfoPlugin(root)], css: { modules: { localsConvention: 'camelCaseOnly' } }, build: { outDir: work, emptyOutDir: true, target: 'es2022', assetsInlineLimit: 0, sourcemap: false, chunkSizeWarningLimit: 9000 } })
fs.mkdirSync(out, { recursive: true })
const site = await serve(work)
const { browser } = await launch()
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } })
page.on('pageerror', (e) => console.error('page error:', e.message))
await page.goto(`${site.url}/index.html`)
await page.waitForFunction(() => window.finishHarness !== undefined, null, { timeout: 60000 })
const failed = await page.evaluate(() => window.finishHarness.ready.then(() => null, (e) => String(e && e.stack ? e.stack : e)))
if (failed) throw new Error(failed)
const ONLY = process.argv[4] ? process.argv[4].split(',') : null
for (const [name, time] of TIMES) for (const [cam, c] of Object.entries(CAMS)) {
  if (ONLY && !ONLY.includes(cam)) continue
  await page.evaluate((a) => window.finishHarness.draw(a).then(() => null), ask(Number(time), c))
  const b64 = await page.evaluate(() => window.finishHarness.png())
  fs.writeFileSync(path.join(out, `${name}-${cam}.png`), Buffer.from(b64, 'base64'))
  console.log(name, cam)
}
await browser.close()
await site.close()
