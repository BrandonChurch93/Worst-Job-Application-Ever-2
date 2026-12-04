import { take } from '/home/user/workspace/base/src/scenes/pinball/kit/lens/index'
import { eyeAt } from '/home/user/workspace/base/src/scenes/pinball/kit/lens/click'
import { between } from '/home/user/workspace/base/src/scenes/pinball/kit/lens/cover'
import { type V3 } from '/home/user/workspace/base/src/scenes/pinball/kit/lens/math'
import { TIER_Y, floorZ, table } from '/home/user/workspace/base/src/table/layout'
const G2 = floorZ(2)
const sr = table.slings.find((s) => s.id === 'street.sling.right')!
const n = take.frameOf('slingHazard')
const pts: V3[] = []
for (const [p, q] of [[sr.a, sr.b], [sr.b, sr.c], [sr.c, sr.a]] as const) for (let i = 0; i < 6; i++) for (const z of [0.05, 0.25, 0.5]) pts.push([p[0] + (q[0] - p[0]) * i / 6, p[1] + (q[1] - p[1]) * i / 6, G2 + z])
for (const dz of [0, 0.2, 0.4, 0.6, 0.8, 1.0, 1.4]) for (const dx of [0, -0.6, -1.2]) {
  const e = eyeAt(take, n + 1); const eye: V3 = [e[0] + dx, e[1], e[2] + dz]
  const hid = pts.filter((p) => between(eye, p, 0.02).some((t) => t.id.includes('flipper')))
  const byz = [0.05, 0.25, 0.5].map((z) => hid.filter((p) => Math.abs(p[2] - G2 - z) < 0.01).length)
  console.log(`eye ${eye[0].toFixed(2)},${(eye[1] - TIER_Y[2]!).toFixed(2)},${(eye[2] - G2).toFixed(2)}: hidden by a flipper at 0.05/0.25/0.5 up: ${byz.join('/')} of 18 each`)
}
