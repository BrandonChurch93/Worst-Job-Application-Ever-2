// node pipeline/change002/pinball-clip.mjs --from S --to S --dir D [--format F] [--tier T]: every film frame of step 3 from S to S seconds of the scene, as numbered pictures in D, named by the film frame; the last line gives the film frames and the ms a frame
import fs from 'node:fs'
import path from 'node:path'
import { args, config } from '../../tools/lib/paths.mjs'
import { openSession, readCanvas } from '../../tools/lib/capture.mjs'
import { filmPlan } from '../../tools/lib/film-plan.mjs'

const a = args()
const cfg = config()
const fps = cfg.film.fps
const unit = filmPlan(cfg).units.find((u) => u.id === 'pinball')
const first = unit.first + Math.round(Number(a.from ?? 0) * fps)
const last = unit.first + Math.round(Number(a.to ?? 1) * fps) - 1
const dir = String(a.dir ?? '/tmp/clip')
fs.mkdirSync(dir, { recursive: true })
const session = await openSession({ format: String(a.format ?? 'preview'), assets: 'full' })
const took = []
const now = () => Number(process.hrtime.bigint()) / 1e6
for (let f = first; f <= last; f += 1) {
  const t0 = now()
  await session.page.evaluate(async ([n, t]) => {
    window.showcase.setDiagnostic('beauty')
    await window.showcase.renderFilmFrame(n, t)
  }, [f, String(a.tier ?? 'draft')])
  took.push(now() - t0)
  fs.writeFileSync(path.join(dir, `${String(f - first).padStart(4, '0')}.png`), await readCanvas(session.page))
}
const later = took.slice(1).sort((x, y) => x - y)
console.log(`film frames ${first} to ${last} (${last - first + 1}), ms a frame after the first: median ${later[Math.floor(later.length / 2)].toFixed(0)}, least ${later[0].toFixed(0)}, most ${later[later.length - 1].toFixed(0)}; problems: ${[...new Set(session.problems)].join(' | ') || 'none'}`)
await session.close()
process.exit(0)
