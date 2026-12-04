// The smash at the beach, flown flat: the right slingshot kicks him at HQ's lower east corner, the corner turns him at the case's left pane, the pane
// bursts and lets him through at the plan's part of his pace, and half through the glass he meets the palm's trunk square on: the palm is felled and he
// is thrown back the way he came, out by the broken pane, off HQ's corner again and onto the slingshot's face. For each place of the kick on the face
// the kick's angle is found that meets the trunk square; printed: every blow with its frame from the kick, and where he comes back to.
// The palm by the model and parts' figures: 0.68 left of the case's middle on its middle line, leaning right (0.085 on at his middle's height), 0.046 round.
// node tools/zz-pin_take_6/jar-smash.mjs <pace of full> [part of pace the pane leaves him] [part the palm leaves him] [HOLD: the pane holds, a mirror]
import { logic } from '../lib/logic.mjs'
import { makeSim } from '../../pipeline/change002/pinball-sim.mjs'
const { load, close } = await logic()
const L = await load('/src/table/layout.ts')
const g = 8, fps = 60, R = 0.5, Y = L.TIER_Y[0], full = 36
const S = makeSim(L, g, R, fps, () => L.FLIP.rest, 16)
const pace = Number(process.argv[2] ?? 0.66) * full, keepPane = Number(process.argv[3] ?? 1), keepPalm = Number(process.argv[4] ?? 1), hold = process.argv[5] === 'HOLD'
const box = S.thing(0, 'corporate.beach'), hq = S.thing(0, 'corporate.hq')
const glass = 6 / 96
const palm = { c: [14.2 + 2.55 / 2 - 0.68 + 0.085, Y + 2.5 + 0.95], r: 0.046 }
const f = (p) => p[0].toFixed(2) + ',' + (p[1] - Y).toFixed(2)
const sl = L.table.slings.find((x) => x.id === 'corporate.sling.right')
const e = [sl.c[0] - sl.a[0], sl.c[1] - sl.a[1]], len = Math.hypot(e[0], e[1])
let n = [e[1] / len, -e[0] / len]
if (n[0] > 0) n = [-n[0], -n[1]]
const mirror = (v, m) => { const d = v[0] * m[0] + v[1] * m[1]; return [v[0] - 2 * d * m[0], v[1] - 2 * d * m[1]] }
const offSq = (v, m) => Math.acos(Math.min(1, Math.abs(v[0] * m[0] + v[1] * m[1]) / Math.hypot(v[0], v[1]))) * 180 / Math.PI
const way = (u, off) => {
  const c = Math.cos((off * Math.PI) / 180), si = Math.sin((off * Math.PI) / 180)
  const dir = [n[0] * c - n[1] * si, n[0] * si + n[1] * c]
  const p = [sl.a[0] + e[0] * u + n[0] * R, sl.a[1] + e[1] * u + n[1] * R]
  const h = S.fly(p, [dir[0] * pace, dir[1] * pace], 0, 0, 1, S.thing(0, sl.id) ?? null)
  if (!h || h.th.id !== 'corporate.hq') return null
  const v2 = mirror(h.v, h.n)
  if (v2[0] <= 1) return null
  const h2 = S.fly(h.p, v2, 0, h.T, 1, hq)
  if (!h2 || h2.th.id !== 'corporate.beach' || Math.abs(h2.n[0]) < 0.999) return null
  const slope = Math.atan2(Math.abs(h2.v[1]), Math.abs(h2.v[0]))
  const uG = (14.2 - h2.p[0]) / h2.v[0], yG = h2.p[1] + h2.v[1] * uG
  const onGlass = yG + R / Math.cos(slope) <= Y + 4.4 - glass && yG - R / Math.cos(slope) >= Y + 2.5 + glass
  return { p, h, h2, slope, onGlass }
}
// on from the pane at the part of pace it leaves him, to the palm's trunk
const toPalm = (W) => {
  const v = [W.h2.v[0] * keepPane, W.h2.v[1] * keepPane], p = W.h2.p, dt = 1 / (fps * 256)
  let q = p, w = v, t = 0
  for (let i = 0; i < 256 * 12; i++) {
    const q2 = [q[0] + w[0] * dt, q[1] + w[1] * dt + 0.5 * g * dt * dt], w2 = [w[0], w[1] + g * dt]
    t += dt
    const d = [q2[0] - palm.c[0], q2[1] - palm.c[1]], l = Math.hypot(d[0], d[1])
    if (l < R + palm.r) { const m = [d[0] / l, d[1] / l]; return { t, p: q2, v: w2, m, miss: (w2[0] * m[1] - w2[1] * m[0]) / Math.hypot(w2[0], w2[1]) } }
    if (q2[0] > palm.c[0]) return null
    q = q2; w = w2
  }
  return null
}
for (let u = 0.1; u <= 0.901; u += Number(process.env.DU ?? 0.1)) {
  // the kick's angle that meets the trunk square: the first change of sign of the miss over the cone
  let prev = null, found = null
  for (let off = -20; off <= 70; off += 0.25) {
    const W = way(u, off), P = W && W.onGlass ? toPalm(W) : null
    const cur = P ? { off, miss: P.miss } : null
    if (prev && cur && prev.miss * cur.miss <= 0) { let a = prev.off, b = cur.off, fa = prev.miss; for (let i = 0; i < 40; i++) { const m = (a + b) / 2, Wm = way(u, m), Pm = Wm && Wm.onGlass ? toPalm(Wm) : null; if (!Pm) break; if (fa * Pm.miss <= 0) b = m; else { a = m; fa = Pm.miss } } found = (a + b) / 2; break }
    prev = cur
  }
  if (found === null) { console.log('face part', u.toFixed(2), ': no kick meets the trunk square through the glass'); continue }
  const W = way(u, found), P = toPalm(W)
  const rows = [['corporate.hq', W.h.T, W.h.p, offSq(W.h.v, W.h.n)], [hold ? 'the left pane (holds)' : 'the left pane (bursts)', W.h.T + W.h2.T, W.h2.p, W.slope * 180 / Math.PI]]
  let q, w, t, skip
  if (hold) { w = mirror(W.h2.v, W.h2.n).map((x) => x * keepPane); q = W.h2.p; t = W.h.T + W.h2.T; skip = box }
  else { rows.push(['the palm (felled)', W.h.T + W.h2.T + P.t, P.p, offSq(P.v, P.m)]); w = mirror(P.v, P.m).map((x) => x * keepPalm); q = P.p; t = W.h.T + W.h2.T + P.t; skip = box }
  let end = ''
  for (let i = 0; i < 5; i++) {
    const o = S.fly(q, w, 0, t, 1.5, hold ? skip : box)
    if (!o) { end = 'nothing in 90 frames'; break }
    t += o.T
    rows.push([o.th.id + ' (' + o.th.kind + ')', t, o.p, offSq(o.v, o.n)])
    if (o.th.kind === 'sling') { const along = [sl.c[0] - sl.a[0], sl.c[1] - sl.a[1]]; end = 'on the slingshot at part ' + (((o.p[0] - n[0] * R - sl.a[0]) * along[0] + (o.p[1] - n[1] * R - sl.a[1]) * along[1]) / (len * len)).toFixed(2) + ' of its face, pace ' + (Math.hypot(o.v[0], o.v[1]) / full).toFixed(2); break }
    if (o.th.kind !== 'wall' && o.th.kind !== 'post' && o.th.kind !== 'box') { end = 'ends on ' + o.th.id; break }
    w = mirror(o.v, o.n); q = [o.p[0] + w[0] * 1e-6, o.p[1] + w[1] * 1e-6]; skip = o.th
  }
  console.log('face part', u.toFixed(2), 'kick', found.toFixed(2), 'off its square | in at', f(W.h2.p), '|', end)
  console.log('   ' + rows.map((r) => (r[1] * fps).toFixed(2) + ' ' + r[0].replace('corporate.', '') + ' ' + f(r[2]) + ' (' + r[3].toFixed(0) + ')').join(' | '))
}
await close()
