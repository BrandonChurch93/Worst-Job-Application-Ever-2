// node pipeline/change002/pinball-clip.mjs --from S --to S --dir D [--format F] [--tier T] [--fine S-S,S-S]: every film frame of step 3 from S to S seconds of the scene, as numbered pictures in D, counted from the first; the frames inside the seconds of `--fine` are drawn at the final setting; the last line gives the film frames and the ms a frame, the fine frames apart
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
const fine = String(a.fine ?? '').split(',').filter((r) => r.includes('-')).map((r) => r.split('-').map((v) => unit.first + Math.round(Number(v) * fps)))
const tierOf = (f) => (fine.some(([lo, hi]) => f >= lo && f <= hi) ? 'final' : String(a.tier ?? 'draft'))
const took = []
const tookFine = []
const now = () => Number(process.hrtime.bigint()) / 1e6
for (let f = first; f <= last; f += 1) {
  const t0 = now()
  await session.page.evaluate(async ([n, t]) => {
    window.showcase.setDiagnostic('beauty')
    await window.showcase.renderFilmFrame(n, t)
  }, [f, tierOf(f)])
  ;(tierOf(f) === 'final' && fine.length > 0 ? tookFine : took).push(now() - t0)
  console.log(`${f - first} ${tierOf(f)} ${(now() - t0).toFixed(0)}`)
  fs.writeFileSync(path.join(dir, `${String(f - first).padStart(4, '0')}.png`), await readCanvas(session.page))
}
const later = took.slice(1).sort((x, y) => x - y)
console.log(`film frames ${first} to ${last} (${last - first + 1}), ms a frame after the first: median ${later[Math.floor(later.length / 2)].toFixed(0)}, least ${later[0].toFixed(0)}, most ${later[later.length - 1].toFixed(0)}; problems: ${[...new Set(session.problems)].join(' | ') || 'none'}`)
const slow = [...tookFine].sort((x, y) => x - y)
if (slow.length > 0) console.log(`fine frames ${slow.length}, ms a frame: median ${slow[Math.floor(slow.length / 2)].toFixed(0)}, least ${slow[0].toFixed(0)}, most ${slow[slow.length - 1].toFixed(0)}`)
await session.close()
process.exit(0)
