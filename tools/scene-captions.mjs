// Lays the words on screen of a scene over a film of its frames: one picture of the site's own caption panel a row, laid on the frames the row stands on.
//
//   node tools/scene-captions.mjs --scene fight --onto DIR/span.mp4 --from 0 --step 6 --out DIR/span-words.mp4
//   node tools/scene-captions.mjs --scene fight --size 960x540 --list
//
// --onto: a film whose pictures are frames of the scene. --from: the scene's own frame of its first picture (0; negative under the bars before the scene's
// first frame). --step: every how many frames of the scene a picture of the film stands for (1). The rows and their frames are the scene's own
// (panelRows of src/scenes/NAME/kit/words.ts); the panel is the one of src/ui/said.ts, drawn at the size of the film and never scaled.
// --list: draw the pictures, say the rows and stop. Nothing of the site is changed and no switch is laid.
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { args, at } from './lib/paths.mjs'

const a = args()
const stop = (m) => { console.error(`scene-captions: ${m}`); process.exit(1) }
const id = typeof a.scene === 'string' ? a.scene : stop('--scene NAME is needed')
const onto = typeof a.onto === 'string' ? path.resolve(a.onto) : null
if (onto && !fs.existsSync(onto)) stop(`there is no film at ${a.onto}`)
if (!onto && !a.list) stop('--onto FILM is needed, or --list')
const out = typeof a.out === 'string' ? path.resolve(a.out) : onto ? onto.replace(/(\.\w+)$/, '-words$1') : null
const from = a.from === undefined ? 0 : Number(a.from), step = a.step === undefined ? 1 : Number(a.step)
if (!Number.isInteger(from)) stop('--from is a whole frame of the scene')
if (!Number.isInteger(step) || step < 1) stop('--step is a whole number of frames, 1 or more')
const PAGE = { width: 1920, height: 1080 }
const film = onto ? execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', onto]).toString().trim().split(',').map(Number) : null
const asked = typeof a.size === 'string' ? /^(\d+)x(\d+)$/.exec(a.size) : null
const SIZE = film ? { width: film[0], height: film[1] } : asked ? { width: Number(asked[1]), height: Number(asked[2]) } : PAGE
if (SIZE.width * PAGE.height !== SIZE.height * PAGE.width) stop(`a picture of ${SIZE.width} by ${SIZE.height} is not the shape of the page`)

const { logic } = await import('./lib/logic.mjs')
const { load, close } = await logic()
const file = `/src/scenes/${id}/kit/words.ts`
if (!fs.existsSync(at(file))) stop(`the scene "${id}" has no ${file}`)
const words = await load(file)
const rows = words.panelRows().filter((r) => r.until > r.first)
const low = words.PANEL_LOW
const fonts = [...(await load('/src/shell/metrics.ts')).FONTS]
await close()

const { build } = await import('vite')
const { serve } = await import('./lib/serve.mjs')
const { launch } = await import('./lib/browser.mjs')
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'scene-captions-'))
const work = typeof a.work === 'string' ? path.resolve(a.work) : path.join(dir, 'pictures')
fs.mkdirSync(work, { recursive: true })
await build({ root: at(), configFile: false, logLevel: 'silent', publicDir: false, build: { outDir: dir, emptyOutDir: false, target: 'es2022', minify: false, lib: { entry: { said: at('src', 'ui', 'said.ts'), metrics: at('src', 'shell', 'metrics.ts') }, formats: ['es'] } } })
const js = (name) => fs.readdirSync(dir).find((f) => f.startsWith(name) && /\.m?js$/.test(f))
const css = fs.readdirSync(dir).filter((f) => f.endsWith('.css'))
fs.writeFileSync(path.join(dir, 'index.html'), `<!doctype html><meta charset="utf-8"><title>captions</title>${css.map((f) => `<link rel="stylesheet" href="./${f}">`).join('')}<body style="margin:0;background:transparent"><script type="module">
import { makeCaption } from './${js('said')}'
import { registerFont } from './${js('metrics')}'
for (const name of ${JSON.stringify(fonts)}) registerFont(name, await (await fetch('./fonts/' + name + '.json')).json())
let line = null
const panel = makeCaption(() => ({ now: 1, lines: line ? [line] : [] }))
window.show = async (text, low) => {
  line = null
  panel.wake()
  for (let i = 0; i < 2; i++) await new Promise((r) => requestAnimationFrame(r))
  panel.place(low)
  line = { id: text, words: text, start: 0, end: 2 }
  panel.wake()
  for (let i = 0; i < 6; i++) await new Promise((r) => requestAnimationFrame(r))
  const el = document.querySelector('[data-narrator-caption]')
  const b = el.getBoundingClientRect()
  return { words: el.textContent, box: [b.left, b.top, b.width, b.height].map((v) => Math.round(v * 10) / 10) }
}
window.ready = true
</script>`)
const site = await serve(dir, { mounts: { '/fonts/': at('public', 'fonts') } })
const launched = await launch([])
const list = []
try {
  const context = await launched.browser.newContext({ viewport: SIZE, deviceScaleFactor: 1 })
  const page = await context.newPage()
  const errors = []
  page.on('pageerror', (e) => errors.push(String(e.message)))
  await page.goto(`${site.url}/index.html`)
  await page.waitForFunction(() => window.ready === true)
  await new Promise((r) => setTimeout(r, 300))
  for (const [i, r] of rows.entries()) {
    const seen = await page.evaluate(([t, y]) => window.show(t, y), [r.line.words, low])
    const picture = path.join(work, `${String(i).padStart(2, '0')}.png`)
    await page.screenshot({ path: picture, omitBackground: true })
    // The pictures of the film on which the row stands: those whose frame of the scene lies in the row.
    const a0 = Math.ceil((r.first - from) / step), a1 = Math.ceil((r.until - from) / step) - 1
    list.push({ ...r, picture, panel: seen, on: [a0, a1] })
    console.log(`scene-captions: "${r.line.words}" on the scene's ${r.first} to ${r.until - 1}, pictures ${a0} to ${a1} of the film, panel ${seen.box.join(' ')}`)
  }
  if (errors.length) stop(`the panel's page said: ${errors.join('; ')}`)
} finally {
  await launched.browser.close()
  await site.close?.()
}
if (onto) {
  const laid = list.filter((r) => r.on[1] >= 0 && r.on[1] >= r.on[0])
  const filter = laid.map((r, i) => `[${i === 0 ? '0:v' : `v${i}`}][${i + 1}:v]overlay=enable='between(n,${Math.max(0, r.on[0])},${r.on[1]})'[v${i + 1}]`).join(';')
  if (!laid.length) stop('no row stands on a frame of this film')
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', onto, ...laid.flatMap((r) => ['-i', r.picture]), '-filter_complex', filter, '-map', `[v${laid.length}]`, '-map', '0:a?', '-c:v', 'libx264', '-crf', '18', '-pix_fmt', 'yuv420p', '-c:a', 'copy', out])
  console.log(`scene-captions: ${out}`)
}
process.exit(0)
