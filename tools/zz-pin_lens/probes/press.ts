import { take } from '/home/user/workspace/wjae/src/scenes/pinball/kit/lens'
import { aim, seen, type V3 } from '/home/user/workspace/wjae/src/scenes/pinball/kit/lens/math'
import { floorZ } from '/home/user/workspace/wjae/src/table/layout'
const slam = take.frameOf('houseSlam'); const b = take.ballAt(slam); const rest: V3 = [b.x, b.y, b.z + 0.5]
const D = Number(process.argv[2] ?? 0.5), HW = Number(process.argv[3] ?? 1.0), CX = Number(process.argv[4] ?? 4.5)
const corners: V3[] = []
for (const i of [-1, 1]) for (const j of [0, 1]) corners.push([CX + i * HW, 41.47 - j * D * 0.866, Number(process.argv[5] ?? -0.94) + j * D * 0.5])
console.log('rest', rest.map((q) => q.toFixed(2)).join(','))
const look = (off: V3, fov: number, across: number, down: number) => {
  const eye: V3 = [rest[0] + off[0], rest[1] + off[1], floorZ(2) + off[2]]
  const v = { eye, at: aim(eye, rest, across, down, fov), fov }
  const me = seen(v, rest); const cs = corners.map((c) => seen(v, c))
  const top = Math.min(...cs.map((c) => c.y)), left = Math.min(...cs.map((c) => c.x)), right = Math.max(...cs.map((c) => c.x)), low = Math.max(...cs.map((c) => c.y))
  const dist = Math.hypot(off[0], off[1], floorZ(2) + off[2] - rest[2])
  return { size: me.ball, bottom: me.y + me.ball / 2, crown: me.y - me.ball / 2, top, low, left, right, dist }
}
const f = (q: number) => (q * 100).toFixed(1)
const show = (tag: string, off: V3, fov: number, across: number, down: number) => { const r = look(off, fov, across, down); console.log(`${tag} off ${off.map((q) => q.toFixed(2)).join(',')} fov ${fov} down ${down}: he ${f(r.size)}% bottom ${f(r.bottom)} crown ${f(r.crown)} | sign top ${f(r.top)} low ${f(r.low)} x ${f(r.left)}..${f(r.right)} | lens ${r.dist.toFixed(2)} balls off`) ; return r }
show('NOW   ', [0.2, 3.0, 1.9], 46, 0.52, 0.74)
// the press: the lens goes straight at him, the look set so the sign's top stays 2 in 100 under the picture's top where it can
const start: V3 = [0.2, 3.0, 1.9]
for (const k of [1.0, 0.95, 0.92, 0.9, 0.87, 0.85, 0.8, 0.75]) {
  const off: V3 = [start[0] * k, start[1] * k, 0.5 + (start[2] - 0.5) * k]
  for (const down of [0.74, 0.77, 0.8]) show(`k ${k}`, off, 46, 0.52, down)
}
