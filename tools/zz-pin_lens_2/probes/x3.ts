import { take } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/index'
import { kickToClick2 as plain } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/click.h'
import { cover, STREET, flipperLine } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/cover'
import { seen, sub, add, mul, unit, dot, len, poseOf, type V3, type View } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/math'
import { NAMES } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/take'
import { seatAt, glassAt } from '/home/user/workspace/green/src/scenes/pinball/s03/hero'
import { project } from '/home/user/workspace/green/src/stage/camera'
import { TIER_Y, floorZ } from '/home/user/workspace/green/src/table/layout'
import { writeFileSync, readFileSync } from 'node:fs'
const o = JSON.parse(process.argv[2] ?? '{}')
const G2 = floorZ(2), Y2 = TIER_Y[2]!
const A = take.frameOf(NAMES.kick) + 12, W = take.frameOf('wallTop' as never), C = take.frameOf(NAMES.click1)
const placed = (v: View): number[] => { const d = unit(sub(v.at, v.eye)); return [v.eye[0], v.eye[1] - Y2, v.eye[2] - G2, (Math.atan2(d[0], -d[1]) * 180) / Math.PI, (Math.asin(d[2]) * 180) / Math.PI, v.fov] }
const P: Record<number, number[]> = {}; for (let n = A - 1; n <= C + 1; n++) P[n] = placed(plain(take, n) as View)
const BL = { at: [4 / 11, 7 / 17, 13 / 17], places: [[10.82, 11.746, 1.157, 10.998, -4.957, 30.878], [10.446, 12.295, 0.941, 20.938, -3.798, 24.407], [8.918, 12.654, 1.464, 33.693, -14.55, 28.893], [9.737, 12.635, 1.472, 24.46, -19.387, 41.076]] }
if (o.lift) { BL.places[1]![2] = o.lift; BL.places[1]![4] = o.lift === 1.3 ? -5.577 : -7.103 }
const herm = (kn: number[], q: number[][], m0: number[], m1: number[], n: number): number[] => {
  let i = 0; while (i < kn.length - 2 && n >= kn[i + 1]!) i++
  const span = kn[i + 1]! - kn[i]!, t = (n - kn[i]!) / span, t2 = t * t, t3 = t2 * t
  const step = (j: number, k: number): number => (j === 0 ? m0[k]! : j === kn.length - 1 ? m1[k]! : (q[j + 1]![k]! - q[j - 1]![k]!) / (kn[j + 1]! - kn[j - 1]!))
  return [0, 1, 2, 3, 4, 5].map((k) => (2 * t3 - 3 * t2 + 1) * q[i]![k]! + (t3 - 2 * t2 + t) * step(i, k) * span + (-2 * t3 + 3 * t2) * q[i + 1]![k]! + (t3 - t2) * step(i + 1, k) * span)
}
const dA = P[A]!.map((x, k) => x - P[A - 1]![k]!), dC = P[C]!.map((x, k) => x - P[C - 1]![k]!)
const sB = (n: number): number[] => n <= A || n >= C ? P[n]! : herm([A, A + BL.at[0]! * (W - A), W, W + BL.at[1]! * (C - W), W + BL.at[2]! * (C - W), C], [P[A]!, ...BL.places, P[C]!], dA, dC, n)
const BACK = o.back ?? 3 // the new lay leaves B this many frames before the wall
const J = W - BACK, sJ = sB(J), dJ = sJ.map((x, k) => x - sB(J - 1)[k]!)
const KN: number[] = [J, W, W + 3, W + 7, W + 13, C]
type Pm = number[]
const stateAt = (p: Pm | null, n: number): number[] => (o.today ? P[n]! : !p || n <= J ? sB(n) : n >= C ? P[n]! : herm(KN, [sJ, ...[0, 1, 2, 3].map((i) => p.slice(i * 6, i * 6 + 6)), P[C]!], dJ, dC, n))
const viewOf = (s: number[]): View => { const eye: V3 = [s[0]!, Y2 + s[1]!, G2 + s[2]!], r = (s[3]! * Math.PI) / 180, d = (s[4]! * Math.PI) / 180; return { eye, at: add(eye, mul([Math.sin(r) * Math.cos(d), -Math.cos(r) * Math.cos(d), Math.sin(d)], 6)), fov: Math.max(10, s[5]!) } }
const Bm: Record<number, V3> = {}; for (let n = A - 1; n <= C; n++) { const b = take.ballAt(n); Bm[n] = [b.x, b.y, b.z + 0.5] }
const WALLP: V3 = [Bm[W]![0], Bm[W]![1] - 0.5, G2 + 0.5]
if (o.wall) { console.log('he on the wall frame, Street:', (Bm[W]![0]).toFixed(2), (Bm[W]![1] - Y2).toFixed(2), (Bm[W]![2] - G2).toFixed(2), '| before', (Bm[W - 1]![0]).toFixed(2), (Bm[W - 1]![1] - Y2).toFixed(2), '| after', (Bm[W + 1]![0]).toFixed(2), (Bm[W + 1]![1] - Y2).toFixed(2)) }
const fl = flipperLine('street.flipper.right')
const FP: V3 = [fl.pivot[0], fl.pivot[1], G2 + 0.3], FT: V3 = [fl.tip[0], fl.tip[1], G2 + 0.3], LAND = take.frameOf('try3Land' as never)
const T0: V3 = [10, Y2 + 12.45, G2 + 0.5], T1: V3 = [10, Y2 + 14.15, G2 + 2.3], TD = unit(sub(T1, T0)), TL = len(sub(T1, T0))
const tube = (e: V3): number => { const w = sub(e, T0), t = Math.max(0, Math.min(TL, dot(w, TD))); return len(sub(w, mul(TD, t))) }
const arrow = (n: number, v: View): number => {
  const pose = poseOf(v), g = glassAt(n), seat = seatAt(n, pose.eye as never)
  if (!seat) return 0
  const a = project(pose, g.at as never, 16, 9), b = project(pose, [g.at[0] + seat.tip[0] * 25, g.at[1] + seat.tip[1] * 25, g.at[2] + seat.tip[2] * 25] as never, 16, 9)
  FORE[n] = Math.abs(dot(seat.tip as V3, unit(sub(g.at as V3, pose.eye as V3))))
  return (Math.atan2(b.x - a.x, -(b.y - a.y)) * 180) / Math.PI
}
const FORE: Record<number, number> = {}
const wrap = (a: number): number => Math.abs(((a + 540) % 360) - 180)
const SIZE: Record<number, number> = o.sizes ?? { 437: 0.205, 438: 0.187, 439: 0.172, 440: 0.185, 441: 0.198, 442: 0.214, 443: 0.223, 444: 0.233, 445: 0.243 }
const FLOOR = (n: number): number => (n >= W - 1 && n <= W + 2 ? 0.16 : 0.205)
const evalP = (p: Pm | null, full: boolean, say = false) => {
  let pen = 0, mt = 0, mtAt = 0, least = 9, rods = 0, minMove = 9, minAt = 0, maxArrow = 0, arAt = 0, fifth = 0
  const rows: string[] = []
  let pv: View | null = null, ps: ReturnType<typeof seen> | null = null, pe = 0, pa = 0, pd = 0, pey = 0
  for (let n = J - 3; n <= C; n++) {
    const s0 = stateAt(p, n), v = viewOf(s0), b = Bm[n]!, s = seen(v, b), e: V3 = [s0[0]!, s0[1]!, s0[2]!]
    let note = ''
    const mine = n > J && n < C
    if (mine) {
      if (e[2] < 0.75) pen += (0.75 - e[2]) * 2000
      if (e[1] > 12.7) pen += (e[1] - 12.7) * 2000
      if (e[0] < 3.6 || e[0] > 16.4) pen += 500
      const td = tube(v.eye); if (td < 0.72 && n <= C - 5) pen += (0.72 - td) * 3000; if (td < 0.62) note += ` within ${td.toFixed(2)} of the tube's middle line`
      least = Math.min(least, s.ball)
      pen += Math.max(0, FLOOR(n) - s.ball) * 8000
      if (SIZE[n] !== undefined) pen += Math.max(0, Math.abs(s.ball - SIZE[n]!) - 0.003) * (o.sw ?? 3000)
      else if (n > W + 6) pen += Math.max(0, 0.235 - s.ball) * 4000 + Math.max(0, s.ball - 0.45) * 1000
      const r = s.ball / 2, top = s.y - r, bot = s.y + r
      if (n <= (o.fifthTo ?? 452)) { const out = Math.max(0, 0.205 - top, bot - 0.795); if (out > 0) { pen += out * (o.fw ?? 4000); fifth++; note += top < 0.2 ? ` top fifth by ${(0.2 - top).toFixed(2)}` : ` bottom fifth by ${(bot - 0.8).toFixed(2)}` } }
      const rx = (r * 9) / 16, ri = Math.min(s.x - rx, 1 - s.x - rx); if (ri < (o.edge ?? 0.09)) pen += ((o.edge ?? 0.09) - ri) * 4000
      if (n >= W + 4) { const a = seen(v, FP), c = seen(v, FT); const m = Math.min(a.x, 1 - a.x, a.y, 1 - a.y, c.x, 1 - c.x, c.y, 1 - c.y) - (n >= LAND - 2 ? 0.035 : 0.02); if (!a.ahead || !c.ahead || m < 0) { pen += (n >= LAND - 2 ? 300 : 20) - m * (n >= LAND - 2 ? 3000 : 300); note += n >= LAND - 2 ? ' FLIPPER NOT WHOLE' : ' flipper not whole yet' } }
      if (n >= W - 2 && n <= W + 3) { const w = seen(v, WALLP), w2 = seen(v, [WALLP[0], WALLP[1], WALLP[2] + 1]); const m = Math.min(w.x, 1 - w.x, w.y, 1 - w.y, w2.y) - 0.03; if (!w.ahead || m < 0) { pen += 60 - m * 1000; note += ' WALL OUT' } }
    }
    const w = seen(v, WALLP), dw = Math.hypot(s.x - w.x, ((s.y - w.y) * 9) / 16)
    const ar = say || (o.aw && n >= W - 2 && n <= W + 9) ? arrow(n, v) : 0
    if (pv && ps) {
      const tu = (Math.acos(Math.min(1, dot(unit(sub(v.at, v.eye)), unit(sub(pv.at, pv.eye))))) * 180) / Math.PI
      const lp = len(sub(v.eye, pv.eye)), mv = Math.hypot(s.x - ps.x, ((s.y - ps.y) * 9) / 16), at = wrap(ar - pa)
      if (n > J) {
        if (n < C || true) { if (tu > mt) { mt = tu; mtAt = n } pen += Math.max(0, tu - (o.turn ?? 2.4)) * 400 }
        pen += Math.max(0, 0.03 - lp) * 3000 + Math.max(0, lp - 0.9) * 500
        if (n === W || n === W + 1) pen += Math.max(0, pe - lp - 0.01) * 6000
        if (o.fall && n > J && n <= W) pen += Math.max(0, (o.fall as number) / BACK - (e[1] - pey)) * 3000 + Math.max(0, s0[5]! - sJ[5]! - 1.5) * 100
        pen += Math.abs(lp - pe) > (o.jerk ?? 0.12) ? (Math.abs(lp - pe) - (o.jerk ?? 0.12)) * 1500 : 0
        if (n >= W - 2 && n <= W + 7) { if (mv < minMove) { minMove = mv; minAt = n } pen += Math.max(0, (o.move ?? 0.0165) - mv) * (o.mw ?? 20000) }
        if (n >= W - 1 && n <= W) pen += Math.max(0, dw - pd + 0.002) * 4000
        if (n >= W + 1 && n <= W + 3) pen += Math.max(0, pd - dw + 0.002) * 4000
        if (n < C && (say || (o.aw && n >= W - 1 && n <= W + 9))) { if (at > maxArrow) { maxArrow = at; arAt = n } pen += Math.max(0, at - (o.arrow ?? 42)) * (o.aw ?? 0) }
      }
      if (say) note = ` moved ${(mv * 100).toFixed(1)} (to the wall ${(dw * 100).toFixed(0)}) lens turn ${tu.toFixed(2)} went ${lp.toFixed(2)} arrow ${ar.toFixed(0)} turned ${at.toFixed(0)} (along the sight ${(FORE[n] ?? 0).toFixed(2)})` + note
      pe = lp
    }
    let wv = 0
    if (mine && n >= W - 3 && n <= W + 8) {
      if (full || o.cov) {
        const c = cover(v.eye, b); wv = c.wire + c.solid
        const side = unit([-(b[1] - v.eye[1]), b[0] - v.eye[0], 0] as V3)
        const cl = cover(v.eye, add(b, mul(side, o.rim ?? 0.17))), cr = cover(v.eye, add(b, mul(side, -(o.rim ?? 0.17))))
        const near = cl.wire + cl.solid + cr.wire + cr.solid
        if (wv > 0) { rods++; note += ` ROD OVER HIM ${Math.round(wv * 17)}/17: ${c.by.join(',')}`; pen += (n >= W - 2 && n <= W + 2 ? 300 : 60) + wv * 300 } else if (near > 0) { note += ` ROD AT HIS RIM (${[...new Set([...cl.by, ...cr.by])].join(',')})`; pen += (n >= W - 2 && n <= W + 2 ? 600 : 40) + near * 400 }
        for (const t of STREET) if (t.kind === 'solid' && t.has(v.eye)) { pen += 500; note += ' LENS IN ' + t.id }
      }
    }
    if (say && o.wall && n >= W - 2 && n <= W + 3) { const w1 = seen(v, WALLP); note += ` | wall's point at ${w1.x.toFixed(3)} across ${w1.y.toFixed(3)} down` }
    if (say && n >= 434) rows.push(`${n}: size ${s.ball.toFixed(3)}, at ${s.x.toFixed(2)} across ${s.y.toFixed(2)} down; lens ${e.map((x) => x.toFixed(2)).join(',')} glass ${v.fov.toFixed(1)};${note}`)
    pv = v; ps = s; pa = ar; pd = dw; pey = e[1]
  }
  return { pen, mt, mtAt, least, rods, minMove, minAt, maxArrow, arAt, fifth, rows }
}
const arrowMost = (p: Pm, d: number[]): number => {
  let m = 0, pa = 0
  for (let n = W - 2; n <= W + 10; n++) { const s0 = [...stateAt(p, n)]; if (n > J) { s0[0]! += d[0]!; s0[1]! += d[1]!; s0[2]! += d[2]! } const a = arrow(n, viewOf(s0)); if (n > W - 2) m = Math.max(m, wrap(a - pa)); pa = a }
  return m
}
const SHIFTS = [[0.05, 0, 0], [-0.05, 0, 0], [0, 0, 0.05], [0, 0, -0.05], [0, -0.05, 0]]
const sure = (p: Pm): number => Math.max(...SHIFTS.map((d) => arrowMost(p, d)))
const fmt = (r: ReturnType<typeof evalP>) => `pen ${r.pen.toFixed(0)} | lens turn most ${r.mt.toFixed(2)} on ${r.mtAt} | least size ${r.least.toFixed(3)} | rods over him on ${r.rods} frames | least move ${(r.minMove * 100).toFixed(2)} hundredths of the width on ${r.minAt} | arrow's most turn ${r.maxArrow.toFixed(0)} on ${r.arAt} | frames in a fifth ${r.fifth}`
if (o.ref) { const r = evalP(null, true, true); console.log('B' + (o.lift ? ' lifted ' + o.lift : '') + ': ' + fmt(r)); console.log(r.rows.join('\n')); throw new Error("DONE") }
const slabShare = (v: View): string => {
  const d = unit(sub(v.at, v.eye)), r = unit([-d[1], d[0], 0] as V3), u: V3 = [r[1] * d[2] - r[2] * d[1], r[2] * d[0] - r[0] * d[2], r[0] * d[1] - r[1] * d[0]]
  const th = Math.tan((v.fov * Math.PI) / 360)
  // which way is right and up in the picture: test by seen()
  const t1 = seen(v, add(v.eye, add(mul(d, 5), mul(r, 1)))), t2 = seen(v, add(v.eye, add(mul(d, 5), mul(u, 1))))
  const sr = t1.x > 0.5 ? 1 : -1, su = t2.y < 0.5 ? 1 : -1
  let hit = 0, tot = 0, low = 0, chk = ''
  for (let j = 0; j < 27; j++) for (let i = 0; i < 48; i++) {
    const px = (i + 0.5) / 48, py = (j + 0.5) / 27
    const dir = add(d, add(mul(r, sr * (px - 0.5) * 2 * th * (16 / 9)), mul(u, su * (0.5 - py) * 2 * th)))
    if (i === 40 && j === 20) { const q = seen(v, add(v.eye, mul(dir, 4))); chk = `${(q.x - px).toFixed(3)},${(q.y - py).toFixed(3)}` }
    tot++
    const dn = unit(dir); let got = false
    for (let k = 0.05; k < 5 && !got; k += 0.05) { const q = add(v.eye, mul(dn, k)); if (q[2] < G2) break; const w = sub(q, T0), t = dot(w, TD); if (t > -0.75 && t < TL && len(sub(w, mul(TD, t))) < 0.6) got = true }
    if (got) { hit++; low = Math.max(low, py) }
  }
  return `tube ${((hit / tot) * 100).toFixed(1)}%`
}
if (o.slab) { const p = o.slab === 'B' ? null : JSON.parse(readFileSync(o.slab, 'utf8')).p; for (let n = 436; n <= 448; n++) console.log(n, slabShare(viewOf(stateAt(p, n)))); throw new Error('DONE') }
if (o.dump) { const p = JSON.parse(readFileSync(o.dump, 'utf8')).p; const all: Record<number, number[]> = {}; for (let n = A; n <= C; n++) all[n] = stateAt(p, n); writeFileSync('/tmp/far_B2.states.json', JSON.stringify(all)); console.log('dumped'); throw new Error('DONE') }
if (o.chk) { const all = JSON.parse(readFileSync('/tmp/far_B2.states.json', 'utf8')); let worst = 0; for (let n = A; n <= C; n++) { const a: number[] = all[n], b = placed(plain(take, n) as View); for (let k = 0; k < 6; k++) worst = Math.max(worst, Math.abs(a[k]! - b[k]!)) } console.log('the file with the switch on against the reckoned lay, frames', A, 'to', C, ': the greatest difference of any of the six numbers', worst.toExponential(2)); throw new Error('DONE') }
if (o.pace) {
  const p = o.pace === 'B' ? null : JSON.parse(readFileSync(o.pace, 'utf8')).p
  const out: string[] = []
  for (let n = 430; n <= 448; n++) {
    const v = viewOf(stateAt(p, n)), v0 = viewOf(stateAt(p, n - 1)), s = seen(v, Bm[n]!), s0 = seen(v0, Bm[n - 1]!), so = seen(v, Bm[n - 1]!)
    const pace = Math.hypot(s.x - s0.x, ((s.y - s0.y) * 9) / 16), own = Math.hypot(s.x - so.x, ((s.y - so.y) * 9) / 16)
    out.push(`${n}: ${(pace * 100).toFixed(1)} / ${(own * 100).toFixed(1)}`)
  }
  console.log(out.join('; ')); throw new Error('DONE')
}
if (o.one) { const p = JSON.parse(readFileSync(o.one, 'utf8')).p; const r = evalP(p, true, true); console.log(fmt(r), '| arrow most turn with the lens shifted 0.05 each way:', SHIFTS.map((d) => arrowMost(p, d).toFixed(0)).join(' ')); console.log(r.rows.join('\n')); throw new Error("DONE") }
if (o.jit) { const p0: Pm = JSON.parse(readFileSync(o.jit, 'utf8')).p; let sd = 7; const rn = (): number => { sd = (sd * 1664525 + 1013904223) % 4294967296; return sd / 4294967296 }; const out: string[] = []; for (let i = 0; i < 24; i++) { const q = p0.map((x) => x + (i ? (rn() - 0.5) * 2 * (o.amp ?? 0.003) : 0)); const r = evalP(q, false, true); out.push(`${r.maxArrow.toFixed(0)}@${r.arAt}`) } console.log('arrow most turn under small shifts:', out.join(' ')); throw new Error('DONE') }
let seed = o.seed ?? 1
const rnd = (): number => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296 }
const base: Pm = o.p ?? [...sB(W), ...sB(W + 3), ...sB(W + 7), ...sB(W + 13)]
const STEP = [0.4, 0.3, 0.3, 2.5, 2, 2]
let bestAll: { p: Pm; r: ReturnType<typeof evalP> } | null = null
const t0 = Date.now(), secs = (o.secs ?? 60) * 1000
let it = 0, runs = 0
while (Date.now() - t0 < secs) {
  let p = runs === 0 ? [...base] : base.map((x, i) => x + (rnd() - 0.5) * 2 * STEP[i % 6]! * (o.spread ?? 2)), r = evalP(p, false), stale = 0
  if (o.sure) r.pen += Math.max(0, sure(p) - 42) * 30
  runs++
  while (stale < (o.stale ?? 1500) && Date.now() - t0 < secs) {
    it++
    const q = [...p]; const m = 1 + Math.floor(rnd() * 3)
    for (let j = 0; j < m; j++) { const i = Math.floor(rnd() * q.length); q[i] = q[i]! + (rnd() - 0.5) * 2 * STEP[i % 6]! * (rnd() < 0.5 ? 1 : 0.2) }
    const r2 = evalP(q, false)
    if (o.sure && r2.pen < r.pen) r2.pen += Math.max(0, sure(q) - 42) * 30
    if (r2.pen < r.pen) { p = q; r = r2; stale = 0 } else stale++
  }
  const rf = evalP(p, true)
  if (o.sure) rf.pen += Math.max(0, sure(p) - 42) * 30
  if (!bestAll || rf.pen < bestAll.r.pen) bestAll = { p, r: rf }
}
writeFileSync(o.out, JSON.stringify({ it, runs, back: BACK, p: bestAll!.p.map((x) => Math.round(x * 10000) / 10000) }))
console.log(it, 'trials', runs, 'runs;', fmt(bestAll!.r), o.sure ? '| arrow most under shifts ' + sure(bestAll!.p).toFixed(0) : '')
