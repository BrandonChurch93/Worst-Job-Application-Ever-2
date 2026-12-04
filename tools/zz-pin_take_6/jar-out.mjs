// The smash at the beach, every way back, flown flat: the right slingshot kicks him at HQ, HQ turns him at the case's left pane, the pane bursts, and
// he meets the palm's trunk at whatever angle the kick gives. From the trunk he is followed, blow by blow, against the case as it then stands (its left
// pane gone, its other three panes whole and as thick as they are, the deck chair taken round) and against the table, until he is on the right
// slingshot's face again or the road is lost. Printed: the roads back by the things they strike, how many kicks give each, and the one of each whose
// nearest two blows lie furthest apart.
// node tools/zz-pin_take_6/jar-out.mjs <pace of full> [part of pace the pane leaves him] [part the palm leaves him]   env DU, DO: steps of face and angle
import { logic } from '../lib/logic.mjs'
import { makeSim } from '../../pipeline/change002/pinball-sim.mjs'
const { load, close } = await logic()
const L = await load('/src/table/layout.ts')
const g = 8, fps = 60, R = 0.5, Y = L.TIER_Y[0], full = 36
const S = makeSim(L, g, R, fps, () => L.FLIP.rest, 16)
const pace = Number(process.argv[2] ?? 0.66) * full, keepPane = Number(process.argv[3] ?? 1), keepPalm = Number(process.argv[4] ?? 1)
const box = S.thing(0, 'corporate.beach'), hq = S.thing(0, 'corporate.hq')
const glass = 6 / 96
const palm = { c: [14.2 + 2.55 / 2 - 0.68 + 0.085, Y + 2.5 + 0.95], r: 0.046 }
const chair = { c: [14.2 + 2.55 / 2 + 0.60, Y + 2.5 + 0.95 + 0.26], r: 0.2 }
// the case's panes that stand: slabs as thick as the glass in its setting
const slabs = [['corporate.beach.wall.roof', 14.2, 2.5, 16.75, 2.5 + glass], ['corporate.beach.wall.floor', 14.2, 4.4 - glass, 16.75, 4.4], ['corporate.beach.wall.right', 16.75 - glass, 2.5, 16.75, 4.4]].map(([id, x0, y0, x1, y1]) => ({ id, x0, y0: Y + y0, x1, y1: Y + y1 }))
const f = (p) => p[0].toFixed(2) + ',' + (p[1] - Y).toFixed(2)
const sl = L.table.slings.find((x) => x.id === 'corporate.sling.right')
const e = [sl.c[0] - sl.a[0], sl.c[1] - sl.a[1]], len = Math.hypot(e[0], e[1])
let n = [e[1] / len, -e[0] / len]
if (n[0] > 0) n = [-n[0], -n[1]]
const mirror = (v, m) => { const d = v[0] * m[0] + v[1] * m[1]; return [v[0] - 2 * d * m[0], v[1] - 2 * d * m[1]] }
const offSq = (v, m) => Math.acos(Math.min(1, Math.abs(v[0] * m[0] + v[1] * m[1]) / Math.hypot(v[0], v[1]))) * 180 / Math.PI
// the case's own things nearest on a flight of at most T seconds: [time, place, way, square, name]
const inCase = (p, v, T, palmUp, last) => {
  const dt = 1 / (fps * 128)
  let q = p, w = v
  for (let t = dt; t <= T; t += dt) {
    q = [q[0] + w[0] * dt, q[1] + w[1] * dt + 0.5 * g * dt * dt]; w = [w[0], w[1] + g * dt]
    if (q[0] < 13.6 || q[0] > 17.4 || q[1] < Y + 1.9 || q[1] > Y + 5) continue
    for (const c of [palmUp ? ['corporate.beach.palm', palm] : null, ['corporate.beach.chair', chair]]) {
      if (!c || c[0] === last) continue
      const d = [q[0] - c[1].c[0], q[1] - c[1].c[1]], l = Math.hypot(d[0], d[1])
      if (l < R + c[1].r) { const m = [d[0] / l, d[1] / l]; if (w[0] * m[0] + w[1] * m[1] < 0) return { T: t, p: q, v: w, n: m, id: c[0] } }
    }
    for (const s of slabs) {
      const cx = Math.min(s.x1, Math.max(s.x0, q[0])), cy = Math.min(s.y1, Math.max(s.y0, q[1]))
      const d = [q[0] - cx, q[1] - cy], l = Math.hypot(d[0], d[1])
      if (l < R && l > 1e-9) { const m = [d[0] / l, d[1] / l]; if (w[0] * m[0] + w[1] * m[1] < 0) return { T: t, p: q, v: w, n: m, id: s.id + (Math.abs(m[0]) > 0.02 && Math.abs(m[1]) > 0.02 ? ' (its end)' : '') } }
    }
  }
  return null
}
const road = (u, off) => {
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
  if (!(yG + R / Math.cos(slope) <= Y + 4.4 - glass && yG - R / Math.cos(slope) >= Y + 2.5 + glass)) return null
  const rows = [['corporate.hq', h.T, h.p, offSq(h.v, h.n)], ['corporate.beach.wall.left', h.T + h2.T, h2.p, slope * 180 / Math.PI]]
  let q = h2.p, w = [h2.v[0] * keepPane, h2.v[1] * keepPane], t = h.T + h2.T, palmUp = true, last = null, end = null
  for (let i = 0; i < 8 && !end; i++) {
    const o = S.fly(q, w, 0, t, 1.5, box)
    const k = inCase(q, w, o ? o.T : 1.5, palmUp, last)
    if (k) {
      t += k.T
      rows.push([k.id, t, k.p, offSq(k.v, k.n)])
      const keep = k.id === 'corporate.beach.palm' ? keepPalm : 1
      if (k.id === 'corporate.beach.palm') palmUp = false
      w = mirror(k.v, k.n).map((x) => x * keep); q = k.p; last = k.id
      continue
    }
    if (!o) { end = 'lost'; break }
    t += o.T
    // the case's left face where its pane stood is no thing any more: he goes in by it again and is followed on
    if (o.th.id === 'corporate.beach' && o.n[0] < -0.999 && o.p[1] - R * o.n[1] > Y + 2.5 + glass && o.p[1] - R * o.n[1] < Y + 4.4 - glass) { rows.push(['(in again by the broken pane)', t, o.p, 0]); q = o.p; w = o.v; last = null; continue }
    rows.push([o.th.id, t, o.p, offSq(o.v, o.n)])
    if (o.th.id === sl.id) { end = 'back'; rows.part = ((o.p[0] - n[0] * R - sl.a[0]) * e[0] + (o.p[1] - n[1] * R - sl.a[1]) * e[1]) / (len * len); rows.pace = Math.hypot(o.v[0], o.v[1]) / full; break }
    if (o.th.kind !== 'wall' && o.th.kind !== 'post' && o.th.kind !== 'box') { end = 'on ' + o.th.id; break }
    w = mirror(o.v, o.n); q = [o.p[0] + w[0] * 1e-6, o.p[1] + w[1] * 1e-6]; last = null
  }
  return { rows, end: end ?? 'too many blows', u, off }
}
const kinds = new Map()
const lost = new Map()
const [U0, U1, O0, O1] = (process.env.BOX ?? '0.1,0.9,-20,70').split(',').map(Number)
for (let u = U0; u <= U1 + 1e-9; u += Number(process.env.DU ?? 0.05)) for (let off = O0; off <= O1; off += Number(process.env.DO ?? 0.05)) {
  const r = road(u, off)
  if (!r) continue
  const sig = r.rows.slice(2).map((x) => x[0].replace('corporate.', '')).join(' > ')
  if (r.end !== 'back') { const key = sig.split(' > ').slice(0, 3).join(' > ') + ' : ' + r.end; lost.set(key, (lost.get(key) ?? 0) + 1); continue }
  const gaps = r.rows.map((x, i) => (i ? x[1] - r.rows[i - 1][1] : x[1]) * fps)
  r.least = Math.min(...gaps.filter((_, i) => r.rows[i][0] !== 'corporate.beach.palm' || i !== 2))
  const k = kinds.get(sig) ?? { count: 0, best: null, us: new Set() }
  k.count++; k.us.add(u.toFixed(2))
  if (!k.best || r.least > k.best.least) k.best = r
  kinds.set(sig, k)
}
for (const [sig, k] of [...kinds].sort((a, b) => b[1].best.least - a[1].best.least)) {
  const r = k.best
  console.log('BACK by', sig, '| kicks', k.count, '| face parts', [...k.us].join(' '), '| least gap', r.least.toFixed(2))
  console.log('   face part', r.u.toFixed(2), 'kick', r.off.toFixed(2), 'off square, back at part', r.rows.part.toFixed(2), 'pace', r.rows.pace.toFixed(2), '|', r.rows.map((x) => (x[1] * fps).toFixed(2) + ' ' + x[0].replace('corporate.', '') + ' ' + f(x[2]) + ' (' + x[3].toFixed(0) + ')').join(' | '))
}
console.log('LOST:', [...lost].sort((a, b) => b[1] - a[1]).slice(0, 12).map(([k, c]) => c + ' ' + k).join(' ; '))
await close()
