// node pipeline/change002/shell-film-captions.mjs [--until 18] [--fps 30] [--size 960x540] [--name list] [--onto film.mp4 --out captioned.mp4] [--proof]
//   [--tier final] [--assets full] [--holes 8685-8745] [--no-holes] [--frames]
// The captions of the film: one picture of the panel a phrase (the size of the film, clear around the panel), the frames each is on, and the filter that lays them over a film.
// The pictures are drawn at the size of the film they are laid over and are never scaled: with --onto the size and the frames a second are read from that film,
// with --size they are as given, and with neither they are 1920 by 1080. The panel is the page's own, which is drawn smaller on a smaller page.
// The list is kept beside this file when no --name is given: shell-film-captions.json, or shell-film-captions-960x540.json for --size 960x540.
// The lines and their frames are the ones the film gives (timedLines of src/copy.ts); the phrases are those of src/audio/standin.ts; the panel is the one of src/ui/said.ts.
// The shout's panel leaves when the camera's rise begins: riseAfterFire() of src/ui/rise.ts after the fire mark's frame in cut/CUTLIST.json.
// --proof lays them over a kept still of the careers page held for the length asked, to show the timing; it is not the film.
// The holes: on a frame where the arrow's solid parts stand in front of a phrase's panel, that frame gets its own picture of the panel with the arrow's shape cut out of it,
// and the phrase's picture is not laid on that frame. Every frame of every phrase is looked at without drawing it (the arrow's box against the panel's);
// the frames found are drawn at --tier (the tier of the film the captions are laid over, final when not given) with --assets, and the arrow's cover is read from the same samples.
// A loud phrase, the shout, gets none: holed() of src/ui/hole.ts.
// --holes looks only in those frames, --no-holes in none, --frames keeps each such frame of the film beside its picture. Every other picture is what it was.
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { args, at, config, readJson, writeJson } from '../../tools/lib/paths.mjs'

const a = args()
const c = config()
const stop = (line) => {
  console.error(`captions: ${line}`)
  process.exit(1)
}
const probe = (file, entries) => execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', `stream=${entries}`, '-of', 'csv=p=0', file]).toString().trim().split(',')
const onto = typeof a.onto === 'string' ? path.resolve(a.onto) : null
if (onto && !fs.existsSync(onto)) stop(`there is no film at ${a.onto}`)
const film = onto ? probe(onto, 'width,height,r_frame_rate') : null
const rate = film ? film[2].split('/').map(Number) : null
const fps = typeof a.fps === 'string' && Number.isFinite(Number(a.fps)) ? Number(a.fps) : rate ? rate[0] / (rate[1] || 1) : c.film.fps
const name = typeof a.name === 'string' ? a.name : 'shell-film-captions'
const until = typeof a.until === 'string' && Number.isFinite(Number(a.until)) ? Number(a.until) : Infinity
const PAGE = { width: 1920, height: 1080 }
const asked = typeof a.size === 'string' ? /^(\d+)x(\d+)$/.exec(a.size) : null
if (typeof a.size === 'string' && !asked) stop('--size is a width and a height in pixels, as in 960x540')
const SIZE = film ? { width: Number(film[0]), height: Number(film[1]) } : asked ? { width: Number(asked[1]), height: Number(asked[2]) } : PAGE
if (film && asked && (SIZE.width !== Number(asked[1]) || SIZE.height !== Number(asked[2]))) stop(`--size ${a.size} is not the size of the film, ${SIZE.width} by ${SIZE.height}`)
const sized = asked && !film && typeof a.name !== 'string' ? `${SIZE.width}x${SIZE.height}` : ''
const work = at('out', 'work', typeof a.name === 'string' ? `captions-${a.name}` : sized ? `captions-${sized}` : 'captions')
fs.mkdirSync(work, { recursive: true })
if (SIZE.width * PAGE.height !== SIZE.height * PAGE.width) stop(`a picture of ${SIZE.width} by ${SIZE.height} is not the shape of the page, ${PAGE.width} by ${PAGE.height}`)

const { logic } = await import('../../tools/lib/logic.mjs')
const { load, close } = await logic()
const copy = await load('/src/copy.ts')
const cues = await load('/src/audio/cues.ts')
const standin = await load('/src/audio/standin.ts')
const rise = await load('/src/ui/rise.ts')
const metrics = await load('/src/shell/metrics.ts')
const said = await load('/src/ui/said.ts')
const hole = await load('/src/ui/hole.ts')
const holeWords = await load('/src/ui/hole-words.ts')
const settled = readJson(at('content', 'narration.json'))
const drafts = fs.existsSync(at('content', 'narration-drafts.json')) ? readJson(at('content', 'narration-drafts.json')).film ?? {} : {}
const script = { ...settled, film: { ...settled.film, ...Object.fromEntries(Object.entries(drafts).filter(([beat, ls]) => ls.length && !(settled.film[beat]?.length))) } }
const lines = copy.timedLines((await load('/src/config.ts')).config, script).map((l) => ({ id: cues.filmLineId(l.beat, l.index), frame: Math.round(l.start * fps) })).filter((l) => l.frame < until * fps)
// Each phrase lies where the live site's panel lies on the page it is said over: `CAPTION.lowOn` for the boss page and the decision page, `CAPTION.low` elsewhere.
// A line that filmLinePage names a place of its own for lies at that place of `CAPTION.lowOn`: above the keyboard of step 1, and low on the boss page under the arrow's way down.
// A line set off by the turn of the page (line 9) is given the place of the page turned to for the whole of it, the half second of the turn too.
const unitOf = (key) => c.film.beats.find((b) => b.id === key.slice(0, key.lastIndexOf('.')))?.unit ?? ''
// The film's marks by frame are the cut list's (cut/CUTLIST.json, made by npm run cut). A line whose row has steps.hidesOnRise leaves riseAfterFire() after its last mark: see filmCaptions.
const cutFile = at('cut', 'CUTLIST.json')
const cut = fs.existsSync(cutFile) ? readJson(cutFile) : { fps, events: [] }
const hideNames = new Set(Object.values(cues.spoken).filter((row) => row.steps?.hidesOnRise).map((row) => row.steps.last))
const marks = cut.events.filter((e) => hideNames.has(e.name)).map((e) => ({ name: e.name, frame: Math.round(e.frame * fps / cut.fps) }))
// On the careers page a phrase takes its place by the page's scroll at its first frame (careersCaptionLow of src/ui/said.ts) and keeps it.
// The scroll is the film's own. A line set off by the turn of the page (line 9) begins while the page before is still on screen and runs through the turn:
// the careers page does not stand at its top under it, so it keeps the usual low place.
const stageOf = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const filmStage = new stageOf.Stage({ mode: 'film', flow: stageOf.wholeFilmFlow(), pages, driver: new stageOf.ScriptDriver(), film: { arrive: false, leave: false } })
let stepped = 0
const scrollAt = (frame) => {
  const need = Math.ceil((frame / fps + 1) * c.sim.stepHz)
  if (need > stepped) {
    filmStage.advance(need - stepped)
    stepped = need
  }
  return filmStage.frameAt(frame / fps).scroll
}
const shown = await load('/src/ui/shown.ts')
// The words on screen of the film are its own: content/film-screen.json. A line with an entry there is shown by that entry and not by its voice text.
const screenFile = readJson(at('content', 'film-screen.json'))
const notShown = []
const cutMarks = cut.events.map((e) => ({ name: e.name, beat: e.beat, frame: shown.markFrame(e.seconds, fps), listFrame: Math.round(e.frame * fps / cut.fps) }))
// A line no take is laid for (marked in the screen file) is no line of the film's list: it stands on its mark of the cut list, at the place of its page or the place it names.
// It is not shown where it would stand on a frame a phrase of a spoken line stands on.
const voiced = shown.screenCaptions(standin.filmCaptions(lines, fps, undefined, marks), lines, fps, screenFile, cutMarks, notShown)
const unvoiced = shown.markedCaptions(screenFile, fps, cutMarks, notShown, voiced).filter((cap) => cap.first < until * fps)
const caps = [...voiced, ...unvoiced].sort((p, q) => p.first - q.first).map(({ place, ...cap }) => {
  const unit = unitOf(cap.key)
  const page = place ?? cues.filmLinePage(cap.key, unit)
  if (page !== 'marketing' || cues.unitPage[unit] !== page) return { ...cap, page, lowerEdgeY: screenFile.places?.lowerEdge[page] ?? said.captionLow(page) }
  const scroll = Math.round(scrollAt(cap.first) * 10) / 10
  return { ...cap, page, scroll, lowerEdgeY: said.careersCaptionLow(scroll) }
}).map((cap) => {
  const right = shown.asideRight(screenFile, cap)
  return right ? { ...cap, right } : cap
})
const middle = (screenFile.places?.aside ?? []).filter((p) => !caps.some((cap) => cap.right && cap.key === p.key && cap.phrase === p.phrase))
const fonts = [...metrics.FONTS]
const low = said.CAPTION.low
await close()

const { build } = await import('vite')
const { serve } = await import('../../tools/lib/serve.mjs')
const { launch } = await import('../../tools/lib/browser.mjs')
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'shell-film-captions-'))
await build({ root: at(), configFile: false, logLevel: 'silent', publicDir: false, build: { outDir: dir, emptyOutDir: false, target: 'es2022', minify: false, lib: { entry: { said: at('src', 'ui', 'said.ts'), metrics: at('src', 'shell', 'metrics.ts') }, formats: ['es'] } } })
const js = (name) => fs.readdirSync(dir).find((f) => f.startsWith(name) && /\.m?js$/.test(f))
const css = fs.readdirSync(dir).filter((f) => f.endsWith('.css'))
fs.writeFileSync(path.join(dir, 'index.html'), `<!doctype html><meta charset="utf-8"><title>captions</title>${css.map((f) => `<link rel="stylesheet" href="./${f}">`).join('')}<body style="margin:0;background:transparent"><script type="module">
import { makeCaption } from './${js('said')}'
import { registerFont } from './${js('metrics')}'
for (const name of ${JSON.stringify(fonts)}) registerFont(name, await (await fetch('./fonts/' + name + '.json')).json())
let line = null
const panel = makeCaption(() => ({ now: 1, lines: line ? [line] : [] }))
window.show = async (words, loud, low, step, whole, right) => {
  line = null
  panel.wake()
  for (let i = 0; i < 2; i++) await new Promise((r) => requestAnimationFrame(r))
  panel.place(low)
  line = { id: words, words, start: 0, end: 2, loud, ...(step ? { step, whole } : {}) }
  panel.wake()
  for (let i = 0; i < 6; i++) await new Promise((r) => requestAnimationFrame(r))
  const el = document.querySelector('[data-narrator-caption]')
  el.style.translate = right ? (right * window.innerWidth / ${PAGE.width}) + 'px' : ''
  await new Promise((r) => requestAnimationFrame(r))
  const b = el.getBoundingClientRect()
  return { words: el.textContent, glyphs: el.querySelector('svg, canvas, span') !== null, box: [b.left, b.top, b.width, b.height].map((v) => Math.round(v * 10) / 10) }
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
  for (const [i, cap] of caps.entries()) {
    const seen = await page.evaluate(([w, l, y, st, wh, r]) => window.show(w, l, y, st, wh, r), [cap.words, cap.loud, cap.lowerEdgeY, cap.step ?? null, cap.whole ?? null, cap.right ?? 0])
    const file = path.join(work, `${String(i).padStart(3, '0')}-${cap.key}-${cap.phrase}.png`)
    await page.screenshot({ path: file, omitBackground: true })
    list.push({ ...cap, file: path.relative(at(), file), panel: seen })
  }
  if (errors.length) console.log(`captions: page errors: ${errors.join('; ')}`)
  await context.close()
} finally {
  await launched.browser.close()
  await site.close()
}

const outside = list.filter((x) => x.panel.box[0] < 0 || x.panel.box[1] < 0 || x.panel.box[0] + x.panel.box[2] > SIZE.width || x.panel.box[1] + x.panel.box[3] > SIZE.height).map((x) => `${x.key} phrase ${x.phrase}`)
const holes = []
const tier = typeof a.tier === 'string' ? a.tier : 'final'
const assets = typeof a.assets === 'string' ? a.assets : 'full'
const span = typeof a.holes === 'string' ? /^(\d+)-(\d+)$/.exec(a.holes) : null
if (typeof a.holes === 'string' && !span) stop('--holes is a first and a last frame of the film, as in 8685-8745')
const looked = { phrases: 0, frames: 0, met: 0 }
const sparedSeen = []
if (!a['no-holes'] && list.length) {
  const format = Object.values(c.formats).find((f) => f.width === SIZE.width && f.height === SIZE.height)
  if (!format) stop(`no format of the film is ${SIZE.width} by ${SIZE.height}: give --no-holes`)
  if (fps !== c.film.fps) stop(`the holes are looked for in the film's own frames, ${c.film.fps} a second, not ${fps}: give --no-holes`)
  const { openSession, readCanvas } = await import('../../tools/lib/capture.mjs')
  const sharp = (await import('sharp')).default
  const session = await openSession({ format: format.id, assets, mode: 'capture' })
  const k = PAGE.width / SIZE.width
  try {
    for (const [i, x] of list.entries()) {
      const frames = []
      for (let f = Math.max(x.first, span ? Number(span[1]) : 0); f <= Math.min(x.last, span ? Number(span[2]) : Infinity); f++) frames.push(f)
      if (!frames.length || !hole.holed(x)) continue
      const panel = { x: x.panel.box[0] * k, y: x.panel.box[1] * k, width: x.panel.box[2] * k, height: x.panel.box[3] * k }
      const met = await session.page.evaluate(([fr, p]) => window.captionHole.probe(fr, p), [frames, panel])
      looked.phrases++
      looked.frames += frames.length
      looked.met += met.length
      if (!met.length) continue
      const whole = await sharp(at(x.file)).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
      if (whole.info.width !== SIZE.width || whole.info.height !== SIZE.height) stop(`${x.file} is not ${SIZE.width} by ${SIZE.height}`)
      for (const frame of met) {
        const got = await session.page.evaluate(async ([f, p, t]) => {
          window.showcase.setDiagnostic('beauty')
          window.captionHole.set(p)
          try {
            await window.showcase.renderFilmFrame(f, t)
            return window.captionHole.read()
          } finally {
            window.captionHole.set(null)
          }
        }, [frame, panel, tier])
        if (!got) continue
        const cover = Buffer.from(got.cover, 'base64')
        const data = Buffer.from(whole.data)
        const words = holeWords.wordsBox({ x: x.panel.box[0], y: x.panel.box[1], width: x.panel.box[2], height: x.panel.box[3] }, 1 / k)
        let cut = 0
        let spared = 0
        for (let y = 0; y < got.height; y++) {
          for (let u = 0; u < got.width; u++) {
            const j = ((got.y + y) * SIZE.width + got.x + u) * 4 + 3
            const open = hole.holeAlpha(data[j], cover[y * got.width + u])
            const kept = open !== data[j] && holeWords.inWords(got.x + u, got.y + y, words)
            if (kept) spared++
            const solid = kept ? data[j] : open
            if (solid !== data[j]) cut++
            data[j] = solid
          }
        }
        if (spared) sparedSeen.push({ key: x.key, phrase: x.phrase, frame, spared })
        if (!cut) continue
        const stem = path.join(work, `${String(i).padStart(3, '0')}-${x.key}-${x.phrase}`)
        await sharp(data, { raw: { width: SIZE.width, height: SIZE.height, channels: 4 } }).png().toFile(`${stem}-hole-${frame}.png`)
        if (a.frames) fs.writeFileSync(`${stem}-frame-${frame}.png`, await readCanvas(session.page))
        holes.push({ phrase: i, key: x.key, frame, file: path.relative(at(), `${stem}-hole-${frame}.png`), box: [got.x, got.y, got.width, got.height], pixels: cut, spared })
      }
    }
    if (session.problems.length) console.log(`captions: the film's page said: ${session.problems.join('; ')}`)
  } finally {
    await session.close()
  }
}
const pictures = [...list, ...holes].map((x) => x.file)
const filter = hole.holeFilter(list, holes)
const record = {
  made: `node pipeline/change002/shell-film-captions.mjs${Number.isFinite(until) ? ` --until ${until}` : ''}${typeof a.fps === 'string' ? ` --fps ${fps}` : ''}${asked ? ` --size ${a.size}` : ''}${onto ? ` --onto ${a.onto}` : ''}`, browser: launched.version, fps, size: SIZE,
  drawn: 'each picture is drawn at this size, the size of the film it is laid over, and is laid without scaling; lowerEdgeY and lowerEdgeYOn are in pixels of the 1920 by 1080 page, each box is in pixels of the picture',
  outside, lowerEdgeY: low, lowerEdgeYOn: said.CAPTION.lowOn,
  note: 'every line is a silent stand-in; a line with draft true is a draft', lines, captions: list,
  screen: { what: 'the words on screen are the film\'s own, content/film-screen.json: a line with an entry there is shown by its phrases and not by its voice text, each from its seconds after the line\'s first frame or from its mark of the cut list, with voice saying what is heard under it; none: the lines whose list is empty, of which nothing is shown; unvoiced: sentences of an approved text that the laid take does not speak, not shown; marked: approved texts with no take laid, shown with no voice from or up to a mark of the cut list; notShown: phrases whose mark the cut list does not have, those of a marked line that would stand over a phrase of a spoken line, and those of a marked line the file holds back, with why in held', source: 'content/film-screen.json', none: lines.map((l) => l.id.slice(5)).filter((key) => screenFile.lines[key]?.phrases.length === 0), unvoiced: lines.map((l) => l.id.slice(5)).filter((key) => screenFile.lines[key]?.unvoiced?.length).map((key) => ({ key, line: screenFile.lines[key].line, words: screenFile.lines[key].unvoiced })), marked: (screenFile.marked ?? []).map((l) => ({ line: l.line, key: l.key, mark: l.begins ?? l.ends, shown: unvoiced.some((cap) => cap.key === l.key) })), notShown },
  hides: { what: 'a line whose row has steps.hidesOnRise (src/audio/cues.ts) leaves riseAfterFire seconds after the first of these marks of the cut list from its own first frame on; frames at the frames a second of this list', riseAfterFire: rise.riseAfterFire(), names: [...hideNames], marks },
  holes: {
    what: 'a frame of the film on which the arrow stands in front of a phrase\'s panel has its own picture: the phrase\'s with the shape of the arrow\'s solid parts cut out, laid on that frame in the phrase\'s place; box is where the arrow was looked for and pixels how many of the panel\'s it took, both in pixels of the picture',
    looked: a['no-holes'] ? 'not looked for' : `${looked.frames} frames of ${looked.phrases} phrases${span ? `, frames ${span[1]} to ${span[2]} only` : ''}; the arrow's box was at a panel's on ${looked.met}, drawn at the ${tier} tier with the ${assets} assets`,
    frames: holes,
    words: holeWords.WORDS_WHOLE,
    spared: holeWords.sparedCaptions(sparedSeen, SIZE.width)
  },
  pictures, filter, filterUse: `ffmpeg -i FILM -i each of pictures in order -filter_complex FILTER -map [v${pictures.length}] -map 0:a? ...; n is the frame of the film`
}
const lay = (film, out, fit = false) => execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...film, ...pictures.flatMap((file) => ['-i', at(file)]), '-filter_complex', fit ? `[0:v]scale=${SIZE.width}:${SIZE.height}[v0];${filter.replace('[0:v]', '[v0]')}` : filter, '-map', `[v${pictures.length}]`, '-r', String(fps), '-pix_fmt', 'yuv420p', out])
if (onto && list.length) {
  const out = typeof a.out === 'string' ? path.resolve(a.out) : path.join(work, 'captioned.mp4')
  lay(['-i', onto], out)
  record.laidOver = { film: a.onto, out: path.relative(at(), out) }
}
if (a.proof && list.length) {
  const seconds = Number.isFinite(until) ? until : Math.ceil((list[list.length - 1].last + 1) / fps)
  const out = path.join(work, 'proof.mp4')
  lay(['-loop', '1', '-framerate', String(fps), '-t', String(seconds), '-i', at('out', 'stills', 'key-marketing-top-hd-final.jpg')], out, true)
  const frames = Number(execFileSync('ffprobe', ['-v', 'error', '-count_frames', '-select_streams', 'v:0', '-show_entries', 'stream=nb_read_frames', '-of', 'csv=p=0', out]).toString().trim())
  record.proof = { what: 'the pictures laid over a kept still of the careers page, fitted to their size and held for the length asked: the timing of the captions, not the film', file: path.relative(at(), out), seconds, frames }
}
const listFile = typeof a.name === 'string' ? path.join(work, `${name}.json`) : at('pipeline', 'change002', sized ? `shell-film-captions-${sized}.json` : 'shell-film-captions.json')
writeJson(listFile, record)
if (outside.length) console.log(`captions: OUTSIDE THE PICTURE: ${outside.join(', ')}`)
for (const p of middle) console.log(`captions: ${p.key} phrase ${p.phrase} keeps the middle: it does not stand on frames ${p.frames[0]} to ${p.frames[1]}, the frames its place aside was counted on`)
console.log(`captions: ${list.length} phrases of ${lines.length} lines${Number.isFinite(until) ? ` that start in the first ${until} s` : ''}, drawn at ${SIZE.width} by ${SIZE.height} for ${fps} frames a second, pictures in ${path.relative(at(), work)}, list in ${path.relative(at(), listFile)}`)
for (const x of list) console.log(`  frames ${x.first} to ${x.last}${x.draft ? ' (draft)' : ''}, ${x.page}, box ${x.panel.box.join(' ')}: ${x.words}`)
for (const x of notShown) console.log(`captions: NOT SHOWN: "${x.words}" of ${x.key}: ${x.held ? x.held : x.over ? `it would stand over a phrase of ${x.over}` : `the cut list has no mark ${x.mark} for it`}`)
console.log(a['no-holes'] ? 'captions: holes not looked for' : `captions: holes: ${record.holes.looked}; ${holes.length} frames have their own picture${holes.length ? `: ${[...new Set(holes.map((h) => h.key))].join(', ')}, frames ${holes[0].frame} to ${holes[holes.length - 1].frame}` : ''}`)
if (!a['no-holes']) {
  if (!record.holes.spared.length) console.log('captions: spared: no hole lay in a words\' box')
  for (const s of record.holes.spared) console.log(`captions: spared: ${s.key} phrase ${s.phrase}: ${s.frames} frames, ${s.first} to ${s.last}, most ${s.most} px on ${s.mostOn}${s.standsOnHim ? ': STANDS ON HIM, to be moved, not cut' : ''}`)
}
