// Trace of the seam at film frame 6798: the draw list of the page reached in a long session against a fresh one. No pictures.
import { config } from './lib/paths.mjs'
import { logic } from './lib/logic.mjs'
import { stageOf } from './lib/film-simcache.mjs'
const cfg = config()
const site = await logic()
const S = await site.load('/src/stage/stage.ts')
const { pages } = await site.load('/src/pages/index.ts')
let first = 0
for (const u of cfg.film.units) { if (u.id === 'pinball') break; first += Math.round(u.seconds * cfg.film.fps) }
const fps = cfg.film.fps
const open = cfg.film.shutterDegrees / 360 / fps
const tOf = (f) => (f - first) / fps
const frame = Number(process.argv[2] ?? 6798)
const from = Number(process.argv[3] ?? 6502)
const by = Number(process.argv[4] ?? 2)
const shots = (stage, f) => { const out = []; for (const s of [0, 0.25, 0.5, 0.75, 1]) out.push(stage.frameAt(tOf(f) + s * open)); return out }
const fresh = stageOf(S, pages, 'pinball')
fresh.seek(tOf(frame))
const A = shots(fresh, frame)
const long = stageOf(S, pages, 'pinball')
for (let f = from; f < frame; f += by) { long.seek(tOf(f)); shots(long, f) }
long.seek(tOf(frame))
const B = shots(long, frame)
console.log(`first frame of pinball ${first}; frame ${frame}; session from ${from} by ${by}; state hash fresh ${fresh.hash()} long ${long.hash()}`)
for (let k = 0; k < A.length; k++) {
  const a = new Map(A[k].list.map((s) => [s.id, JSON.stringify(s)]))
  const b = new Map(B[k].list.map((s) => [s.id, JSON.stringify(s)]))
  const diff = []
  for (const [id, t] of a) if (b.get(id) !== t) diff.push(id + (b.has(id) ? '' : ' (only fresh)'))
  for (const id of b.keys()) if (!a.has(id)) diff.push(id + ' (only long)')
  console.log(`shutter ${k}: shapes fresh ${a.size} long ${b.size}; differing ${diff.length}: ${diff.slice(0, 40).join(', ')}`)
  if (k === 0 && diff.length) { const id = diff[0].split(' ')[0]; console.log('FRESH ' + (a.get(id) ?? '').slice(0, 700)); console.log('LONG  ' + (b.get(id) ?? '').slice(0, 700)) }
}
const cam = (x) => JSON.stringify({ c: x.cursor, v: x.view, t: x.turn, s: x.scroll })
console.log('cursor and view equal at shutter 0: ' + (cam(A[0]) === cam(B[0])))
await site.close()
