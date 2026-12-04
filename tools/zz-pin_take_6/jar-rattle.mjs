// The rattle in the glass case, flown: the right slingshot kicks him (every place of its face, every kick within the cone) at HQ's east wall, the wall
// turns him at the case's left pane, and inside he is turned like a mirror by four walls of his own at the inner room (his middle's room). Printed: the
// roads whose blows inside fall nearest whole even frames, with the frames of each blow counted from his passing the pane.
// node tools/zz-pin_take_6/jar-rattle.mjs <pace of full> [blows] [most frames off]
import { logic } from '../lib/logic.mjs'
import { makeSim } from '../../pipeline/change002/pinball-sim.mjs'
const { load, close } = await logic()
const L = await load('/src/table/layout.ts')
const g = 8, fps = 60, R = 0.5, Y = L.TIER_Y[0], full = 36
const S = makeSim(L, g, R, fps, () => L.FLIP.rest, 16)
const pace = Number(process.argv[2] ?? 0.66) * full, N = Number(process.argv[3] ?? 12), most = Number(process.argv[4] ?? 0.25)
const box = S.thing(0, 'corporate.beach'), hq = S.thing(0, 'corporate.hq')
const glass = 0.075, x0 = 14.2 + glass + R, x1 = 16.75 - glass - R, y0 = Y + 2.5 + glass + R, y1 = Y + 4.4 - glass - R
// inside: the next wall from p with v under the slope's pull
const next = (p, v) => {
  const ux = v[0] > 0 ? (x1 - p[0]) / v[0] : (x0 - p[0]) / v[0]
  const yT = v[1] > 0 || true ? null : null
  const hit = (yw) => { const a = 0.5 * g, b = v[1], c = p[1] - yw, d = b * b - 4 * a * c; if (d < 0) return Infinity; const r1 = (-b - Math.sqrt(d)) / (2 * a), r2 = (-b + Math.sqrt(d)) / (2 * a); return r1 > 1e-9 ? r1 : r2 > 1e-9 ? r2 : Infinity }
  const uf = hit(y0), un = hit(y1)
  const uy = Math.min(uf, un), u = Math.min(ux, uy)
  const q = [p[0] + v[0] * u, p[1] + v[1] * u + 0.5 * g * u * u], w = [v[0], v[1] + g * u]
  const walls = []
  if (Math.abs(ux - u) < 0.12 / fps) walls.push(v[0] > 0 ? 'right' : 'left')
  if (Math.abs(uy - u) < 0.12 / fps) walls.push(uf < un ? 'far' : 'near')
  return { u, q, w, walls }
}
const out = []
const sl = L.table.slings.find((x) => x.id === 'corporate.sling.right')
const e = [sl.c[0] - sl.a[0], sl.c[1] - sl.a[1]], len = Math.hypot(e[0], e[1])
let n = [e[1] / len, -e[0] / len]
if (n[0] > 0) n = [-n[0], -n[1]]
for (let u = 0.02; u <= 0.98; u += 0.02) for (let off = -30; off <= 60; off += 0.25) {
  const c = Math.cos((off * Math.PI) / 180), si = Math.sin((off * Math.PI) / 180)
  const dir = [n[0] * c - n[1] * si, n[0] * si + n[1] * c]
  const p = [sl.a[0] + e[0] * u + n[0] * R, sl.a[1] + e[1] * u + n[1] * R], v = [dir[0] * pace, dir[1] * pace]
  const h = S.fly(p, v, 0, 0, 1, S.thing(0, sl.id) ?? null)
  if (!h || h.th.id !== 'corporate.hq') continue
  const dn = h.v[0] * h.n[0] + h.v[1] * h.n[1]
  const v2 = [h.v[0] - 2 * dn * h.n[0], h.v[1] - 2 * dn * h.n[1]]
  if (v2[0] <= 1) continue
  // on to the pane: nothing else on the way, the case itself left out
  const uP = (x0 - R - glass - h.p[0]) / v2[0]
  const h2 = S.fly(h.p, v2, 0, h.T, uP + 0.2, hq)
  if (!h2 || h2.th.id !== 'corporate.beach' || Math.abs(h2.n[0]) < 0.999) continue
  const uIn = (x0 - h.p[0]) / v2[0]
  const pin = [x0, h.p[1] + v2[1] * uIn + 0.5 * g * uIn * uIn], vin = [v2[0], v2[1] + g * uIn]
  if (pin[1] < y0 || pin[1] > y1) continue
  // the ball's own width in the pane's plane must lie on the glass, clear of the near and far walls
  const slope = Math.atan2(Math.abs(h2.v[1]), Math.abs(h2.v[0]))
  const yMid = (h2.p[1] + pin[1]) / 2
  const clip = Math.max(0, yMid + R / Math.cos(slope) - (Y + 4.4 - glass))
  if (process.env.CLIP ? clip > Number(process.env.CLIP) : yMid + R / Math.cos(slope) > Y + 4.4 - glass + 0.02 || yMid - R / Math.cos(slope) < Y + 2.5 + glass - 0.02) continue
  let q = pin, w = vin, t = 0
  const blows = []
  let worst = 0, least = 99
  for (let i = 0; i < N; i++) {
    const b = next(q, w)
    t += b.u
    const fr = t * fps
    if (blows.length) least = Math.min(least, fr - blows[blows.length - 1].fr)
    blows.push({ fr, walls: b.walls, at: b.q, pace: Math.hypot(b.w[0], b.w[1]) / full })
    w = [b.walls.includes('left') || b.walls.includes('right') ? -b.w[0] : b.w[0], b.walls.includes('far') || b.walls.includes('near') ? -b.w[1] : b.w[1]]
    q = b.q
  }
  // evenness: against a grid of two frames laid through the first blow
  const base = blows[0].fr
  for (const b of blows) { const d = (b.fr - base) / 2; worst = Math.max(worst, Math.abs(d - Math.round(d)) * 2) }
  out.push({ u, off, clip, corner: Math.abs(h.n[0]) < 0.999, wallAt: [h.p[0], h.p[1] - Y], toWall: h.T * fps, toPane: (h.T + (h2.T)) * fps, in: [h2.p[0], h2.p[1] - Y], slope: slope * 180 / Math.PI, up: h2.v[1] < 0, worst, least, blows })
}
out.sort((a, b) => a.worst - b.worst)
console.log('roads through the pane onto the glass:', out.length)
if (process.env.MAP) for (const o of [...out].sort((a, b) => a.in[1] - b.in[1]).filter((_, i) => i % Number(process.env.MAP) === 0)) console.log(o.u.toFixed(2), o.off, 'at', o.in[1].toFixed(2), o.up ? 'rising' : 'falling', o.slope.toFixed(1), 'clip', o.clip.toFixed(2), 'worst', o.worst.toFixed(2))
for (const o of out.filter((x) => x.worst <= most).slice(0, 6)) {
  console.log('face part', o.u.toFixed(2), 'kick off square', o.off, '| frames to HQ', o.toWall.toFixed(1), o.corner ? '(its corner)' : '(its wall)', 'to the pane', o.toPane.toFixed(1), 'at', o.in.map((x) => x.toFixed(2)).join(','), o.up ? 'rising' : 'falling', o.slope.toFixed(1), 'degrees | worst off the grid', o.worst.toFixed(2), 'least gap', o.least.toFixed(2))
  console.log('   ', o.blows.map((b) => b.fr.toFixed(1) + ' ' + b.walls.join('+')).join(' | '))
}
if (out.length && !out.some((x) => x.worst <= most)) { const o = out[0]; console.log('best:', o.u.toFixed(2), o.off, o.in.map((x) => x.toFixed(2)).join(','), o.slope.toFixed(1), 'worst', o.worst.toFixed(2), o.blows.map((b) => b.fr.toFixed(1) + ' ' + b.walls.join('+')).join(' | ')) }
await close()
