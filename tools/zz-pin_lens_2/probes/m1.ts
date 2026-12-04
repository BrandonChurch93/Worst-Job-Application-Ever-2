import { take } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/index'
import { winRide, WIN, MOUTH } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/late.j'
import { seen, sub, unit, dot, len, type V3, type View } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/math'
import { table } from '/home/user/workspace/green/src/table/layout'
if (process.env.JSET) { const o = JSON.parse(process.env.JSET); for (const k of Object.keys(o.WIN ?? {})) { const row = (WIN as any)[k]; const v = o.WIN[k]; if (Array.isArray(v)) (WIN as any)[k] = v; else for (const i of Object.keys(v)) row[+i] = v[i] } for (const k of Object.keys(o.MOUTH ?? {})) { const v = o.MOUTH[k]; if (v && typeof v === 'object' && !Array.isArray(v)) Object.assign((MOUTH as any)[k], v); else (MOUTH as any)[k] = v } }
const hq = table.models.find((m) => m.id === 'corporate.hq')!
const carpet = table.flats.find((f) => f.id === 'corporate.carpet')!
const F = -1, TY = 15.25, TH = 11.25
const pinY = TY + TH - 0.15, pinZ = F + 7 / 96
const tip = (a: number): V3 => [10, pinY + (30 / 96) * Math.sin(a), pinZ + (30 / 96) * Math.cos(a)]
const A = +(process.env.JA ?? 647), Z = +(process.env.JZ ?? 657)
const B = (n: number): V3 => { const b = take.ballAt(n); return [b.x, b.y, b.z + 0.5] }
const V: Record<number, View> = {}
for (let n = A - 1; n <= Z; n++) V[n] = winRide(take, n) as View
const dir = (n: number): V3 => unit(sub(V[n]!.at, V[n]!.eye))
// what a ray from the eye through q meets behind q
const behind = (e: V3, q: V3): string => {
  const d = sub(q, e)
  const front = hq.box[1] + hq.box[3]
  // floor
  if (d[2] < 0) { const t = (F - e[2]) / d[2]; const x = e[0] + d[0] * t, y = e[1] + d[1] * t
    if (y > front) return x >= carpet.box[0] && x <= carpet.box[0] + carpet.box[2] && y >= carpet.box[1] && y <= carpet.box[1] + carpet.box[3] ? 'CARPET' : y < carpet.box[1] ? 'sill' : 'floor' }
  const t = (front - e[1]) / d[1]; const z = e[2] + d[2] * t - F, x = e[0] + d[0] * t
  return x < hq.box[0] || x > hq.box[0] + hq.box[2] || z > hq.h ? 'past' : 'HQ' + z.toFixed(1)
}
for (let n = A; n <= Z; n++) {
  const v = V[n]!, b = B(n), s = seen(v, b)
  const tr = len(sub(v.eye, V[n - 1]!.eye)), tu = Math.acos(Math.min(1, dot(dir(n), dir(n - 1)))) * 180 / Math.PI
  // his glass's rim in the picture: the sphere's silhouette, sampled
  let lo = -9, hi = 9, lx = 9, rx = -9
  const c = sub(b, v.eye), dist = len(c), cu = unit(c)
  const ang = Math.asin(Math.min(1, 0.5 / dist))
  const side = unit([cu[1], -cu[0], 0] as V3), up: V3 = [cu[1] * side[2] - cu[2] * side[1], cu[2] * side[0] - cu[0] * side[2], cu[0] * side[1] - cu[1] * side[0]]
  for (let i = 0; i < 72; i++) { const a = (i / 72) * Math.PI * 2, r = Math.tan(ang) * dist * Math.cos(ang) * Math.cos(ang)
    const base = dist * Math.cos(ang) * Math.cos(ang)
    const q: V3 = [v.eye[0] + cu[0] * base + (side[0] * Math.cos(a) + up[0] * Math.sin(a)) * r, v.eye[1] + cu[1] * base + (side[1] * Math.cos(a) + up[1] * Math.sin(a)) * r, v.eye[2] + cu[2] * base + (side[2] * Math.cos(a) + up[2] * Math.sin(a)) * r]
    const p = seen(v, q); if (p.y > lo) lo = p.y; if (p.y < hi) hi = p.y; if (p.x < lx) lx = p.x; if (p.x > rx) rx = p.x }
  const pin = seen(v, [10, pinY, pinZ]), open = seen(v, tip(1.45)), shut = seen(v, tip(-0.3))
  const rel = (y: number): string => ((y - hi) / (lo - hi)).toFixed(2)
  const hs = [0.25, 0.4, 0.5, 0.6, 0.75].map((h) => behind(v.eye, [b[0] + 0.2, b[1], b[2] - 0.5 + h])).join(' ')
  console.log(n, '| eye', v.eye[1].toFixed(2), (v.eye[2] - F).toFixed(2), 'fov', v.fov.toFixed(0), '| mid', s.y.toFixed(3), 'top', hi.toFixed(3), 'low', lo.toFixed(3), 'h', (lo - hi).toFixed(3), '| rail', shut.y.toFixed(3), rel(shut.y), '| behind .25 .4 .5 .6 .75:', hs, '| roof', seen(v, [10, hq.box[1] + hq.box[3], F + hq.h]).y.toFixed(2), 'down', (Math.atan2(v.eye[2] - b[2], v.eye[1] - b[1]) * 180 / Math.PI).toFixed(0), '| tr', tr.toFixed(3), 'turn', tu.toFixed(2))
}
