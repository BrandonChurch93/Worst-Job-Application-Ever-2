// The wrecked beach, flown flat: the right slingshot kicks him at HQ's lower east corner, the corner turns him at the case's left pane, the pane bursts
// and lets him through; inside he is turned like a mirror by the palm's trunk and the deck chair (each stands until struck, then lies felled and is
// out of his way) and by the case's walls. Printed for each road in: every blow with its frame counted from the slingshot's kick.
// The room's things by the model and parts' figures: palm 0.68 left of the case's middle on its middle line, leaning right (taken at his middle's height,
// 0.085 on), trunk 0.046 round; chair 0.60 right, 0.26 near of the middle, taken as round, 0.2.
// node tools/zz-pin_take_6/jar-wreck.mjs <pace of full> [south strikes before the out] [list every nth]
import { logic } from '../lib/logic.mjs'
import { makeSim } from '../../pipeline/change002/pinball-sim.mjs'
const { load, close } = await logic()
const L = await load('/src/table/layout.ts')
const g = 8, fps = 60, R = 0.5, Y = L.TIER_Y[0], full = 36
const S = makeSim(L, g, R, fps, () => L.FLIP.rest, 16)
const pace = Number(process.argv[2] ?? 0.66) * full, strikes = Number(process.argv[3] ?? 3), nth = Number(process.argv[4] ?? 1)
const box = S.thing(0, 'corporate.beach'), hq = S.thing(0, 'corporate.hq')
const glass = 6 / 96, x0 = 14.2 + glass + R, x1 = 16.75 - glass - R, y0 = Y + 2.5 + glass + R, y1 = Y + 4.4 - glass - R
const mid = [14.2 + 2.55 / 2, Y + 2.5 + 0.95]
const palm = { id: 'corporate.beach.palm', c: [mid[0] - 0.68 + 0.085, mid[1]], r: 0.046 }, chair = { id: 'corporate.beach.chair', c: [mid[0] + 0.6, mid[1] + 0.26], r: 0.2 }
const f = (p) => p[0].toFixed(2) + ',' + (p[1] - Y).toFixed(2)
// inside: stepped flight to the first thing; standing is the list of round things still up
const inside = (p, v, standing) => {
  const dt = 1 / (fps * 64)
  let q = p, w = v, t = 0
  for (let i = 0; i < 64 * 40; i++) {
    const q2 = [q[0] + w[0] * dt, q[1] + w[1] * dt + 0.5 * g * dt * dt], w2 = [w[0], w[1] + g * dt]
    const hit = []
    if (q2[0] < x0 && w2[0] < 0) hit.push({ id: 'corporate.beach.wall.left.gone', n: [1, 0] })
    if (q2[0] > x1 && w2[0] > 0) hit.push({ id: 'corporate.beach.wall.right', n: [-1, 0] })
    if (q2[1] < y0 && w2[1] < 0) hit.push({ id: 'corporate.beach.wall.roof', n: [0, 1] })
    if (q2[1] > y1 && w2[1] > 0) hit.push({ id: 'corporate.beach.wall.floor', n: [0, -1] })
    for (const o of standing) { const d = [q2[0] - o.c[0], q2[1] - o.c[1]], l = Math.hypot(d[0], d[1]); if (l < R + o.r && d[0] * w2[0] + d[1] * w2[1] < 0) hit.push({ id: o.id, n: [d[0] / l, d[1] / l], o }) }
    t += dt
    if (hit.length) return { t, p: q2, v: w2, hit }
    q = q2; w = w2
  }
  return null
}
const sl = L.table.slings.find((x) => x.id === 'corporate.sling.right')
const e = [sl.c[0] - sl.a[0], sl.c[1] - sl.a[1]], len = Math.hypot(e[0], e[1])
let n = [e[1] / len, -e[0] / len]
if (n[0] > 0) n = [-n[0], -n[1]]
const rows = []
const DU = Number(process.env.DU ?? 0.04), DO = Number(process.env.DO ?? 0.5)
for (let u = 0.04; u <= 0.96; u += DU) for (let off = -20; off <= 60; off += DO) {
  const c = Math.cos((off * Math.PI) / 180), si = Math.sin((off * Math.PI) / 180)
  const dir = [n[0] * c - n[1] * si, n[0] * si + n[1] * c]
  const p = [sl.a[0] + e[0] * u + n[0] * R, sl.a[1] + e[1] * u + n[1] * R]
  const h = S.fly(p, [dir[0] * pace, dir[1] * pace], 0, 0, 1, S.thing(0, sl.id) ?? null)
  if (!h || h.th.id !== 'corporate.hq') continue
  const dn = h.v[0] * h.n[0] + h.v[1] * h.n[1]
  const v2 = [h.v[0] - 2 * dn * h.n[0], h.v[1] - 2 * dn * h.n[1]]
  if (v2[0] <= 1) continue
  const h2 = S.fly(h.p, v2, 0, h.T, 1, hq)
  if (!h2 || h2.th.id !== 'corporate.beach' || Math.abs(h2.n[0]) < 0.999) continue
  const slope = Math.atan2(Math.abs(h2.v[1]), Math.abs(h2.v[0]))
  // his whole width on the left pane's glass as he goes through
  const uG = (14.2 - h2.p[0]) / h2.v[0], yG = h2.p[1] + h2.v[1] * uG
  if (yG + R / Math.cos(slope) > Y + 4.4 - glass || yG - R / Math.cos(slope) < Y + 2.5 + glass) continue
  const blows = [{ fr: h.T * fps, id: 'corporate.hq', at: h.p }, { fr: (h.T + h2.T) * fps, id: 'corporate.beach.wall.left (in, bursts)', at: h2.p }]
  let q = h2.p, w = h2.v, t = h.T + h2.T, standing = [palm, chair], south = 0, end = null
  for (let i = 0; i < 14; i++) {
    const b = inside(q, w, standing)
    if (!b) { end = 'lost'; break }
    t += b.t
    blows.push({ fr: t * fps, id: b.hit.map((x) => x.id.replace('corporate.beach.', '')).join('+'), at: b.p, off: Math.acos(Math.min(1, Math.abs(b.v[0] * b.hit[0].n[0] + b.v[1] * b.hit[0].n[1]) / Math.hypot(b.v[0], b.v[1]))) * 180 / Math.PI })
    if (b.hit.some((x) => x.id.endsWith('floor'))) south++
    if (south === strikes && b.hit.some((x) => x.id.endsWith('floor'))) { end = { p: b.p, v: b.v, t }; break }
    if (b.hit.some((x) => x.id.endsWith('gone'))) { end = { p: b.p, v: b.v, t, left: true }; blows.pop(); break }
    w = b.v
    for (const x of b.hit) { const d = w[0] * x.n[0] + w[1] * x.n[1]; if (d < 0) w = [w[0] - 2 * d * x.n[0], w[1] - 2 * d * x.n[1]]; if (x.o) standing = standing.filter((o) => o !== x.o) }
    q = b.p
  }
  let out = ''
  if (end && end.p) {
    // through the south pane and on, the case left out of the things
    let q2 = end.p, w2 = end.v, t2 = end.t, skip = box
    for (let i = 0; i < 4; i++) {
      const o = S.fly(q2, w2, 0, t2, 1.5, skip)
      if (!o) { out += ' > nothing'; break }
      t2 += o.T
      out += ' > ' + o.th.id + ' (' + o.th.kind + ') ' + f(o.p) + ' fr ' + (t2 * fps).toFixed(1)
      if (o.th.kind !== 'wall' && o.th.kind !== 'post' && o.th.kind !== 'box') break
      const d = o.v[0] * o.n[0] + o.v[1] * o.n[1]
      w2 = [o.v[0] - 2 * d * o.n[0], o.v[1] - 2 * d * o.n[1]]; q2 = [o.p[0] + w2[0] * 1e-5, o.p[1] + w2[1] * 1e-5]; skip = box
    }
  }
  const gaps = blows.slice(1).map((b, i) => b.fr - blows[i].fr).slice(1)
  rows.push({ u, off, least: Math.min(...gaps), left: !!(end && end.left), n: blows.length, slope: slope * 180 / Math.PI, yIn: h2.p[1] - Y, blows, out, end, standing: standing.map((o) => o.id.split('.').pop()).join(' ') })
}
console.log('roads in:', rows.length)
rows.sort((a, b) => a.yIn - b.yIn)
const want = process.env.WANT
const pick = want === 'back' ? rows.filter((r) => r.left && /sling\.(right|left) \(sling\)|flipper/.test(r.out)) : want === 'in' ? rows.filter((r) => !r.left).sort((a, b) => b.least - a.least) : want === 'south' ? rows.filter((r) => r.end && r.end.p && !r.left && r.least >= Number(process.env.LEAST ?? 1.8)) : want === 'left' ? rows.filter((r) => r.left && r.least >= Number(process.env.LEAST ?? 1.8)) : rows.filter((_, i) => i % nth === 0)
console.log('listed:', pick.length)
pick.slice(0, Number(process.env.MOST ?? 12)).forEach((r) => {
  console.log('face part', r.u.toFixed(2), 'kick', r.off, 'in at', r.yIn.toFixed(2), 'steep', r.slope.toFixed(1), '| still standing:', r.standing || 'none')
  console.log('   ' + r.blows.map((b) => b.fr.toFixed(1) + ' ' + b.id.replace('corporate.', '') + (b.off !== undefined ? ' (' + b.off.toFixed(0) + ')' : '')).join(' | '))
  if (r.out) console.log('   OUT' + (r.left ? ' by the broken left pane' : ' through the south pane') + r.out)
})
await close()
