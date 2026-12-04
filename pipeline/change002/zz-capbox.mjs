import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { at, config } from '../../tools/lib/paths.mjs'
import { ensureBuild } from '../../tools/lib/capture.mjs'
import { launch } from '../../tools/lib/browser.mjs'
import { serve } from '../../tools/lib/serve.mjs'
import { logic } from '../../tools/lib/logic.mjs'
const out = '/tmp/h/f1/cap390c'
ensureBuild()
const { load, close } = await logic()
const standin = await load('/src/audio/standin.ts')
const all = [...standin.standIns().values()]
await close()
const cands = {}
for (const s of all) {
  if (s.page !== 'step1' && s.page !== 'step2') continue
  for (const p of s.phrases) (cands[s.page] ??= []).push({ id: s.id, words: p.words, loud: s.loud === true })
}
console.log('candidates', Object.fromEntries(Object.entries(cands).map(([k, v]) => [k, v.length])))
const { build } = await import('vite')
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'zz-capbox-'))
await build({ root: at(), configFile: false, logLevel: 'silent', publicDir: false, build: { outDir: dir, emptyOutDir: false, target: 'es2022', minify: false, lib: { entry: at('src', 'ui', 'said.ts'), formats: ['es'], fileName: () => 'said.js' } } })
const css = fs.readdirSync(dir).filter((f) => f.endsWith('.css'))
console.log('lib files', fs.readdirSync(dir))
const server = await serve(at('dist'), { mounts: { '/assets-full/': at('assets-full'), '/zz/': dir } })
const { browser } = await launch(['--mute-audio'])
const res = {}
try {
  for (const step of [1, 2]) {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 })
    const page = await context.newPage()
    page.on('pageerror', (e) => console.log('pageerror', String(e.message)))
    page.on('console', (m) => { if (m.text().startsWith('zz') || m.type() === 'error') console.log('console', m.text().slice(0, 300)) })
    await page.goto(`${server.url}/index.html?mode=live&format=hd&assets=web${step === 1 ? '' : '&bot=keen'}&seed=${config().seed}&step=${step}`)
    await page.evaluate(() => window.showcase.ready)
    const pick = step === 1 ? 'They will have to type it all in' : 'must turn the volume'
    const list = cands[`step${step}`].filter((x) => x.words === pick)
    const canvas = await page.evaluate(async ([css]) => {
      for (const f of css) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = `/zz/${f}`; document.head.append(l) }
      const m = await import('/zz/said.js')
      const src = { now: 0, lines: [] }
      const cap = m.makeCaption(() => { src.now = performance.now() / 1000; return src })
      const fr = () => new Promise((r) => requestAnimationFrame(() => r()))
      let n = 0
      window.__zz = async (x, place) => {
        cap.place(place === 'keys' ? m.captionLow(m.KEYS_PLACE) : undefined)
        src.lines = [{ id: `${x.id}#${n++}`, words: x.words, start: 0, end: 1e9, loud: x.loud }]
        cap.wake()
        for (let i = 0; i < 4; i++) await fr()
        const el = [...document.querySelectorAll('[data-narrator-caption]')].at(-1)
        const b = el.getBoundingClientRect()
        return { id: x.id, words: x.words, chars: x.words.length, place: place ?? 'low', y: el.dataset.y, box: [b.left, b.top, b.right, b.bottom].map((v) => Math.round(v * 10) / 10), font: el.style.fontSize, maxWidth: el.style.maxWidth, svg: el.querySelectorAll('svg').length }
      }
      const c = document.querySelector('canvas').getBoundingClientRect()
      return [c.left, c.top, c.right, c.bottom]
    }, [css])
    const rows = []
    for (const x of list) {
      rows.push(await page.evaluate(([x]) => window.__zz(x), [x]))
      if (rows.length === 1) await page.screenshot({ path: `${out}/step${step}.png` })
    }
    const keys = step === 1 ? await page.evaluate(([x]) => window.__zz(x, 'keys'), [list[0]]) : null
    if (keys) await page.screenshot({ path: `${out}/step${step}-keys.png` })
    res[`step${step}`] = { canvas, rows, keys }
    console.log(`step${step}`, JSON.stringify({ canvas, first: rows[0], keys }))
    await context.close()
  }
} finally {
  await browser.close()
  await server.close()
}
fs.writeFileSync(`${out}/capbox.json`, JSON.stringify(res, null, 1))
