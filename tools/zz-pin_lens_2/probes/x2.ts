import { take } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/index'
import { kickToClick2 as U } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/click.h'
import { cover, STREET, flipperLine } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/cover'
import { seen, sub, len, unit, dot, add, mul, type V3, type View } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/math'
import { TIER_Y, floorZ } from '/home/user/workspace/green/src/table/layout'
import { writeFileSync, readFileSync, existsSync } from 'node:fs'
const G2 = floorZ(2), Y2 = TIER_Y[2]!
const o = JSON.parse(process.argv[2] ?? '{}')
const GRID: Record<string, { inside: boolean; h: Record<string, number> }> = {}
for (const i of [1, 2, 3, 4]) if (existsSync(`/tmp/x1_${i}.json`)) for (const l of readFileSync(`/tmp/x1_${i}.json`, 'utf8').split('\n')) if (l) { const r = JSON.parse(l); GRID[`${r.e[0].toFixed(1)},${r.e[1].toFixed(1)},${r.e[2].toFixed(1)}`] = r }
const cell = (e: V3) => { const r = (v: number, st: number, o0: number): number => Math.round((v - o0) / st) * st + o0; return GRID[`${r(e[0], 0.5, 0).toFixed(1)},${r(e[1] - Y2, 0.5, 0).toFixed(1)},${r(e[2] - G2, 0.6, 0.8).toFixed(1)}`] ?? null }
const B = (n: number): V3 => { const b = take.ballAt(n); return [b.x, b.y, b.z + 0.5] }
const A = take.frameOf('houseKick' as never) + 12, W = take.frameOf('wallTop' as never), C = take.frameOf('click1' as never), LAND = take.frameOf('try3Land' as never)
const ang = (v: View): [number, number] => { const d = unit(sub(v.at, v.eye)); return [Math.atan2(d[0], -d[1]) * 180 / Math.PI, Math.asin(d[2]) * 180 / Math.PI] }
const vA = U(take, A) as View, vA0 = U(take, A - 1) as View, vC = U(take, C) as View, vC0 = U(take, C - 1) as View
// state vector s = [x, y, z (street), yaw, pitch, fov]
const st = (v: View): number[] => [v.eye[0], v.eye[1] - Y2, v.eye[2] - G2, ...ang(v), v.fov]
const sA = st(vA), sC = st(vC), dA = st(vA).map((x, i) => x - st(vA0)[i]!), dC = st(vC).map((x, i) => x - st(vC0)[i]!)
const KN: number[] = o.kn ?? [A, 433, W, 445, 451, C]
// p: 4 inner knots x 6
type Pm = number[]
const hermite = (p0: number, m0: number, p1: number, m1: number, t: number): number => { const t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * p0 + (t3 - 2 * t2 + t) * m0 + (-2 * t3 + 3 * t2) * p1 + (t3 - t2) * m1 }
const stateAt = (p: Pm, n: number): number[] => {
  const K: number[][] = [sA, ...[0, 1, 2, 3].map((i) => p.slice(i * 6, i * 6 + 6)), sC]
  let i = 0; while (i < KN.length - 2 && n >= KN[i + 1]!) i++
  const a = KN[i]!, b = KN[i + 1]!, t = (n - a) / (b - a)
  const slope = (j: number, c: number): number => j === 0 ? dA[c]! : j === KN.length - 1 ? dC[c]! : (K[j + 1]![c]! - K[j - 1]![c]!) / (KN[j + 1]! - KN[j - 1]!)
  return [0, 1, 2, 3, 4, 5].map((c) => hermite(K[i]![c]!, slope(i, c) * (b - a), K[i + 1]![c]!, slope(i + 1, c) * (b - a), t))
}
const viewOf = (p: Pm, n: number): View => { const s = stateAt(p, n); const eye: V3 = [s[0]!, Y2 + s[1]!, G2 + s[2]!], yaw = s[3]! * Math.PI / 180, pit = s[4]! * Math.PI / 180; const d: V3 = [Math.sin(yaw) * Math.cos(pit), -Math.cos(yaw) * Math.cos(pit), Math.sin(pit)]; return { eye, at: add(eye, mul(d, 6)), fov: Math.max(10, s[5]!) } }
const rimIn = (v: View, c: V3): number => { const s = seen(v, c), r = s.ball / 2, rx = r * 9 / 16; return s.ahead ? Math.min(s.x - rx, 1 - s.x - rx, s.y - r, 1 - s.y - r) : -1 }
const WALLP: V3 = [B(W)[0], B(W)[1] - 0.5, G2 + 0.5]
const fl = flipperLine('street.flipper.right')
const FP: V3 = [fl.pivot[0], fl.pivot[1], G2 + 0.3], FT: V3 = [fl.tip[0], fl.tip[1], G2 + 0.3]
const evalP = (p: Pm, full: boolean, say = false) => {
  let slowOwn = 9, offMin = 9, pen = 0, least = 9, mt = 0, slow = 9, slowAt = 0, run = 0, maxRun = 0, wires = 0
  const rows: string[] = []
  let prev: View | null = null, ps: ReturnType<typeof seen> | null = null, pe = 0
  for (let n = A; n <= C; n++) {
    const v = viewOf(p, n), b = B(n), s = seen(v, b)
    let note = ''
    const e: V3 = [v.eye[0], v.eye[1] - Y2, v.eye[2] - G2]
    if (e[2] < 0.75) pen += (0.75 - e[2]) * 2000
    if (e[1] > 12.7) pen += (e[1] - 12.7) * 2000
    if (e[0] < 3.6 || e[0] > 16.4 || e[1] < 0.8) pen += 500
    if (e[2] > (o.zmax ?? 5)) pen += (e[2] - (o.zmax ?? 5)) * 500
    least = Math.min(least, s.ball); pen += Math.max(0, (o.size ?? 0.205) - s.ball) * 6000 + Math.max(0, s.ball - (o.big ?? 0.45)) * 1000
    const ri = rimIn(v, b); if (ri < 0.02) { pen += (0.02 - ri) * 3000; if (ri < 0) note += ' HE CUT' }
    if (n >= W && n <= LAND && s.y - s.ball / 2 < 0.1) note += ' top tenth'
    if (o.edge && n >= W - 4 && n <= W + 6) pen += Math.max(0, o.edge - Math.min(s.x, 1 - s.x)) * 4000
    if (n >= W && n <= LAND) pen += Math.max(0, (o.top ?? 0.1) - (s.y - s.ball / 2)) * (o.tw ?? 1500)
    if (n >= W - 2 && n <= W + 2) { const w = seen(v, WALLP); const m = Math.min(w.x, 1 - w.x, w.y, 1 - w.y) - 0.03; if (!w.ahead || m < 0) { pen += 60 - m * 1000; note += ' WALL OUT' } }
    if (n >= W && n < LAND) { const a = seen(v, FP), c = seen(v, FT); const m = Math.min(a.x, 1 - a.x, a.y, 1 - a.y, c.x, 1 - c.x, c.y, 1 - c.y); if (m < 0) { pen += (o.fw ?? 30) - m * 300; note += ' flipper out' } const big = Math.hypot((a.x - c.x) * 16 / 9, a.y - c.y); if (big > 2 * s.ball * 3.05 / 1) { /* the flipper is about 3 balls long: larger than twice him only if it reads over 6 of his widths */ } }
    if (prev) {
      const tu = Math.acos(Math.min(1, dot(unit(sub(v.at, v.eye)), unit(sub(prev.at, prev.eye))))) * 180 / Math.PI; mt = Math.max(mt, tu); pen += Math.max(0, tu - (o.turn ?? 3.5)) * 300
      const lp = len(sub(v.eye, prev.eye)); pen += Math.max(0, 0.012 - lp) * 3000 + Math.max(0, lp - (o.fast ?? 0.9)) * 500
      if (n === W || n === LAND || n === C) pen += Math.max(0, pe - lp - (o.dip ?? 0.06)) * 2000
      if (n >= W - 1 && n <= W + 3) pen += Math.max(0, (o.wp ?? 0) - lp) * 3000
      if (n > A + 1) pen += Math.abs(lp - pe) > 0.25 ? (Math.abs(lp - pe) - 0.25) * 1000 : 0
      pe = lp
      const dx = s.x - ps!.x, dy = (s.y - ps!.y) * 9 / 16, pace = o.across ? Math.abs(dx) : Math.hypot(dx, dy)
      const so = seen(v, B(n - 1)), ox = s.x - so.x, oy = (s.y - so.y) * 9 / 16, own = Math.hypot(ox, oy)
      if (n !== W && n !== take.frameOf('slingHazard' as never) && n < C) { if (own < slowOwn) slowOwn = own; pen += Math.max(0, (o.own ?? 0.0215) - own) * (o.pwt ?? 30000) }
      if (say) note += ` own ${(ox * 100).toFixed(1)},${(oy * 100).toFixed(1)}`
      if (n !== W && n !== take.frameOf('slingHazard' as never)) { if (pace < slow) { slow = pace; slowAt = n } pen += Math.max(0, (o.pace ?? 0.0215) - pace) * (o.pwt ?? 30000) }
      if (say) note = ` way ${(dx * 100).toFixed(1)},${(dy * 100).toFixed(1)} turn ${tu.toFixed(2)} lens ${lp.toFixed(2)}` + note
    }
    { const hx = b[0] - v.eye[0], hy = b[1] - v.eye[1], sn = Math.abs(hx) / Math.hypot(hx, hy); if (n >= (o.a0 ?? 432) && n <= (o.a1 ?? 449)) { offMin = Math.min(offMin, sn); pen += Math.max(0, (o.off ?? 0.5) - sn) * (o.ow ?? 1500) } if (say) note += ` off ${(Math.asin(Math.min(1, sn)) * 180 / Math.PI).toFixed(0)}` }
    let w = 0
    if (full) { const c = cover(v.eye, b, ['street.flipper.right']); w = c.wire + c.solid; if (w > 0) { note += ` over him ${Math.round(w * 17)}/17: ${c.by.join(',')}`; pen += c.solid * 400 } for (const t of STREET) if (t.has(v.eye)) { pen += 500; note += ' LENS IN ' + t.id } }
    else { const g = cell(v.eye); if (!g) pen += 100; else { if (g.inside) pen += 500; const q = g.h[String(n)] ?? 0; w = q >= 10 ? 1 : q / 17; if (q >= 10) pen += 150 } }
    if (w > 0) { wires++; run++; maxRun = Math.max(maxRun, run); pen += ((n % 2 === 0 ? 25 : 8) + w * 40 + (run > 2 ? 100 : 0)) * (o.ww ?? 1) } else run = 0
    if (say) rows.push(`${n} he ${s.ball.toFixed(3)} at ${s.x.toFixed(2)},${s.y.toFixed(2)} | eye ${e.map((x) => x.toFixed(2)).join(',')} fov ${v.fov.toFixed(1)}${note}`)
    prev = v; ps = s
  }
  return { pen, least, mt, slow, slowAt, wires, maxRun, rows, offMin, slowOwn }
}
if (o.hand) { const out: number[] = []; (o.hand as number[][]).forEach((h, i) => { const f = KN[i + 1]!, bb = B(f); const yaw = Math.atan2(bb[0] - h[0]!, -(bb[1] - Y2 - h[1]!)) * 180 / Math.PI, pit = Math.atan2(0.5 - h[2]!, Math.hypot(bb[0] - h[0]!, bb[1] - Y2 - h[1]!)) * 180 / Math.PI; out.push(h[0]!, h[1]!, h[2]!, yaw + h[3]!, pit + h[4]!, h[5]!) }); o.p = out; console.log(JSON.stringify(out.map((x) => +x.toFixed(3)))) }
if (o.one) { const r = evalP(o.p, true, true); console.log(r.rows.join('\n')); console.log(JSON.stringify({ pen: r.pen, least: r.least, turn: r.mt, slow: r.slow, slowAt: r.slowAt, wires: r.wires, run: r.maxRun, sA, sC, dA, dC })); process.exit(0) }
let seed = o.seed ?? 1
const rnd = (): number => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296 }
const start = (): Pm => {
  const side: V3 = [5.5 + rnd() * 5, 3 + rnd() * 8, 0.9 + rnd() * 3]
  const out: number[] = []
  KN.slice(1, 5).forEach((f, i) => { const k = [0.7, 1, 1, 0.6][i]!; const e: V3 = [sA[0]! + (side[0] - sA[0]!) * k, sA[1]! + (side[1] - sA[1]!) * k, sA[2]! + (side[2] - sA[2]!) * k]; const b = B(f); const yaw = Math.atan2(b[0] - e[0], -(b[1] - Y2 - e[1])) * 180 / Math.PI, pit = Math.atan2(0.5 - e[2], Math.hypot(b[0] - e[0], b[1] - Y2 - e[1])) * 180 / Math.PI; out.push(e[0], e[1], e[2], yaw + (rnd() - 0.5) * 10, pit, 24 + rnd() * 14) })
  return out
}
const STEP = [0.5, 0.5, 0.3, 3, 2, 2]
let bestAll: { p: Pm; r: ReturnType<typeof evalP> } | null = null
const t0 = Date.now(), secs = (o.secs ?? 60) * 1000
let it = 0, runs = 0
while (Date.now() - t0 < secs) {
  let p = o.p && runs === 0 ? o.p as Pm : start(), r = evalP(p, false), stale = 0
  runs++
  while (stale < 2500 && Date.now() - t0 < secs) {
    it++
    const q = [...p]; const m = 1 + Math.floor(rnd() * 3)
    for (let j = 0; j < m; j++) { const i = Math.floor(rnd() * q.length); q[i] = q[i]! + (rnd() - 0.5) * 2 * STEP[i % 6]! * (rnd() < 0.5 ? 1 : 0.2) }
    const r2 = evalP(q, false)
    if (r2.pen < r.pen) { p = q; r = r2; stale = 0 } else stale++
  }
  const rf = evalP(p, true)
  if (!bestAll || rf.pen < bestAll.r.pen) bestAll = { p, r: rf }
}
const r = bestAll!.r
writeFileSync(o.out, JSON.stringify({ it, runs, p: bestAll!.p.map((x) => Math.round(x * 1000) / 1000), pen: r.pen, least: r.least, turn: r.mt, slow: r.slow, slowAt: r.slowAt, wires: r.wires, run: r.maxRun, own: r.slowOwn, off: Math.asin(Math.min(1, r.offMin)) * 180 / Math.PI }) + '\n')
