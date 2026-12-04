// alt.ts: two other lenses for the stretch from the top wall's blow to the click, reckoned outright (no lens file): A, the lens stays high and
// lets him fall away from it; B, a cut after the wall's blow to a low lens near the flipper, which he flies toward. Prints, frame by frame, his
// size and place, what crosses him, the lens's turn and travel, how far the floor under his landing slides against his own step, the flipper.
import { take, viewAt } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/index'
import { cover, between, flipperLine } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/cover'
import { seen, aim, sub, unit, add, mul, dot, len, type V3, type View } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/math'
const o = JSON.parse(process.argv[2] ?? '{}')
const f = (s: string): number => take.frameOf(s as never)
const wall = f('wallTop'), land = f('try3Land'), click = f('click1'), bank = f('bank.1')
const Y = 37.75, Z = -3, S = (p: number[]): V3 => [p[0]!, p[1]! + Y, p[2]! + Z]
const he = (n: number): V3 => { const b = take.ballAt(n); return [b.x, b.y, b.z + 0.5] }
const fl = flipperLine('street.flipper.right'), L = take.ballAt(land), fix: V3 = [L.x, L.y, L.z]
const crossed = (eye: V3, m: V3): number => {
  const c = cover(eye, m), fw = unit(sub(m, eye)), r = unit([fw[1], -fw[0], 0]), up: V3 = [r[1] * fw[2] - r[2] * fw[1], r[2] * fw[0] - r[0] * fw[2], r[0] * fw[1] - r[1] * fw[0]]
  let rim = 0; for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; if (between(eye, add(m, add(mul(r, 0.5 * Math.cos(a)), mul(up, 0.5 * Math.sin(a)))), 0.5).length) rim++ }
  return Math.round((c.solid + c.wire) * 17) + rim
}
// a view from a place: he at (sx, sy), the glass set for a size of him, held between two glasses
const mk = (eye: V3, n: number, sx: number, sy: number, size: number, g0: number, g1: number): View => {
  const m = he(n), d = len(sub(m, eye)), fov = Math.max(g0, Math.min(g1, (2 * Math.atan(0.5 / (d * size)) * 180) / Math.PI))
  return { eye, at: aim(eye, m, sx, sy, fov), fov }
}
const lay = (name: string, from: number, to: number, view: (n: number) => View): void => {
  console.log(`== ${name}`)
  let pv: View | null = null, pf: { x: number; y: number } | null = null, ph: { x: number; y: number } | null = null, tm = 0, sm = 9, sl = 0, xs = 0, gm = 0
  for (let n = from; n <= to; n++) {
    const v = view(n), m = he(n), h = seen(v, m), fm = seen(v, fix), d = unit(sub(v.at, v.eye)), x = crossed(v.eye, m)
    const t = pv ? (Math.acos(Math.min(1, dot(d, unit(sub(pv.at, pv.eye))))) * 180) / Math.PI : 0, w = pv ? len(sub(v.eye, pv.eye)) : 0, g = pv ? Math.abs(v.fov - pv.fov) : 0
    const rel = pf && ph ? Math.hypot((fm.x - pf.x - (h.x - ph.x)) * 960, (fm.y - pf.y - (h.y - ph.y)) * 540) : 0, own = ph ? Math.hypot((h.x - ph.x) * 960, (h.y - ph.y) * 540) : 0, fsl = pf ? Math.hypot((fm.x - pf.x) * 960, (fm.y - pf.y) * 540) : 0
    const p = seen(v, [fl.pivot[0], fl.pivot[1], L.z + 0.3] as V3), q = seen(v, [fl.tip[0], fl.tip[1], L.z + 0.3] as V3), inp = (k: { x: number; y: number }): boolean => k.x > 0.01 && k.x < 0.99 && k.y > 0.01 && k.y < 0.99
    tm = Math.max(tm, t); sm = Math.min(sm, h.ball); if (n >= wall + 6 && n <= click - 4) sl = Math.max(sl, fsl); xs += x; gm = Math.max(gm, g)
    if (o.say !== false && (n % 2 === 0 || o.all)) console.log(`${n} he ${h.x.toFixed(2)},${h.y.toFixed(2)} size ${h.ball.toFixed(3)} crossed ${x} | lens ${v.eye[0].toFixed(2)},${(v.eye[1] - Y).toFixed(2)},${(v.eye[2] - Z).toFixed(2)} went ${w.toFixed(2)} turn ${t.toFixed(2)} down ${((-Math.asin(d[2]) * 180) / Math.PI).toFixed(1)} glass ${v.fov.toFixed(1)} | he moves ${own.toFixed(0)}, floor ${fsl.toFixed(0)} | flipper ${inp(p) && inp(q) ? 'whole' : 'cut'}`)
    pv = v; pf = fm; ph = h
  }
  console.log(`   turn most ${tm.toFixed(2)} | he least ${sm.toFixed(3)} | floor's slide most ${sl.toFixed(0)} (frames ${wall + 6} to ${click - 4}) | crossed points in all ${xs} | glass step most ${gm.toFixed(2)}`)
}
const k = (n: number, a: number, b: number): number => Math.max(0, Math.min(1, (n - a) / (b - a))), sm = (u: number): number => u * u * (3 - 2 * u)
// as laid (D7 or D9 by the switches)
if (!o.fixed) lay('AS LAID', wall - 2, click + 4, (n) => viewAt(take, n)!)
// A: the lens stays high: from its laid place on the wall's blow it drifts on slowly (never at rest) and looks after him
const A0 = viewAt(take, wall)!, a = o.A ?? { drift: [-0.02, 0.06, 0.03], sx: 0.5, sy: 0.5, size: 0.22, g0: 22, g1: 46 }
if (!o.fixed) lay('A: STAYS HIGH', wall, click + 4, (n) => mk(add(A0.eye, mul(a.drift as V3, n - wall)), n, mix(A0, wall, n, 'x', a.sx), mix(A0, wall, n, 'y', a.sy), a.size, a.g0, a.g1))
function mix(v: View, w: number, n: number, ax: 'x' | 'y', to: number): number { const s = seen(v, he(w)), u = sm(k(n, w, w + 8)); return s[ax] + (to - s[ax]) * u }
// B: a cut after the wall's blow to a low lens that waits by the flipper and creeps
const b = o.B ?? { eye: [11.4, 12.63, 1.99], creep: [-0.01, -0.03, 0.0], cut: 2, sx: 0.5, sy: 0.42, size: 0.2, g0: 14, g1: 41.8 }
if (!o.fixed) lay('B: CUT, LOW BY THE FLIPPER', wall + b.cut, click + 4, (n) => mk(add(S(b.eye), mul(b.creep as V3, n - wall)), n, b.sx, b.sy, b.size, b.g0, b.g1))
// fixed looks: the lens stands (but for a creep) and the LOOK stands; he crosses the picture. {"fixed":[{name, eye:[x, Street y, up], on:[frame, sx, sy], fov, creep, from, to}]}
for (const q of o.fixed ?? []) {
  const e0 = S(q.eye), at0 = aim(e0, he(q.on[0]), q.on[1], q.on[2], q.fov), dir = sub(at0, e0)
  lay(q.name, q.from, q.to, (n) => { const e = add(e0, mul((q.creep ?? [0, 0, 0]) as V3, n - q.from)); return { eye: e, at: add(e, dir), fov: q.fov + (q.widen ?? 0) * (n - q.from) } })
}
throw new Error('DONE')
