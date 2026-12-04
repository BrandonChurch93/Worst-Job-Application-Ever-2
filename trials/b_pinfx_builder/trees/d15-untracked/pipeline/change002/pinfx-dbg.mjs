// node pipeline/change002/pinfx-frames.mjs --event KIND [--id ID] [--nth N] [--ball B] [--format hd|preview] [--also kind:nth:after,...] [--before F] [--count 12] [--every 1] [--frames F,F,...] [--crop W,H] [--shrink S] [--centre X,Y] [--columns 6] [--whole F,F] [--name N] [--tier draft] [--keep] [--again]: a sheet of film frames in a row of the pinball scene, starting at an event of src/pages/step3/film-events.json (never at a frame number), drawn at 1920 by 1080 and shown as crops at real size round the ball, with whole frames under them (--whole F,F picks which) and the film frame written on every picture. --event KIND takes the N-th event of that kind (of ball B when given), --before F starts F frames ahead of it. The sheet is a PNG of at most 1.15 megapixels and 1500 pixels across, in out/work/sheets/pinfx-NAME.png; --keep also writes the whole frames into out/work/pinfx/NAME/, and --again lays the sheet out from those without drawing.
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'
import { args, at } from '../../tools/lib/paths.mjs'
import { openSession, readCanvas } from '../../tools/lib/capture.mjs'
import { label } from '../../tools/lib/image.mjs'

const a = args()
const events = JSON.parse(fs.readFileSync(at('src', 'pages', 'step3', 'film-events.json'), 'utf8')).events
const kind = String(a.event ?? 'firehouse-kick')
const pick = (k, id, ball) => events.filter((e) => e.kind === k && (id === undefined || e.id === id) && (ball === undefined || e.ball === Number(ball)))
const found = pick(kind, a.id === undefined ? undefined : String(a.id), a.ball)
const event = found[Number(a.nth ?? 1) - 1]
if (!event) {
  console.error(`no event "${kind}" number ${a.nth ?? 1} in film-events.json`)
  process.exit(1)
}
const list = a.frames ? String(a.frames).split(',').map(Number) : null
const count = list ? list.length : Number(a.count ?? 12)
const every = Number(a.every ?? 1)
const first = event.frame - Number(a.before ?? 0)
const [cw, ch] = String(a.crop ?? '224,248').split(',').map(Number)
const [cropW, cropH] = [cw, ch]
const shrink = Number(a.shrink ?? 1)
const columns = Number(a.columns ?? 6)
const name = String(a.name ?? kind)
const format = String(a.format ?? 'hd')
const session = a.again ? null : await openSession({ format, assets: 'full' })
const shots = []
const t0 = Date.now()
const dir = at('out', 'work', 'pinfx', name)
for (let i = 0; i < count; i++) {
  const f = list ? list[i] : first + i * every
  if (!session) {
    shots.push({ f, png: fs.readFileSync(path.join(dir, `${f}.png`)), cursor: JSON.parse(fs.readFileSync(path.join(dir, `${f}.json`), 'utf8')) })
    continue
  }
  const cursor = await session.page.evaluate(async ([n, t]) => {
    await window.showcase.renderFilmFrame(n, t)
    const c = window.showcase.filmState(n).cursor
    c.pfx = globalThis.__pfxDbg ?? null
    c.pfxCam = globalThis.__pfxCam ?? null
    return c
  }, [f, String(a.tier ?? 'draft')])
  const png = await readCanvas(session.page)
  shots.push({ f, png, cursor })
  if (a.keep) {
    fs.mkdirSync(dir, { recursive: true })
    fs.writeFileSync(path.join(dir, `${f}.png`), png)
    fs.writeFileSync(path.join(dir, `${f}.json`), JSON.stringify(cursor))
  }
}
const seconds = (Date.now() - t0) / 1000
// Whole frames beside the row: --also "kind:nth:after,kind:nth:after" names each by an event, its number among its kind and the frames after it.
const also = []
for (const word of a.also ? String(a.also).split(',') : []) {
  const [k, nth, after] = word.split(':')
  const e = pick(k)[Number(nth || 1) - 1]
  if (!e) continue
  const f = e.frame + Number(after || 0)
  const file = path.join(dir, `also-${f}.png`)
  if (session) {
    await session.page.evaluate(async ([n, t]) => { await window.showcase.renderFilmFrame(n, t) }, [f, String(a.tier ?? 'draft')])
    const png = await readCanvas(session.page)
    fs.mkdirSync(dir, { recursive: true })
    fs.writeFileSync(file, png)
    also.push({ f, png, note: `${k} + ${Number(after || 0)}` })
  } else also.push({ f, png: fs.readFileSync(file), note: `${k} + ${Number(after || 0)}` })
}
console.log('PROBLEMS: ' + (session ? [...new Set(session.problems)].join(' | ').slice(0, 6000) || 'none' : 'not drawn'))
const meta = await sharp(shots[0].png).metadata()
const W = meta.width
const H = meta.height
const LABEL = 20
const GAP = 4
const parts = []
const tw = Math.round(cropW * shrink)
const th = Math.round(cropH * shrink)
const rows = Math.ceil(count / columns)
const gridW = columns * (tw + GAP) + GAP
const gridH = rows * (th + LABEL + GAP) + GAP
parts.push({ input: await label(`pinfx: ${count} film frames in a row from the event "${kind}" (film frame ${event.frame}); ${cw === W && ch === H ? 'whole frames' : `crops of ${cw} by ${ch}`} ${shrink === 1 ? 'at real size' : `shown at ${shrink} of the size`} of the ${W} by ${H} drawing${a.centre ? ', all at one place' : cw === W ? '' : ', round the ball'}; tier ${a.tier ?? 'draft'}`, gridW, LABEL, { size: 13 }), left: 0, top: 0 })
for (let i = 0; i < shots.length; i++) {
  const s = shots[i]
  const c = s.cursor ?? {}
    const k = W / 1920
  const r0 = ((c.ballScreenPx ?? 0) / 2) * k
  const fixed = a.centre ? String(a.centre).split(',').map(Number) : null
  const cx = fixed ? fixed[0] : Math.round((c.ballX ?? c.x ?? 960) * k)
  const cy = Math.round(r0 > ch / 4 ? (c.ballY ?? 540) * k - r0 - ch * 0.2 : (c.ballY ?? c.y ?? 540) * k - ch * 0.12)
  const left = Math.max(0, Math.min(W - cw, cx - Math.round(cw / 2)))
  const top = Math.max(0, Math.min(H - ch, (fixed ? fixed[1] : cy) - Math.round(ch / 2)))
  const x = GAP + (i % columns) * (tw + GAP)
  const y = LABEL + GAP + Math.floor(i / columns) * (th + LABEL + GAP)
  parts.push({ input: await label(`film frame ${s.f}`, tw, LABEL, { size: 13 }), left: x, top: y })
  parts.push({ input: await sharp(s.png).extract({ left, top, width: cw, height: ch }).resize(tw, th).png().toBuffer(), left: x, top: y + LABEL })
}
// Whole frames under the crops: those asked for with --also, else three of the row; as many as fit in what is left of 1.15 megapixels.
const wholeH = Math.min(Math.floor((Math.floor(1150000 / gridW) - gridH - 2 * LABEL - 2 * GAP) / 2) * 2, Number(a.wholeHeight ?? 9999))
const wholeW = Math.round((wholeH * W) / H)
const fit = wholeH >= 120 ? Math.max(1, Math.floor((gridW - GAP) / (wholeW + GAP))) : 0
const wholes = (also.length > 0 ? also : [shots[Math.min(shots.length - 1, 2)], shots[Math.min(shots.length - 1, 5)], shots[shots.length - 1]]).slice(0, fit)
for (let i = 0; i < wholes.length; i++) {
  const x = GAP + i * (wholeW + GAP)
  parts.push({ input: await label(`film frame ${wholes[i].f}, whole${wholes[i].note ? ` (${wholes[i].note})` : ''}`, wholeW, LABEL, { size: 13 }), left: x, top: LABEL + gridH })
  parts.push({ input: await sharp(wholes[i].png).resize(wholeW, wholeH).png().toBuffer(), left: x, top: 2 * LABEL + gridH })
}
const width = gridW
const height = LABEL + gridH + (wholes.length > 0 ? LABEL + wholeH + GAP : 0)
const file = at('out', 'work', 'sheets', `pinfx-${name}.png`)
fs.mkdirSync(path.dirname(file), { recursive: true })
await sharp({ create: { width, height, channels: 3, background: '#1b1b1d' } }).composite(parts).png({ compressionLevel: 9 }).toFile(file)
console.log(`wrote ${path.relative(at(), file)}: ${count} frames from ${first}, ${width} by ${height} (${((width * height) / 1e6).toFixed(2)} megapixels), ${(seconds / count).toFixed(1)} s a frame; cursor ${JSON.stringify(shots[0].cursor)}; problems: ${session ? [...new Set(session.problems)].join(' | ') || 'none' : 'not drawn again'}`)
if (session) await session.close()
process.exit(0)
