import { take } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/index'
import { kickToClick2 as U } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/click.h'
import * as road from '/home/user/workspace/green/src/scenes/pinball/kit/path'
import { cover } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/cover'
import { seen, sub, len, unit, dot, add, mul, type V3, type View } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/math'
import { TIER_Y, floorZ, table, BALL } from '/home/user/workspace/green/src/table/layout'
import { writeFileSync } from 'node:fs'
const G2 = floorZ(2), Y2 = TIER_Y[2]!
const o = JSON.parse(process.argv[2] ?? '{}')
const fh = table.models.find((m) => m.id === 'street.firehouse')!
const SW = 186.234375 / BALL / 2, SH = 23.28125 / BALL / 2
const sc: V3 = [fh.box[0] + fh.box[2] / 2, fh.box[1] + fh.box[3] - 8 / BALL - SH * 0.8660254, G2 + fh.h + 6 / BALL + SH * 0.5]
const SIGN4: V3[] = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [sc[0] + a! * SW, sc[1] - b! * SH * 0.8660254, sc[2] + b! * SH * 0.5] as V3)
const HITP: V3 = [5.75, Y2 + 2.61, G2 + 0.5]
const DOORP: V3[] = [[4.4, Y2 + 3.8, G2], [5.75, Y2 + 3.8, G2], [4.4, Y2 + 3.8, G2 + 1.07], [5.75, Y2 + 3.8, G2 + 1.07]]
const DOORC: V3 = [5.075, Y2 + 3.85, G2 + 0.53]
const B = (n: number): V3 => { const b = take.ballAt(n); return [b.x, b.y, b.z + 0.5] }
const S = (n: number): V3 | null => { const s = (road as any).steelAt('steel', n); return s ? [s.x, s.y, G2 + 0.5] : null }
const F = (name: string): number => take.frameOf(name as never)
const lip = F('bank.2'), sign = F('signHit'), out = F('steelOut'), cut = F('shot4.4'), hit = F('steelHit')
const A = lip, L = cut - 1 - A
// p: 0-2 eye on A (street), 3-5 d1 (the taken-up pace, dying), 6-8 d2 (the drift), 9 k, 10-12 fov on A, sign, cut-1, 13-18 yaw, pitch on A, sign, cut-1
type Pm = number[]
const q3 = (a: number, b: number, c: number, n: number): number => { const x0 = A, x1 = sign, x2 = cut - 1; return a * (n - x1) * (n - x2) / ((x0 - x1) * (x0 - x2)) + b * (n - x0) * (n - x2) / ((x1 - x0) * (x1 - x2)) + c * (n - x0) * (n - x1) / ((x2 - x0) * (x2 - x1)) }
const viewOf = (p: Pm, n: number): View => {
  const u = (n - A) / L, g = 1 - Math.pow(Math.max(0, 1 - u), p[9]!)
  const eye: V3 = [p[0]! + p[3]! * g + p[6]! * u, Y2 + p[1]! + p[4]! * g + p[7]! * u, G2 + p[2]! + p[5]! * g + p[8]! * u]
  const yaw = q3(p[13]!, p[15]!, p[17]!, n) * Math.PI / 180, pit = q3(p[14]!, p[16]!, p[18]!, n) * Math.PI / 180
  const d: V3 = [Math.sin(yaw) * Math.cos(pit), -Math.cos(yaw) * Math.cos(pit), Math.sin(pit)]
  return { eye, at: add(eye, mul(d, 6)), fov: q3(p[10]!, p[11]!, p[12]!, n) }
}
const rimIn = (v: View, c: V3, m = 0.015): number => { const s = seen(v, c), r = s.ball / 2, rx = r * 9 / 16; return s.ahead ? Math.min(s.x - rx, 1 - s.x - rx, s.y - r, 1 - s.y - r) - m : -1 }
const inF = (v: View, q: V3, m = 0.012): number => { const s = seen(v, q); return s.ahead ? Math.min(s.x - m, 1 - m - s.x, s.y - m, 1 - m - s.y) : -1 }
// way U just before the cut: his way in the picture and the lens's pace
const u6 = seen(U(take, A - 2) as View, B(A - 2)), u7 = seen(U(take, A - 1) as View, B(A - 1))
const uWay = [u7.x - u6.x, (u7.y - u6.y) * 9 / 16], uPace = Math.hypot(uWay[0]!, uWay[1]!)
const uLens = len(sub((U(take, A - 1) as View).eye, (U(take, A - 2) as View).eye))
const evalP = (p: Pm, full: boolean, say = false) => {
  let pen = 0, minSize = 9, maxTurn = 0, gap = 0, dcos = 9, maxStep = 0
  const notes: string[] = [], rows: string[] = []
  let prev: View | null = null, ps: ReturnType<typeof seen> | null = null
  const Z = say ? (o.z ?? cut - 1) : cut - 1
  let wires = 0
  for (let n = A; n <= Z; n++) {
    const v = viewOf(p, n), b = B(n), s = seen(v, b)
    let note = ''
    if (prev) { const tu = Math.acos(Math.min(1, dot(unit(sub(v.at, v.eye)), unit(sub(prev.at, prev.eye))))) * 180 / Math.PI; if (n < cut) { maxTurn = Math.max(maxTurn, tu); pen += Math.max(0, tu - 0.93) * 300 } const st = len(sub(v.eye, prev.eye)); maxStep = Math.max(maxStep, st); pen += Math.max(0, 0.012 - st) * 3000 }
    if (n < cut) { minSize = Math.min(minSize, s.ball); pen += Math.max(0, (o.size ?? 0.224) - s.ball) * 4000 }
    const ri = rimIn(v, b); if (ri < 0) { pen += 50 - ri * 600; note += ' HE CUT' }
    if (v.eye[2] - G2 < 2.6 || v.eye[1] - Y2 > (o.ymax ?? 12.6) || v.eye[2] - G2 > (o.zmax ?? 9)) pen += 300
    if (n >= sign - 2 && n <= sign + 2) { const m = Math.min(...SIGN4.map((q) => inF(v, q))); if (m < 0) { pen += 60 - m * 800; note += ' SIGN CUT' } }
    if (n === sign) { const w = seen(v, HITP); gap = (Math.hypot((w.x - s.x) * 16 / 9, w.y - s.y) - s.ball / 2) / s.ball; pen += Math.max(0, 0.06 - gap) * 2000 }
    if (n >= sign && n <= sign + 2) {
      const m = Math.min(...DOORP.map((q) => inF(v, q))); if (m < 0) { pen += 60 - m * 800; note += ' DOOR CUT' }
      const dd = sub(v.eye, DOORC), cs = dd[1] / len(dd); dcos = Math.min(dcos, cs); pen += Math.max(0, (o.dc ?? 0.62) - cs) * (o.dw ?? 400)
      const q = seen(v, DOORC); if (Math.hypot((q.x - s.x) * 16 / 9, q.y - s.y) < s.ball * 0.75 && len(sub(b, v.eye)) < len(sub(DOORC, v.eye))) { pen += 80; note += ' HE OVER THE DOOR' }
      if (full) { const cd = cover(v.eye, DOORC); if (cd.wire > 0 || cd.solid > 0) { pen += 60; note += ' over the door: ' + cd.by.join(',') } }
    }
    if (full) { const c = cover(v.eye, b); if (c.wire > 0 || c.solid > 0) { if (n < cut) { pen += (n % 2 === 0 ? 40 : 12) + (c.wire + c.solid) * 60 + c.solid * 300; wires++ } note += ' over him ' + Math.round((c.wire + c.solid) * 17) + '/17: ' + c.by.join(',') } }
    const st = n >= out ? S(n) : null
    let ss = ''
    if (st) {
      const q = seen(v, st), rs = rimIn(v, st); if (rs < 0) { pen += 50 - rs * 600; note += ' STEEL CUT' }
      if (full) { const cs2 = cover(v.eye, st); if (cs2.wire > 0 || cs2.solid > 0) { if (n < cut) pen += 60; note += ' over the steel ball ' + Math.round((cs2.wire + cs2.solid) * 17) + '/17: ' + cs2.by.join(',') } }
      const dd = Math.hypot((q.x - s.x) * 16 / 9, q.y - s.y) - (q.ball + s.ball) / 2
      if (n < hit - 1 && dd < 0) { pen += 60; note += ' HE AND THE STEEL BALL OVERLAP' }
      ss = ` | steel ${q.ball.toFixed(3)} at ${q.x.toFixed(2)},${q.y.toFixed(2)} apart ${dd.toFixed(3)}`
    }
    if (n === A + 1 && ps) {
      const w = [s.x - ps.x, (s.y - ps.y) * 9 / 16], pace = Math.hypot(w[0]!, w[1]!)
      const cosw = (w[0]! * uWay[0]! + w[1]! * uWay[1]!) / (pace * uPace || 1)
      pen += Math.max(0, uPace * 0.7 - pace) * 20000 + Math.max(0, pace - uPace * 1.6) * 5000 + (w[0]! * uWay[0]! < 0 ? 150 : 0) + Math.max(0, 0.3 - cosw) * (o.cw ?? 100)
      const lp = len(sub(v.eye, prev!.eye)); pen += Math.abs(lp - uLens) * (o.lw ?? 300)
    }
    if (say) rows.push(`${n} he ${s.ball.toFixed(3)} at ${s.x.toFixed(3)},${s.y.toFixed(3)} rim gap ${(ri + 0.015).toFixed(3)}${ps ? ' way ' + ((s.x - ps.x) * 100).toFixed(1) + ',' + ((s.y - ps.y) * 100 * 9 / 16).toFixed(1) : ''}${ss} | eye ${v.eye.map((x, i) => (x - [0, Y2, G2][i]!).toFixed(2)).join(',')} fov ${v.fov.toFixed(1)}${note ? ' |' + note : ''}`)
    if (note) notes.push(n + note)
    prev = v; ps = s
  }
  pen -= minSize * (o.sw ?? 100)
  return { pen, minSize, maxTurn, gap, dcos, notes, rows, wires }
}
if (o.one) {
  for (const n of [A - 3, A - 2, A - 1]) { const v = U(take, n) as View, s = seen(v, B(n)), s0 = seen(U(take, n - 1) as View, B(n - 1)); console.log(`${n} way U: he ${s.ball.toFixed(3)} at ${s.x.toFixed(3)},${s.y.toFixed(3)} way ${((s.x - s0.x) * 100).toFixed(1)},${((s.y - s0.y) * 100 * 9 / 16).toFixed(1)} | eye ${v.eye.map((x, i) => (x - [0, Y2, G2][i]!).toFixed(2)).join(',')} lens pace ${len(sub(v.eye, (U(take, n - 1) as View).eye)).toFixed(3)}`) }
  const r = evalP(o.p, true, true); console.log(r.rows.join('\n')); console.log(JSON.stringify({ pen: r.pen, least: r.minSize, turn: r.maxTurn, gap: r.gap, doorOff: Math.acos(r.dcos) * 180 / Math.PI, uWay: uWay.map((x) => +(x * 100).toFixed(2)), uLens })); process.exit(0)
}
let seed = o.seed ?? 1
const rnd = (): number => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296 }
const start = (): Pm => {
  const e: V3 = [4.8 + rnd() * 5, 6 + rnd() * 6, 3.5 + rnd() * 5]
  const yw = (n: number) => { const b = B(n); return Math.atan2(b[0] - e[0], -(b[1] - Y2 - e[1])) * 180 / Math.PI }, pt = (n: number) => { const b = B(n); return Math.atan2(0.5 - e[2], Math.hypot(b[0] - e[0], b[1] - Y2 - e[1])) * 180 / Math.PI }
  const f = 20 + rnd() * 14
  return [e[0], e[1], e[2], (rnd() - 0.5) * 2, (rnd() - 0.5) * 2, (rnd() - 0.5), (rnd() - 0.5), (rnd() - 0.5), 0, 2 + rnd() * 2, f, f, f, yw(A) - 6, pt(A), yw(sign) - 8, pt(sign), yw(cut - 1) - 6, pt(cut - 1)]
}
const STEP = [0.4, 0.4, 0.4, 0.3, 0.3, 0.2, 0.2, 0.2, 0.1, 0.3, 1.5, 1.5, 1.5, 2, 1.5, 2, 1.5, 2, 1.5]
let bestAll: { p: Pm; r: ReturnType<typeof evalP> } | null = null
const t0 = Date.now(), secs = (o.secs ?? 60) * 1000
let it = 0, runs = 0
while (Date.now() - t0 < secs) {
  let p = o.p && runs === 0 ? o.p as Pm : start(), r = evalP(p, false), stale = 0
  runs++
  while (stale < 1500 && Date.now() - t0 < secs) {
    it++
    const q = [...p]; const m = 1 + Math.floor(rnd() * 3)
    for (let j = 0; j < m; j++) { const i = Math.floor(rnd() * q.length); q[i] = q[i]! + (rnd() - 0.5) * 2 * STEP[i]! * (rnd() < 0.5 ? 1 : 0.2) }
    q[9] = Math.max(1.5, Math.min(6, q[9]!)); for (const i of [10, 11, 12]) q[i] = Math.max(14, Math.min(60, q[i]!))
    const r2 = evalP(q, false)
    if (r2.pen < r.pen) { p = q; r = r2; stale = 0 } else stale++
  }
  const rf = evalP(p, true)
  if (!bestAll || rf.pen < bestAll.r.pen) bestAll = { p, r: rf }
}
writeFileSync(o.out, JSON.stringify({ it, runs, p: bestAll!.p.map((x) => Math.round(x * 1000) / 1000), pen: bestAll!.r.pen, least: bestAll!.r.minSize, turn: bestAll!.r.maxTurn, gap: bestAll!.r.gap, doorOff: Math.acos(bestAll!.r.dcos) * 180 / Math.PI, wires: bestAll!.r.wires, notes: bestAll!.r.notes }) + '\n')
