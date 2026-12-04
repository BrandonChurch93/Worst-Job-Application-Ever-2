// The honest roads of the Street by the take's own flight law: from a place on a flipper, batted every way, he is turned like a mirror by all that is
// no kicker; the road ends on a flipper (home), on a slingshot (a kicker) or after four turns. Printed: the roads that hold the thing asked for.
// A road with no end in the time, or of more turns than five, is printed as far as it was followed.
// node tools/zz-pin_take_6/aim.mjs <left|right> <balls from the pivot along the flipper, or x,y of his middle> <pace> <first angle> <last angle> <step>   (this file: one place, one pace, a sweep of angles)
import { logic } from '../lib/logic.mjs'
import { makeSim } from '../../pipeline/change002/pinball-sim.mjs'
const { load, close } = await logic()
const L = await load('/src/table/layout.ts')
const g = 8, fps = 60, R = 0.5, Y = L.TIER_Y[2]
const S = makeSim(L, g, R, fps, () => L.FLIP.rest, 16)
const [side, where, paceS, a0, a1, da] = process.argv.slice(2)
const pace = Number(paceS)
const f = (p) => p[0].toFixed(2) + ',' + (p[1] - Y).toFixed(2)
const taper = (L.FLIP.tip - L.FLIP.radius) / L.FLIP_REACH
const onFlip = (fl, s) => {
  const side = fl.side === 'left' ? 1 : -1
  const a = (L.FLIP.rest * Math.PI) / 180
  const d = [side * Math.cos(a), Math.sin(a)]
  const n = [side * Math.sin(a), -Math.cos(a)]
  const k = R + L.FLIP.radius + taper * s + 1e-4
  return [fl.pivot[0] + d[0] * s + n[0] * k, fl.pivot[1] + d[1] * s + n[1] * k]
}
const sOf = (fl, p) => { const side = fl.side === 'left' ? 1 : -1; const a = (L.FLIP.rest * Math.PI) / 180; return (p[0] - fl.pivot[0]) * side * Math.cos(a) + (p[1] - fl.pivot[1]) * Math.sin(a) }
const spin = L.table.targets.find((x) => x.id === 'street.spinner').box
const road = (p0, v0, skip0) => {
  let p = p0, v = v0, skip = skip0, t = 0
  const seen = []
  for (let i = 0; i < 5; i++) {
    const h = S.fly(p, v, 2, t, 1.2, skip)
    if (!h) return { seen, end: 'no end in the time', T: t }
    // the spinner: his middle crosses its line while he overlaps it
    const ys = spin[1] + spin[3] / 2
    const A = 0.5 * g, B = v[1], C = p[1] - ys
    for (const u of [(-B - Math.sqrt(B * B - 4 * A * C)) / (2 * A), (-B + Math.sqrt(B * B - 4 * A * C)) / (2 * A)]) if (u > 0 && u < h.T) { const x = p[0] + v[0] * u; if (x > spin[0] - 0.3 && x < spin[0] + spin[2] + 0.3) seen.push('(spinner ' + x.toFixed(2) + ')') }
    t += h.T
    if (h.th.kind === 'flipper') return { seen, end: h.th.id, s: sOf(h.th.f, h.p), p: h.p, v: h.v, T: t }
    seen.push(h.th.id + '@' + f(h.p))
    if (h.th.kind === 'sling') return { seen, end: 'kicker', p: h.p, T: t }
    v = [h.v[0] - 2 * (h.v[0] * h.n[0] + h.v[1] * h.n[1]) * h.n[0], h.v[1] - 2 * (h.v[0] * h.n[0] + h.v[1] * h.n[1]) * h.n[1]]
    p = h.p
    skip = h.th
  }
  return { seen, end: 'more turns', T: t }
}
const fl = L.table.flippers.find((x) => x.tier === 2 && x.side === side)
const th = S.thing(2, fl.id)
const p = where.includes(',') ? where.split(',').map(Number) : onFlip(fl, Number(where))
let last = ''
for (let a = Number(a0); a <= Number(a1) + 1e-9; a += Number(da)) {
  const v = [Math.cos((a * Math.PI) / 180) * pace, Math.sin((a * Math.PI) / 180) * pace]
  const r = road(p, v, th)
  if (!r) continue
  const key = r.seen.map((x) => x.split('@')[0]).join(' > ') + ' > ' + r.end
  console.log(a.toFixed(3), key === last ? '  same' : '| ' + r.seen.join(' > ') + ' > ' + r.end, r.s === undefined ? '' : 's ' + r.s.toFixed(3), 'at', r.p ? f(r.p) : '', 'frames', (r.T * fps).toFixed(1))
  last = key
}
await close()
