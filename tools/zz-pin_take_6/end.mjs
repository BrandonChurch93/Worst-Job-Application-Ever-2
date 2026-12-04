// The end of the scene, searched: from HQ's revolving door, let go at every place of its circle (the throw runs along the circle), he flies by the take's
// own flight law over Corporate's lower board, turned like a mirror by all that is no kicker (the dead flippers too), until he falls into the drain
// between the flipper tips. Printed: the roads into the drain, their frames, and what he strikes on the way with the frames after the throw.
// node tools/zz-pin_take_6/end.mjs <pace, balls a second> <first angle> <last angle> <step> [least frames]     (angles: degrees round the door from its right side, the way it turns)
import { logic } from '../lib/logic.mjs'
import { makeSim } from '../../pipeline/change002/pinball-sim.mjs'
const { load, close } = await logic()
const L = await load('/src/table/layout.ts')
const g = 8, fps = 60, R = 0.5, Y = L.TIER_Y[0]
const S = makeSim(L, g, R, fps, () => L.FLIP.rest, Number(process.env.FINE ?? 16))
const [paceS, a0, a1, da, leastS] = process.argv.slice(2)
const pace = Number(paceS), least = Number(leastS ?? 0)
const door = L.holdOf('corporate.revolving'), head = L.railOf('chute.corporate').points[0]
const holds = L.table.holds.filter((h) => h.tier === 0 && h.kind === 'kicker')
const f = (p) => p[0].toFixed(2) + ',' + (p[1] - Y).toFixed(2)
const road = (p0, v0) => {
  let p = p0, v = v0, skip = null, t = 0, low = Math.hypot(v0[0], v0[1])
  const seen = [], out = new Set()
  for (let i = 0; i < 7; i++) {
    const h = S.fly(p, v, 0, t, 1.5, skip)
    const T = h ? h.T : 1.5
    // the drain: his middle comes down to the head of the chute before he touches anything
    const B = v[1], C = p[1] - head[1]
    const u = (-B + Math.sqrt(B * B - 2 * g * C)) / g
    if (u > 0 && u < T) { const x = p[0] + v[0] * u; if (Math.abs(x - head[0]) > 1.3) return { seen, end: 'off the board', T: t + u }; return { seen, end: 'drain', x, T: t + u, low, v: [v[0], v[1] + g * u] } }
    if (!h) return { seen, end: 'no end in the time', T: t }
    // a kicker's circle on the way (the door again, HQ's doors): not an honest mirror road
    for (let k = 1; k <= 24; k++) { const w = (h.T * k) / 24, q = [p[0] + v[0] * w, p[1] + v[1] * w + 0.5 * g * w * w]; for (const o of holds) { const far = Math.hypot(q[0] - o.c[0], q[1] - o.c[1]) - o.r - (o.id === door.id ? R : 0); if (far > 0) out.add(o.id); else if (far < -0.02 && (out.has(o.id) || o.id !== door.id)) return { seen, end: 'into ' + o.id, T: t + w } } }
    t += h.T
    seen.push({ id: h.th.id, at: h.p, T: t, off: Math.acos(Math.min(1, Math.abs(h.v[0] * h.n[0] + h.v[1] * h.n[1]) / Math.hypot(h.v[0], h.v[1]))) * 180 / Math.PI, pace: Math.hypot(h.v[0], h.v[1]) })
    low = Math.min(low, Math.hypot(h.v[0], h.v[1]))
    if (h.th.kind === 'sling') return { seen, end: 'kicker ' + h.th.id, T: t }
    const d = h.v[0] * h.n[0] + h.v[1] * h.n[1]
    v = [h.v[0] - 2 * d * h.n[0], h.v[1] - 2 * d * h.n[1]]
    p = h.p
    skip = h.th
  }
  return { seen, end: 'more turns', T: t }
}
const from = (a, pace) => { const th = (a * Math.PI) / 180; return road([door.c[0] + door.r * Math.cos(th), door.c[1] + door.r * Math.sin(th)], [-Math.sin(th) * pace, Math.cos(th) * pace]) }
// node tools/zz-pin_take_6/end.mjs solve <pace> <angle> <frames between the blows, and from the last to the drain ...>: pace and angle are turned until the
// first two of those counts are whole as asked; printed with what is left over
if (paceS === 'solve') {
  let [v, a, ...want] = process.argv.slice(3).map(Number)
  const gaps = (r) => r.end !== 'drain' ? null : [...r.seen.map((x) => x.T), r.T].map((x, i, l) => (i ? (x - l[i - 1]) * fps : x * fps))
  let r0 = from(a, v), key = r0.seen.map((x) => x.id).join('>') + r0.end
  for (let i = 0; i < 30; i++) {
    const g0 = gaps(r0)
    const e = [g0[1] - want[0], g0[2] - want[1]]
    if (Math.hypot(e[0], e[1]) < 1e-7) break
    const ga = gaps(from(a + 1e-4, v)), gv = gaps(from(a, v + 1e-4))
    if (!ga || !gv) throw new Error('The road is lost beside ' + a + ' degrees, ' + v + ' balls a second')
    const J = [[(gv[1] - g0[1]) / 1e-4, (ga[1] - g0[1]) / 1e-4], [(gv[2] - g0[2]) / 1e-4, (ga[2] - g0[2]) / 1e-4]]
    const det = J[0][0] * J[1][1] - J[0][1] * J[1][0]
    let dv = -(e[0] * J[1][1] - e[1] * J[0][1]) / det, dA = -(J[0][0] * e[1] - J[1][0] * e[0]) / det
    let k = 1
    for (; k > 1e-3; k /= 2) { const r = from(a + dA * k, v + dv * k); if (r.end === 'drain' && r.seen.map((x) => x.id).join('>') + r.end === key) { r0 = r; break } }
    if (k <= 1e-3) throw new Error('No step keeps the road from ' + a + ' degrees, ' + v + ' balls a second; the counts there ' + g0.map((x) => x.toFixed(3)))
    a += dA * k; v += dv * k
  }
  console.log('degrees', a, 'pace', v, 'of full', (v / 36).toFixed(4), 'counts', gaps(r0).map((x) => x.toFixed(6)).join(' '), 'frames in all', (r0.T * fps).toFixed(4), 'x past the head', (r0.x - head[0]).toFixed(3), 'least pace of full', (r0.low / 36).toFixed(3), 'pace into the drain', Math.hypot(r0.v[0], r0.v[1]).toFixed(2))
  for (const x of r0.seen) console.log(' ', x.id, f(x.at), 'frames after the throw', (x.T * fps).toFixed(4), 'off its square', x.off.toFixed(1), 'pace', x.pace.toFixed(2))
  await close()
  process.exit(0)
}
let last = ''
for (let a = Number(a0); a <= Number(a1) + 1e-9; a += Number(da)) {
  const th = (a * Math.PI) / 180
  const X = [door.c[0] + door.r * Math.cos(th), door.c[1] + door.r * Math.sin(th)]
  const r = road(X, [-Math.sin(th) * pace, Math.cos(th) * pace])
  if (r.end !== 'drain' && least > 0) continue
  if (r.end === 'drain' && r.T * fps < least) continue
  const key = r.seen.map((x) => x.id).join(' > ') + ' > ' + r.end
  console.log(a.toFixed(2), key === last && least === 0 ? '  same' : '| ' + r.seen.map((x) => x.id.replace('corporate.', '') + '@' + f(x.at) + ' +' + (x.T * fps).toFixed(1) + ' off ' + x.off.toFixed(0)).join(' > ') + ' > ' + r.end, r.end === 'drain' ? 'x ' + (r.x - head[0]).toFixed(2) + ' frames ' + (r.T * fps).toFixed(1) + ' least pace ' + (r.low / 36).toFixed(2) : '')
  last = key
}
await close()
