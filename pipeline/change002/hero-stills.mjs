// His body from a state, alone on the arena, seen from round him: builds the harness page and draws each ask to a PNG.
// node pipeline/change002/hero-stills.mjs --jobs jobs.json --out dir [--no-build]
// jobs: [{ name, pose: 'standing' | 'plain', at: [x, y], cam: { off, side, el, far, fov } }], angles in degrees.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { build } from 'vite'
import { launch } from '../../tools/lib/browser.mjs'
import { serve } from '../../tools/lib/serve.mjs'
import { buildInfoPlugin } from '../../tools/lib/hashes.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..')
const work = path.join(root, 'out', 'work', 'hero-harness')
const args = process.argv.slice(2)
const flag = (name) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : undefined }
const out = flag('--out') ?? path.join(root, 'out', 'work', 'hero-stills')
const jobs = JSON.parse(fs.readFileSync(flag('--jobs'), 'utf8'))
const rad = (d) => (d * Math.PI) / 180

async function main() {
  const harness = path.join(root, 'src', 'cursor', 'stand', 'harness')
  if (!args.includes('--no-build')) {
    await build({
      configFile: false, root: harness, base: './', publicDir: path.join(root, 'public'), logLevel: 'warn',
      plugins: [buildInfoPlugin(root)], css: { modules: { localsConvention: 'camelCaseOnly' } },
      build: { outDir: work, emptyOutDir: true, target: 'es2022', assetsInlineLimit: 0, sourcemap: false, chunkSizeWarningLimit: 9000, rollupOptions: { input: path.join(harness, 'hero.html') } }
    })
  }
  fs.mkdirSync(out, { recursive: true })
  const site = await serve(work)
  const { browser } = await launch()
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } })
  const problems = []
  page.on('pageerror', (e) => problems.push(`page error: ${e.message}`))
  page.on('console', (m) => { if (m.type() === 'error') problems.push(`console: ${m.text()}`) })
  await page.goto(`${site.url}/hero.html`)
  await page.waitForFunction(() => window.heroHarness !== undefined, null, { timeout: 60000 })
  const failed = await page.evaluate(() => window.heroHarness.ready.then(() => null, (e) => String(e && e.stack ? e.stack : e)))
  if (failed) throw new Error(failed)
  for (const j of jobs) {
    const cam = { ...j.cam, off: rad(j.cam.off), el: rad(j.cam.el ?? 0) }
    const r = await page.evaluate(async ([pose, at, c, samples]) => {
      const h = window.heroHarness
      const state = h.named[pose](at[0], at[1])
      const t = await h.draw({ state, cam: c, samples })
      return { ms: t.ms, png: await h.png() }
    }, [j.pose, j.at, cam, j.samples ?? 8])
    fs.writeFileSync(path.join(out, `${j.name}.png`), Buffer.from(r.png, 'base64'))
    console.log(`${j.name} ${Math.round(r.ms)} ms`)
  }
  if (problems.length) console.log(problems.slice(0, 5).join('\n'))
  await browser.close()
  await site.close()
}

main().catch((e) => { console.error(e); process.exit(1) })
