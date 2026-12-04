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
// every frame typed in an option or below was found on the take whose top wall stood on 439: it is shifted by the take's own wall
const SH = W - 439
for (const k of ['moveFrom', 'moveTo', 'arTo', 'tubeTo', 'railFrom', 'railTo', 'garFrom', 'garTo', 'xFrom', 'postFrom', 'postTo', 'fifthTo', 'covFrom', 'topTo', 'flipTo']) if (typeof o[k] === 'number') o[k] += SH
for (const k of ['want', 'sizes']) if (o[k]) o[k] = Object.fromEntries(Object.entries(o[k]).map(([f, v]) => [Number(f) + SH, v]))
// THROUGH THE CLICK (option thru): the lay does not end on the click but on the next blow after it, with one place more ON the click
const BK = take.frameOf('bank.1' as never), END = o.thru ? BK : C
if (o.thru && !(BK > C)) throw new Error('no blow after the click to end on')
console.log('take: leaving ends', A, 'sling', take.frameOf('slingHazard' as never), 'wall', W, 'land', take.frameOf('try3Land' as never), 'click', C, 'next blow', BK, '| shift', SH, '| lengths', W - A, C - W)
const placed = (v: View): number[] => { const d = unit(sub(v.at, v.eye)); return [v.eye[0], v.eye[1] - Y2, v.eye[2] - G2, (Math.atan2(d[0], -d[1]) * 180) / Math.PI, (Math.asin(d[2]) * 180) / Math.PI, v.fov] }
const P: Record<number, number[]> = {}; for (let n = A - 5; n <= Math.max(C, BK) + 1; n++) P[n] = placed(plain(take, n) as View)
const BL = { at: [4 / 11, 7 / 17, 13 / 17], places: [[10.82, 11.746, 1.157, 10.998, -4.957, 30.878], [10.446, 12.295, 0.941, 20.938, -3.798, 24.407], [8.918, 12.654, 1.464, 33.693, -14.55, 28.893], [9.737, 12.635, 1.472, 24.46, -19.387, 41.076]] }
if (o.lift) { BL.places[1]![2] = o.lift; BL.places[1]![4] = o.lift === 1.3 ? -5.577 : -7.103 }
const herm = (kn: number[], q: number[][], m0: number[], m1: number[], n: number): number[] => {
  let i = 0; while (i < kn.length - 2 && n >= kn[i + 1]!) i++
  const span = kn[i + 1]! - kn[i]!, t = (n - kn[i]!) / span, t2 = t * t, t3 = t2 * t
  const step = (j: number, k: number): number => (j === 0 ? m0[k]! : j === kn.length - 1 ? m1[k]! : (q[j + 1]![k]! - q[j - 1]![k]!) / (kn[j + 1]! - kn[j - 1]!))
  return [0, 1, 2, 3, 4, 5].map((k) => (2 * t3 - 3 * t2 + 1) * q[i]![k]! + (t3 - 2 * t2 + t) * step(i, k) * span + (-2 * t3 + 3 * t2) * q[i + 1]![k]! + (t3 - t2) * step(i + 1, k) * span)
}
const dA = P[A]!.map((x, k) => x - P[A - 1]![k]!), dC = P[C]!.map((x, k) => x - P[C - 1]![k]!), dE = P[END]!.map((x, k) => x - P[END - 1]![k]!)
const sB = (n: number): number[] => n <= A || n >= C ? P[n]! : herm([A, A + BL.at[0]! * (W - A), W, W + BL.at[1]! * (C - W), W + BL.at[2]! * (C - W), C], [P[A]!, ...BL.places, P[C]!], dA, dC, n)
const BACK = o.back ?? 11 // the new lay leaves B this many frames before the wall
const J = W - BACK, sJ = sB(J), dJ = sJ.map((x, k) => x - sB(J - 1)[k]!)
const FILEKN = ((): number[] | null => { for (const k of ['one', 'dump', 'pace', 'wallz', 'jit']) if (typeof o[k] === 'string' && o[k] !== 'B') { const f = JSON.parse(readFileSync(o[k], 'utf8')); if (f.kn) return f.kn } return null })()
const KO: number[] = o.kn ?? FILEKN ?? [-5, 0, 3, 7, 13]
const KN: number[] = [J, ...KO.map((k) => W + k), ...(o.thru ? [C] : []), END]
const NP = KO.length + (o.thru ? 1 : 0)
type Pm = number[]
let REF: Record<number, number[]> | null = null
const stateAt = (p: Pm | null, n: number): number[] => (o.today ? P[n]! : !p || n <= J ? sB(n) : n >= END ? P[n]! : herm(KN, [sJ, ...Array.from({ length: NP }, (_, i) => p.slice(i * 6, i * 6 + 6)), P[END]!], dJ, dE, n))
const viewOf = (s: number[]): View => { const eye: V3 = [s[0]!, Y2 + s[1]!, G2 + s[2]!], r = (s[3]! * Math.PI) / 180, d = (s[4]! * Math.PI) / 180; return { eye, at: add(eye, mul([Math.sin(r) * Math.cos(d), -Math.cos(r) * Math.cos(d), Math.sin(d)], 6)), fov: Math.max(10, s[5]!) } }
const Bm: Record<number, V3> = {}; for (let n = A - 5; n <= Math.max(C, BK); n++) { const b = take.ballAt(n); Bm[n] = [b.x, b.y, b.z + 0.5] }
const WALLP: V3 = [Bm[W]![0], Bm[W]![1] - 0.5, G2 + 0.5]
if (o.wall) { console.log('he on the wall frame, Street:', (Bm[W]![0]).toFixed(2), (Bm[W]![1] - Y2).toFixed(2), (Bm[W]![2] - G2).toFixed(2), '| before', (Bm[W - 1]![0]).toFixed(2), (Bm[W - 1]![1] - Y2).toFixed(2), '| after', (Bm[W + 1]![0]).toFixed(2), (Bm[W + 1]![1] - Y2).toFixed(2)) }
const SL = take.frameOf('slingHazard' as never), SLP: V3 = [Bm[SL]![0] + 0.5, Bm[SL]![1], G2 + 0.5]
const FOOT = (n: number): V3 => [Bm[n]![0], Y2 + 0.3, G2], WTOP = (n: number): V3 => [Bm[n]![0], Y2 + 0.3, G2 + 1.15]
const WANT: Record<number, [number, number]> = o.want ?? { [W]: [-0.15, 0.3], [W + 1]: [0.38, 0.62], [W + 2]: [0.78, 9] }
if (o.near) { const rp = JSON.parse(readFileSync(o.near, 'utf8')).p; REF = {}; for (let n = J; n <= END; n++) REF[n] = stateAt(rp, n) }
const fl = flipperLine('street.flipper.right')
const FP: V3 = [fl.pivot[0], fl.pivot[1], G2 + 0.3], FT: V3 = [fl.tip[0], fl.tip[1], G2 + 0.3], LAND = take.frameOf('try3Land' as never)
const T0: V3 = [10, Y2 + 12.45, G2 + 0.5], T1: V3 = [10, Y2 + 14.15, G2 + 2.3], TD = unit(sub(T1, T0)), TL = len(sub(T1, T0))
const tube = (e: V3): number => { const w = sub(e, T0), t = Math.max(0, Math.min(TL, dot(w, TD))); return len(sub(w, mul(TD, t))) }
const GRID = new Uint8Array(readFileSync('/tmp/wiregrid.bin')), GX0 = 6, GY0 = 2.4, GH = 0.05, GNX = 224, GNY = 100, GNZ = 108
const barred = (eye: V3, p: V3, mask: number): boolean => {
  const d = sub(p, eye), far = len(d) - 0.3, u = unit(d)
  for (let q = 0.05; q < far; q += 0.045) {
    const i = Math.floor((eye[0] + u[0] * q - GX0) / GH), j = Math.floor((eye[1] + u[1] * q - Y2 - GY0) / GH), k = Math.floor((eye[2] + u[2] * q - G2) / GH)
    if (i < 0 || j < 0 || k < 0 || i >= GNX || j >= GNY || k >= GNZ) continue
    if (GRID[(i * GNY + j) * GNZ + k]! & mask) return true
  }
  return false
}
const FACE: [number, number][] = []; for (let dx = -(o.faceHalf ?? 1.6); dx <= (o.faceHalf ?? 1.6) + 0.001; dx += 0.2) for (let z = 0.1; z <= (o.faceTop ?? 1.25) + 0.001; z += 0.165) FACE.push([dx, z])
const ABOUT: V3[] = [[-0.75, 0, 0.5], [0.75, 0, 0.5], [-0.6, 0, 1.15], [0.6, 0, 1.15], [0, 0, 1.5], [0, -0.5, 1.4], [-0.5, -0.5, 1.6], [0.5, -0.5, 1.6], [0, -0.4, 2.0]]
const POSTS: V3[] = []; for (const dx of [-1.3, -1.05, -0.85, 0.85, 1.05, 1.3]) for (const z of [0.3, 0.9, 1.5, 2.1]) POSTS.push([dx, 0, z])
const postsBy = (v: View, b: V3): number => { let k = 0; for (const a of POSTS) if (barred(v.eye, [b[0] + a[0], b[1] + a[1], G2 + a[2]], 31)) k++; return k }
const railsOn = (v: View, b: V3): { face: number; about: number } => {
  let face = 0, about = 0
  for (const [dx, z] of FACE) if (barred(v.eye, [b[0] + dx, Y2 + 0.33, G2 + z], 31)) face++
  for (const a of ABOUT) if (barred(v.eye, [b[0] + a[0], b[1] + a[1], G2 + a[2]], 31)) about++
  return { face, about }
}
const GAR: V3[] = []; for (let a = 0; a < 360; a += 15) for (const z of [0, 1, 2, 3, 4, 4.8]) GAR.push([15.2 + 1.5 * Math.cos((a * Math.PI) / 180), Y2 + 5.45 + 1.5 * Math.sin((a * Math.PI) / 180), G2 + z])
const garageIn = (v: View): number => { let m = 0; for (const p of GAR) { const q = seen(v, p); if (q.ahead && q.x > 0 && q.x < 1 && q.y > 0 && q.y < 1) m = Math.max(m, Math.min(q.x, 1 - q.x)) } return m }
const arrow = (n: number, v: View): number => {
  const pose = poseOf(v), g = glassAt(n), seat = seatAt(n, pose.eye as never)
  if (!seat) return 0
  const a = project(pose, g.at as never, 16, 9), b = project(pose, [g.at[0] + seat.tip[0] * 25, g.at[1] + seat.tip[1] * 25, g.at[2] + seat.tip[2] * 25] as never, 16, 9)
  FORE[n] = Math.abs(dot(seat.tip as V3, unit(sub(g.at as V3, pose.eye as V3))))
  return (Math.atan2(b.x - a.x, -(b.y - a.y)) * 180) / Math.PI
}
const FORE: Record<number, number> = {}
const wrap = (a: number): number => Math.abs(((a + 540) % 360) - 180)
const SIZE: Record<number, number> = o.sizes ?? { [W - 2]: 0.205, [W - 1]: 0.187, [W]: 0.172, [W + 1]: 0.185, [W + 2]: 0.198, [W + 3]: 0.214, [W + 4]: 0.223, [W + 5]: 0.233, [W + 6]: 0.243 }
const FLOOR = (n: number): number => (n >= W - 1 && n <= W + 2 ? (o.floorW ?? 0.16) : 0.205)
const evalP = (p: Pm | null, full: boolean, say = false) => {
  let pen = 0, mt = 0, mtAt = 0, least = 9, rods = 0, minMove = 9, minAt = 0, maxArrow = 0, arAt = 0, fifth = 0
  const rows: string[] = []
  let pv: View | null = null, ps: ReturnType<typeof seen> | null = null, pe = 0, pa = 0, pd = 0, pey = 0
  let pyaw = 0, pdy = 0
  for (let n = J - 3; n <= END; n++) {
    const s0 = stateAt(p, n), v = viewOf(s0), b = Bm[n]!, s = seen(v, b), e: V3 = [s0[0]!, s0[1]!, s0[2]!]
    let note = ''
    const pen0 = pen
    const mine = n > J && n < END
    if (mine) {
      if (e[2] < 0.75) pen += (0.75 - e[2]) * 2000
      if (e[1] > 12.7) pen += (e[1] - 12.7) * (o.yw ?? 2000)
      if (e[0] < 3.6 || e[0] > 16.4) pen += 500
      const td = tube(v.eye); if (td < (o.tubeMin ?? 0.72) && n <= (o.tubeTo ?? (o.thru ? END : C - 5))) pen += ((o.tubeMin ?? 0.72) - td) * 3000; if (o.tubeLast && n === C - 1 && td < o.tubeLast) pen += (o.tubeLast - td) * 3000; if (say) note += ` tube ${td.toFixed(2)}`; if (td < 0.62) note += ` within ${td.toFixed(2)} of the tube's middle line`
      least = Math.min(least, s.ball)
      pen += Math.max(0, FLOOR(n) - s.ball) * (o.floorw ?? 8000)
      if (SIZE[n] !== undefined) pen += Math.max(0, Math.abs(s.ball - SIZE[n]!) - 0.003) * (o.sw ?? 3000)
      else if (n > W + 6) pen += Math.max(0, 0.235 - s.ball) * 4000 + Math.max(0, s.ball - 0.45) * 1000
      const r = s.ball / 2, top = s.y - r, bot = s.y + r
      if (n > C) { const out = Math.max(0, 0.06 - top, bot - 0.94); if (out > 0) { pen += out * 6000; note += ' NEAR THE EDGE' } }
      if (n <= (o.fifthTo ?? LAND)) { const out = Math.max(0, 0.205 - top, bot - 0.795); if (out > 0) { pen += out * (o.fw ?? 4000); fifth++; note += top < 0.2 ? ` top fifth by ${(0.2 - top).toFixed(2)}` : ` bottom fifth by ${(bot - 0.8).toFixed(2)}` } }
      const rx = (r * 9) / 16, ri = Math.min(s.x - rx, 1 - s.x - rx); if (ri < (o.edge ?? 0.09)) pen += ((o.edge ?? 0.09) - ri) * 4000
      if (n >= W + 4 && n <= W + 7 && s.x - rx < (o.left ?? 0.226)) { pen += ((o.left ?? 0.226) - (s.x - rx)) * 6000; note += ` left room ${(s.x - rx).toFixed(3)}` }
      if (n >= SL && n <= SL + 1 && n > J) { const q = seen(v, SLP); const m = Math.min(q.x, 1 - q.x, q.y, 1 - q.y) - (o.slingIn ?? 0.04); if (!q.ahead || m < 0) { pen += 200 - m * 3000; note += ' SLING OUT' } }
      { const ft = seen(v, FOOT(n)), wt = seen(v, WTOP(n)), dimg = (s.y - ft.y) / s.ball; const wn = WANT[n]; if (wn) { pen += (Math.max(0, wn[0] - dimg) + Math.max(0, dimg - wn[1])) * (o.ww ?? 3000); if (n === W) pen += Math.max(0, wt.y - (top - 0.03)) * 4000 + Math.max(0, 0.02 - wt.y) * 4000 } if (say && n >= W - 3 && n <= W + 4) note += ` | wall's foot ${dimg.toFixed(2)} of him over his middle (0.5 = at his rim), wall's top ${wt.y.toFixed(2)} down, look down ${(-s0[4]!).toFixed(1)}` }
      if (e[2] > (o.high ?? 9)) pen += (e[2] - (o.high ?? 9)) * 1000
      if (o.gmax && s0[5]! > o.gmax) pen += (s0[5]! - o.gmax) * 150
      if (o.gstep && pv && n > J) pen += Math.max(0, Math.abs(v.fov - pv.fov) - o.gstep) * (o.gsw ?? 600)
      if (o.clickSize && n >= LAND && n <= C + 2) pen += Math.max(0, o.clickSize - s.ball) * 6000
      if (o.flame && n >= W + 1 && n <= W + 9) pen += Math.max(0, 0.02 - (s.y - o.flame * s.ball)) * 6000
      if (o.xmax && n >= (o.xFrom ?? W + 1) && s.x > o.xmax) pen += (s.x - o.xmax) * 6000
      if (o.xmin && n >= W + 1 && n <= W + 10 && s.x < o.xmin) pen += (o.xmin - s.x) * 6000
      if ((o.pw || say) && n >= (o.postFrom ?? W - 1) && n <= (o.postTo ?? W + 2)) { const pk = postsBy(v, b); pen += (pk / POSTS.length) * (o.pw ?? 0); if (say) note += ` | things beside him ${pk}/${POSTS.length}` }
      if ((o.rw || say) && n >= (o.railFrom ?? W - 1) && n <= (o.railTo ?? W + 1)) { const rr = railsOn(v, b); pen += (rr.face / FACE.length + (rr.about / ABOUT.length) * 1.5) * (o.rw ?? 0); if (say) note += ` | rails or garage before the wall's face ${rr.face}/${FACE.length}, about him ${rr.about}/${ABOUT.length}` }
      if (o.hw && n <= W + 9) { let h = 0; for (const a of [[0, 0, 0.5], [-0.33, 0, 0.5], [0.33, 0, 0.5], [0, 0, 0.83], [0, 0, 0.17], [-0.62, 0, 0.5], [0.62, 0, 0.5], [0, 0, 1.12]]) if (barred(v.eye, [b[0] + a[0]!, b[1] + a[1]!, G2 + a[2]!], 15)) h++; pen += h * o.hw }
      if ((o.gar || say) && n >= (o.garFrom ?? W + 2) && n <= (o.garTo ?? W + 7)) { const gi = garageIn(v); pen += Math.max(0, gi - (o.sliver ?? 0.07)) * (o.gar ?? 0); if (say) note += ` | garage in to ${gi.toFixed(2)} of the width` }
      if (n >= W + 3 && n <= (o.topTo ?? W + 8) && top < (o.topRoom ?? 0)) pen += ((o.topRoom ?? 0) - top) * 6000
      if (REF && n >= W - 4 && n <= W + 8) { const q = REF[n]!, d = Math.hypot(e[0] - q[0]!, e[1] - q[1]!, e[2] - q[2]!); pen += Math.max(0, d - (o.nr ?? 0.35)) * 3000 }
      if (n > J && n <= W && ps && Bm[n - 1]) { const dn = len(sub(b, v.eye)), dp = len(sub(Bm[n - 1]!, pv!.eye)); pen += Math.max(0, dp - dn + 0.02) * (o.cw ?? 3000) + Math.max(0, s.ball - ps.ball + 0.001) * (o.gw ?? 20000) }
      if (n > W && n < C - 3 && ps && Bm[n - 1]) { const dn = len(sub(b, v.eye)), dp = len(sub(Bm[n - 1]!, pv!.eye)); pen += Math.max(0, dp - dn - 0.5) * (o.cw ?? 3000) }
      if (n >= W + 4 && n <= (o.flipTo ?? C + 2)) { const a = seen(v, FP), c = seen(v, FT); const m = Math.min(a.x, 1 - a.x, a.y, 1 - a.y, c.x, 1 - c.x, c.y, 1 - c.y) - (n >= LAND - 2 ? (o.flipM ?? 0.035) : 0.02); if (!a.ahead || !c.ahead || m < 0) { pen += n >= LAND - 2 ? (300 - m * 3000) * (o.flipw ?? 1) : (20 - m * 300) * (o.fsoft ?? 1); note += n >= LAND - 2 ? ' FLIPPER NOT WHOLE' : ' flipper not whole yet' } }
      if (n >= W - 2 && n <= W + 3) { const w = seen(v, WALLP), w2 = seen(v, [WALLP[0], WALLP[1], WALLP[2] + 1]); const m = Math.min(w.x, 1 - w.x, w.y, 1 - w.y, w2.y) - 0.03; if (!w.ahead || m < 0) { pen += 60 - m * 1000; note += ' WALL OUT' } }
    }
    const w = seen(v, WALLP), dw = Math.hypot(s.x - w.x, ((s.y - w.y) * 9) / 16)
    const ar = say || (o.aw && n >= W - 2 && n <= (o.arTo ?? W + 9)) ? arrow(n, v) : 0
    if (pv && ps) {
      const tu = (Math.acos(Math.min(1, dot(unit(sub(v.at, v.eye)), unit(sub(pv.at, pv.eye))))) * 180) / Math.PI
      const lp = len(sub(v.eye, pv.eye)), mv = Math.hypot(s.x - ps.x, ((s.y - ps.y) * 9) / 16), at = wrap(ar - pa)
      // the ground's slide in the picture (the place he stood on a frame ago, seen by the lens then and now) and the look round's pace and its change
      const so = seen(v, Bm[n - 1] ?? b), gs = Math.hypot(so.x - ps.x, ((so.y - ps.y) * 9) / 16), dy = ((s0[3]! - pyaw + 540) % 360) - 180, ddy = Math.abs(dy - pdy)
      if (say) note += ` | ground slid ${(gs * 100).toFixed(1)}, look round ${dy.toFixed(2)} a frame`
      if (n > J) {
        if (o.slide && n >= W + (o.slideFrom ?? 4) && n <= W + (o.slideTo ?? 7)) pen += Math.max(0, gs - o.slide * mv) * (o.slidew ?? 20000)
        if (o.ease && n >= C - (o.easeBack ?? 3) && n <= C + (o.easeOn ?? 4) && n > J + 1) pen += Math.max(0, ddy - o.ease) * (o.easew ?? 800)
        if (o.clickX && n === C) pen += Math.max(0, Math.abs(s.x - o.clickX) - 0.015) * (o.cxw ?? 20000)
      }
      pdy = dy
      if (n > J) {
        if (n < C || true) { if (tu > mt) { mt = tu; mtAt = n } pen += Math.max(0, tu - (o.turn ?? 2.4)) * 400 }
        pen += Math.max(0, 0.03 - lp) * 3000 + Math.max(0, lp - (o.fast ?? 0.9)) * 500
        if (n === W || n === W + 1) pen += Math.max(0, pe - lp - 0.01) * (o.bw ?? 6000)
        // through the click: the lens keeps a pace on the click's frame and the next, and brakes on neither the landing nor the click
        if (o.thru && (n === C || n === C + 1)) pen += Math.max(0, (o.clickGo ?? 0.25) - lp) * (o.kw ?? 8000)
        if (o.thru && (n === C || n === LAND)) pen += Math.max(0, pe - lp - 0.01) * (o.bw ?? 6000)
        if (o.fall && n > J && n <= W) pen += Math.max(0, (o.fall as number) / BACK - (e[1] - pey)) * 3000 + Math.max(0, s0[5]! - sJ[5]! - 1.5) * 100
        pen += Math.abs(lp - pe) > (o.jerk ?? 0.12) ? (Math.abs(lp - pe) - (o.jerk ?? 0.12)) * 1500 : 0
        if (n >= (o.moveFrom ?? W - 2) && n <= (o.moveTo ?? W + 7)) { if (mv < minMove) { minMove = mv; minAt = n } pen += Math.max(0, (o.move ?? 0.0165) - mv) * (o.mw ?? 20000) }
        if (n >= W - 1 && n <= W) pen += Math.max(0, dw - pd + 0.002) * 4000
        // he must fly across the picture on the way down, not ride with the lens: his move in the picture on these frames, and the lens no faster than he
        if (o.ride && n >= W + (o.rideFrom ?? 4) && n <= W + (o.rideTo ?? 9)) pen += Math.max(0, o.ride - mv) * (o.ridew ?? 30000) + Math.max(0, lp - (o.rideGo ?? 0.6)) * 3000
        if (n >= W + 1 && n <= W + 3) pen += Math.max(0, pd - dw + 0.002) * 4000
        if (n < END && (say || (o.aw && n >= W - 1 && n <= (o.arTo ?? W + 9)))) { if (at > maxArrow) { maxArrow = at; arAt = n } pen += Math.max(0, at - (o.arrow ?? 42)) * (o.aw ?? 0) }
      }
      if (say) note = ` moved ${(mv * 100).toFixed(1)} (to the wall ${(dw * 100).toFixed(0)}) lens turn ${tu.toFixed(2)} went ${lp.toFixed(2)} arrow ${ar.toFixed(0)} turned ${at.toFixed(0)} (along the sight ${(FORE[n] ?? 0).toFixed(2)})` + note
      pe = lp
    }
    let wv = 0
    if (mine && n >= (o.covFrom ?? W - 3) && n <= (o.thru ? END : W + 8)) {
      if (full || o.cov) {
        const c = cover(v.eye, b); wv = c.wire + c.solid
        const side = unit([-(b[1] - v.eye[1]), b[0] - v.eye[0], 0] as V3)
        const cl = cover(v.eye, add(b, mul(side, o.rim ?? 0.17))), cr = cover(v.eye, add(b, mul(side, -(o.rim ?? 0.17))))
        const near = cl.wire + cl.solid + cr.wire + cr.solid
        if (wv > 0) { rods++; note += ` ROD OVER HIM ${Math.round(wv * 17)}/17: ${c.by.join(',')}`; pen += (n >= W - 2 && n <= W + 2 ? 300 : (o.rodw ?? 60)) + wv * 300 } else if (near > 0) { note += ` ROD AT HIS RIM (${[...new Set([...cl.by, ...cr.by])].join(',')})`; pen += (n >= W - 2 && n <= W + 2 ? 600 : 40) + near * 400 }
        for (const t of STREET) if (t.kind === 'solid' && t.has(v.eye)) { pen += 500; note += ' LENS IN ' + t.id }
      }
    }
    if (say && o.wall && n >= W - 2 && n <= W + 3) { const w1 = seen(v, WALLP); note += ` | wall's point at ${w1.x.toFixed(3)} across ${w1.y.toFixed(3)} down` }
    if (o.closew && pv && Bm[n - 1] && n > LAND && n <= C) pen += Math.max(0, len(sub(Bm[n - 1]!, pv.eye)) - len(sub(b, v.eye)) - len(sub(b, Bm[n - 1]!)) * (o.closeShare ?? 0.97)) * o.closew
    if (say && Bm[n - 1]) { const dn = len(sub(b, v.eye)), dp = len(sub(Bm[n - 1]!, viewOf(stateAt(p, n - 1)).eye)); note += ` | lens nearer him by ${(dp - dn).toFixed(2)}, he flew ${len(sub(b, Bm[n - 1]!)).toFixed(2)}`; if (n === SL || n === SL + 1) { const q = seen(v, SLP); note += ` | sling's point ${q.x.toFixed(2)} across ${q.y.toFixed(2)} down` } }
    if (say && n >= A) rows.push(`${n}: size ${s.ball.toFixed(3)}, at ${s.x.toFixed(2)} across ${s.y.toFixed(2)} down; lens ${e.map((x) => x.toFixed(2)).join(',')} glass ${v.fov.toFixed(1)};${note} [pen ${(pen - pen0).toFixed(0)}]`)
    pv = v; ps = s; pa = ar; pd = dw; pey = e[1]; pyaw = s0[3]!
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
if (o.slab) { const p = o.slab === 'B' ? null : JSON.parse(readFileSync(o.slab, 'utf8')).p; for (let n = W - 3; n <= W + 9; n++) console.log(n, slabShare(viewOf(stateAt(p, n)))); throw new Error('DONE') }
if (o.wallz) { const p = JSON.parse(readFileSync(o.wallz, 'utf8')).p; for (const n of [W, W + 1, W + 2]) { const v = viewOf(stateAt(p, n)); const b = Bm[n]!; const sb = seen(v, b); console.log(n, 'he', sb.x.toFixed(3), sb.y.toFixed(3), 'size', sb.ball.toFixed(3), [0, 0.3, 0.58, 1, 1.5, 2, 2.5, 3, 4].map((z) => { const q = seen(v, [b[0], Y2 + 0.3, G2 + z]); return `z${z}: ${q.y.toFixed(3)}` }).join(' ')) } throw new Error('DONE') }
if (o.dump) { const p = JSON.parse(readFileSync(o.dump, 'utf8')).p; const all: Record<number, number[]> = {}; for (let n = A; n <= END; n++) all[n] = stateAt(p, n); writeFileSync('/tmp/far_B2.states.json', JSON.stringify(all)); console.log('dumped'); throw new Error('DONE') }
if (o.chk) { const all = JSON.parse(readFileSync('/tmp/far_B2.states.json', 'utf8')); let worst = 0; for (let n = A; n <= END; n++) { const a: number[] = all[n], b = placed(plain(take, n) as View); for (let k = 0; k < 6; k++) worst = Math.max(worst, Math.abs(a[k]! - b[k]!)); if (o.chk === 2) console.log(n, a.map((x, k) => (x - b[k]!).toFixed(3)).join(' ')) } console.log('the file with the switch on against the reckoned lay, frames', A, 'to', END, ': the greatest difference of any of the six numbers', worst.toExponential(2)); throw new Error('DONE') }
if (o.pace) {
  const p = o.pace === 'B' ? null : JSON.parse(readFileSync(o.pace, 'utf8')).p
  const out: string[] = []
  for (let n = W - 9; n <= W + 9; n++) {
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
const fromFile = (file: string): Pm => { const f = JSON.parse(readFileSync(file, 'utf8')), ok: number[] = f.kn ?? [-5, 0, 3, 7, 13]; if (JSON.stringify(ok) === JSON.stringify(KO) && (f.p as number[]).length === NP * 6) return f.p; if (JSON.stringify(ok) === JSON.stringify(KO)) return [...(f.p as number[]).slice(0, KO.length * 6), ...P[C]!]; const okn = [J, ...ok.map((k) => W + k), C]; return [...KO.flatMap((k) => herm(okn, [sJ, ...ok.map((_, i) => (f.p as number[]).slice(i * 6, i * 6 + 6)), P[C]!], dJ, dC, W + k)), ...(o.thru ? P[C]! : [])] }
const base: Pm = o.p ?? (o.start ? fromFile(o.start) : [...KO.flatMap((k) => sB(W + k)), ...(o.thru ? P[C]! : [])])
const STEP = (o.big ? [0.8, 0.8, 0.6, 3, 3, 3] : [0.4, 0.3, 0.3, 2.5, 2, 2])
let bestAll: { p: Pm; r: ReturnType<typeof evalP> } | null = null
const t0 = Date.now(), secs = (o.secs ?? 60) * 1000
let it = 0, runs = 0
while (Date.now() - t0 < secs) {
  let p = runs === 0 ? [...base] : base.map((x, i) => x + (o.only && !(o.only as number[]).includes(Math.floor(i / 6)) ? 0 : (rnd() - 0.5) * 2 * STEP[i % 6]! * (o.spread ?? 2))), r = evalP(p, false), stale = 0
  if (o.sure) r.pen += Math.max(0, sure(p) - 42) * 30
  runs++
  while (stale < (o.stale ?? 1500) && Date.now() - t0 < secs) {
    it++
    const q = [...p]; const m = 1 + Math.floor(rnd() * 3)
    for (let j = 0; j < m; j++) { const i = o.only ? (o.only as number[])[Math.floor(rnd() * o.only.length)]! * 6 + Math.floor(rnd() * 6) : Math.floor(rnd() * q.length); q[i] = q[i]! + (rnd() - 0.5) * 2 * STEP[i % 6]! * (rnd() < 0.5 ? 1 : 0.2) }
    const r2 = evalP(q, false)
    if (o.sure && r2.pen < r.pen) r2.pen += Math.max(0, sure(q) - 42) * 30
    if (r2.pen < r.pen) { p = q; r = r2; stale = 0 } else stale++
  }
  const rf = evalP(p, true)
  if (o.sure) rf.pen += Math.max(0, sure(p) - 42) * 30
  if (!bestAll || rf.pen < bestAll.r.pen) bestAll = { p, r: rf }
}
writeFileSync(o.out, JSON.stringify({ it, runs, back: BACK, kn: KO, thru: !!o.thru, wall: W, p: bestAll!.p.map((x) => Math.round(x * 10000) / 10000) }))
console.log(it, 'trials', runs, 'runs;', fmt(bestAll!.r), o.sure ? '| arrow most under shifts ' + sure(bestAll!.p).toFixed(0) : '')
