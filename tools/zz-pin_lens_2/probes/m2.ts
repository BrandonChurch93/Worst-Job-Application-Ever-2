import { take } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/index'
import { winRide, MOUTH } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/late.j'
import { seen, sub, unit, dot, len, type V3, type View } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/math'
import { table } from '/home/user/workspace/green/src/table/layout'
const hq = table.models.find((m) => m.id === 'corporate.hq')!
const carpet = table.flats.find((f) => f.id === 'corporate.carpet')!
const F = -1, pinY = 15.25 + 11.25 - 0.15, pinZ = F + 7 / 96
const railTop: V3 = [10, pinY + (30 / 96) * Math.sin(-0.3), pinZ + (30 / 96) * Math.cos(-0.3)]
const B = (n: number): V3 => { const b = take.ballAt(n); return [b.x, b.y, b.z + 0.5] }
const front = hq.box[1] + hq.box[3]
const onCarpet = (e: V3, q: V3): boolean => { const d = sub(q, e); if (d[2] >= 0) return false; const t = (F - e[2]) / d[2]; const x = e[0] + d[0] * t, y = e[1] + d[1] * t; return y > front && x >= carpet.box[0] && x <= carpet.box[0] + carpet.box[2] && y >= carpet.box[1] && y <= carpet.box[1] + carpet.box[3] }
const rim = (v: View, b: V3): [number, number] => { const c = sub(b, v.eye), dist = len(c), cu = unit(c), ang = Math.asin(Math.min(1, 0.5 / dist)); const side = unit([cu[1], -cu[0], 0] as V3), up: V3 = [cu[1] * side[2] - cu[2] * side[1], cu[2] * side[0] - cu[0] * side[2], cu[0] * side[1] - cu[1] * side[0]]; const r = 0.5 * Math.cos(ang), base = dist - 0.5 * Math.sin(ang); let lo = -9, hi = 9; for (const s of [-1, 1]) { const q: V3 = [v.eye[0] + cu[0] * base + up[0] * r * s, v.eye[1] + cu[1] * base + up[1] * r * s, v.eye[2] + cu[2] * base + up[2] * r * s]; const p = seen(v, q); lo = Math.max(lo, p.y); hi = Math.min(hi, p.y) } return [hi, lo] }
const M = MOUTH as any
const out: { s: number; t: string }[] = []
const W: Record<string, number> = {}
for (const over of [1.0, 1.2, 1.4, 1.6, 1.8]) for (const b0 of [0.6, 1.0, 1.4]) for (const b1 of [1.4, 1.8, 2.2, 2.6, 3.0]) for (const give of [0.7, 1, 1.4]) for (const f0 of [48, 54]) for (const f1 of [54, 60, 66]) for (const sy0 of [0.62, 0.68]) for (const sy1 of [0.6, 0.66, 0.72]) {
  if (f1 < f0) continue
  M.over = over; M.beyond = [b0, b1]; M.give = give; M.fov = [f0, f1]; M.sy = [sy0, sy1]
  const V: Record<number, View> = {}; for (let n = 647; n <= 657; n++) V[n] = winRide(take, n) as View
  let ok = true, why = ''
  const size: Record<number, number> = {}
  let railMin = 9, roofMin = 9, turnMax = 0, trMin = 9
  for (let n = 647; n <= 657 && ok; n++) {
    const v = V[n]!, b = B(n), [hi, lo] = rim(v, b); size[n] = lo - hi
    if (lo > 0.97) { ok = false; why = 'cut ' + n }
    if (n <= 656) { const r = seen(v, [10, front, F + hq.h]).y; roofMin = Math.min(roofMin, r);  }
    if (n >= 651 && n <= 653) { const rel = (seen(v, railTop).y - hi) / (lo - hi); railMin = Math.min(railMin, rel); if (rel < 1.03) { ok = false; why = 'rail ' + n } }
    if (n >= 652 && n <= 655) for (const h of [0.35, 0.5, 0.65]) if (onCarpet(v.eye, [b[0] + 0.2, b[1], b[2] - 0.5 + h])) { ok = false; why = 'carpet ' + n }
    if (n > 647) { const tr = len(sub(v.eye, V[n - 1]!.eye)); trMin = Math.min(trMin, tr); if (tr < 0.055) { ok = false; why = 'rest ' + n }
      const tu = Math.acos(Math.min(1, dot(unit(sub(v.at, v.eye)), unit(sub(V[n - 1]!.at, V[n - 1]!.eye))))) * 180 / Math.PI; turnMax = Math.max(turnMax, tu); if (tu > 3.9) { ok = false; why = 'turn ' + n } }
  }
  if (ok) for (let n = 647; n + 2 <= 656; n++) if (size[n + 2]! < size[n]! * 1.055) { ok = false; why = 'grow ' + n }
  if (ok && size[647]! < 0.17) { ok = false; why = 'small' }
  why && (W[why.split(' ')[0]!] = (W[why.split(' ')[0]!] ?? 0) + 1)
  if (!ok) continue
  out.push({ s: size[656]! + Math.min(0, roofMin) * 2, t: `over ${over} beyond ${b0},${b1} give ${give} fov ${f0},${f1} sy ${sy0},${sy1} | size 647 ${size[647]!.toFixed(3)} 655 ${size[655]!.toFixed(3)} 656 ${size[656]!.toFixed(3)} 657 ${size[657]!.toFixed(3)} rail ${railMin.toFixed(2)} roof ${roofMin.toFixed(3)} turn ${turnMax.toFixed(2)} tr ${trMin.toFixed(3)}` })
}
out.sort((a, b) => b.s - a.s)
console.log(out.length, 'stand', JSON.stringify(W)); for (const o of out.slice(0, 14)) console.log(o.t)
