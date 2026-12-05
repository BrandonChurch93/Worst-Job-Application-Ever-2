// Scratch probe (never wired): which shapes of the draw list fall inside a box of the picture, for a lens given in the stage's own units.
// Arguments: the take's name, then eye x y z, aim x y z, field (degrees), then the box in a 960 by 540 picture: left, top, right, bottom.
import { partsAt, tableShapes } from '../kit/table-parts'
import { at } from '../clock'
import { BALL } from '../../../table/layout'
import { project, toWorld } from '../../../stage/camera'
const a = process.argv.slice(3).map(Number)
const n = at(process.argv[2]!)
const pose: any = { eye: [a[0], a[1], a[2]], target: [a[3], a[4], a[5]], up: [0, 0, 1], fov: a[6] }
const box = a.slice(7)
console.log('a ball is', BALL, 'units')
const out: [number, string][] = []
for (const s of tableShapes(partsAt(n)) as any[]) {
  if (s.kind === 'anchor' || s.kind === 'well') continue
  let lo = [Infinity, Infinity], hi = [-Infinity, -Infinity], depth = Infinity, ok = true
  for (const x of [s.x, s.x + s.w]) for (const y of [s.y, s.y + s.h]) for (const z of [s.z0 ?? 0, s.z1 ?? s.z0 ?? 0]) {
    const q = project(pose, toWorld(x, y, z), 960, 540)
    if (q.depth <= 0) { ok = false; continue }
    lo = [Math.min(lo[0]!, q.x), Math.min(lo[1]!, q.y)]; hi = [Math.max(hi[0]!, q.x), Math.max(hi[1]!, q.y)]; depth = Math.min(depth, q.depth)
  }
  if (!ok || hi[0]! < box[0]! || lo[0]! > box[2]! || hi[1]! < box[1]! || lo[1]! > box[3]!) continue
  out.push([depth, `${s.id} | part ${s.part} | kind ${s.kind} | in the picture ${lo[0]!.toFixed(0)}, ${lo[1]!.toFixed(0)} to ${hi[0]!.toFixed(0)}, ${hi[1]!.toFixed(0)} | nearest ${(depth / BALL).toFixed(1)} balls from the lens | place ${((s.x + s.w / 2) / BALL).toFixed(2)}, ${((s.y + s.h / 2) / BALL).toFixed(2)} | size ${(s.w / BALL).toFixed(2)} by ${(s.h / BALL).toFixed(2)} | z ${((s.z0 ?? 0) / BALL).toFixed(2)} to ${((s.z1 ?? s.z0 ?? 0) / BALL).toFixed(2)} ${s.fill ?? ''} rot ${s.rot ?? 0}`])
}
for (const [, t] of out.sort((p, q) => p[0] - q[0])) console.log(' ', t)
