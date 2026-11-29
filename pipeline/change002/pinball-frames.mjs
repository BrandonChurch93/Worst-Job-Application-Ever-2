// node pipeline/change002/pinball-frames.mjs --from S --to S [--every K] [--name N] [--columns C] [--format F] [--at S,S,S] [--diag V]: a sheet of film frames in a row of step 3, from and to in seconds of the scene, every K-th frame, or the frames at the seconds given.
import fs from 'node:fs'
import path from 'node:path'
import { args, at, config } from '../../tools/lib/paths.mjs'
import { openSession, readCanvas } from '../../tools/lib/capture.mjs'
import { filmPlan } from '../../tools/lib/film-plan.mjs'
import { composeSheet } from '../../tools/lib/film-sheet.mjs'

const a = args()
const cfg = config()
const plan = filmPlan(cfg)
const fps = cfg.film.fps
const unit = plan.units.find((u) => u.id === 'pinball')
const every = Number(a.every ?? 1)
const first = unit.first + Math.round(Number(a.from ?? 0) * fps)
const last = unit.first + Math.round(Number(a.to ?? 1) * fps)
const session = await openSession({ format: String(a.format ?? 'preview'), assets: 'full' })
const tiles = []
const took = []
const now = () => Number(process.hrtime.bigint()) / 1e6
const list = a.at ? String(a.at).split(',').map((t) => unit.first + Math.round(Number(t) * fps)) : []
for (let f = first; f <= last; f += every) list.push(f)
for (const f of a.at ? list.slice(0, String(a.at).split(',').length) : list) {
  const t0 = now()
  await session.page.evaluate(async ([n, t, d]) => {
    window.showcase.setDiagnostic(d)
    await window.showcase.renderFilmFrame(n, t)
  }, [f, String(a.tier ?? 'draft'), String(a.diag ?? 'beauty')])
  took.push(now() - t0)
  tiles.push({ png: await readCanvas(session.page), label: `${((f - unit.first) / fps).toFixed(2)} s` })
  if (a.tiles) {
    fs.mkdirSync(String(a.tiles), { recursive: true })
    fs.writeFileSync(path.join(String(a.tiles), `${String(a.name ?? 'frames')}-${((f - unit.first) / fps).toFixed(2)}.png`), tiles[tiles.length - 1].png)
  }
}
const later = took.slice(1).sort((x, y) => x - y)
if (later.length > 0) console.log(`ms a frame after the first: median ${later[Math.floor(later.length / 2)].toFixed(0)}, least ${later[0].toFixed(0)}, most ${later[later.length - 1].toFixed(0)}, over ${later.length} frames`)
const file = at('out', 'work', 'sheets', `pinball-${String(a.name ?? 'frames')}.jpg`)
const g = await composeSheet(tiles, file, { edge: Number(a.edge ?? 1200), heading: a.at ? `step 3, at ${a.at} s` : `step 3, ${a.from} s to ${a.to} s, every ${every} frame of ${fps}`, columns: Number(a.columns ?? 0) })
console.log(`wrote ${path.relative(at(), file)}: ${tiles.length} pictures, ${g.width} by ${g.height}; problems: ${[...new Set(session.problems)].join(' | ') || 'none'}`)
await session.close()
process.exit(0)
