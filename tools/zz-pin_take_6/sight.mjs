// From the stand on the right Street flipper (the click's place): what he meets first when batted straight at each thing of the Street, by the take's own flight law.
import { logic } from '../lib/logic.mjs'
import { makeSim } from '../../pipeline/change002/pinball-sim.mjs'
const { load, close } = await logic()
const L = await load('/src/table/layout.ts')
const g = 8, fps = 60, R = 0.5, Y = L.TIER_Y[2]
const S = makeSim(L, g, R, fps, () => L.FLIP.rest)
const F = [10.754, 47.122]
const skip = S.thing(2, 'street.flipper.right')
const f = (p) => p[0].toFixed(2) + ',' + (p[1] - Y).toFixed(2)
const shot = (label, M, pace = 36) => {
  const d = [M[0] - F[0], M[1] - F[1]]
  const T = Math.hypot(d[0], d[1]) / pace
  const v = [d[0] / T, d[1] / T - 0.5 * g * T]
  const h = S.fly(F, v, 2, 0, T + 0.2, skip)
  console.log(label.padEnd(34), 'aim', f(M), 'frames', (T * fps).toFixed(1), '->', h ? h.th.id + ' at ' + f(h.p) + ' frames ' + (h.T * fps).toFixed(2) + ' square ' + h.n.map((x) => x.toFixed(2)) : 'nothing')
  return h
}
for (const t of L.table.targets.filter((x) => x.tier === 2 && x.kind === 'drop')) shot(t.id, [t.box[0] + t.box[2] + R, t.box[1] + t.box[3] / 2])
for (const y of [2.4, 2.6, 2.8, 3.0, 3.3, 3.7]) shot('police left face y ' + y, [14.25 - R, Y + y])
for (const x of [13.2, 13.45, 13.7]) shot('spinner x ' + x + ' then on', [x, Y + 0.8])
for (const x of [14.6, 15.2, 16.0]) shot('police under face x ' + x, [x, Y + 3.8 + R])
for (const x of [14.6, 15.2, 16.0]) shot('police roof from over x ' + x, [x, Y + 1.5])
await close()
