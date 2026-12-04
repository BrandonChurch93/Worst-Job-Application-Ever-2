// kc3.ts: trial starts of the low view after the kick's cut (K.clear of the lens file, set here for the trial only): what of the Street
// crosses his glass and rim on each frame to the end of the leaving time, the lens's most turn a frame, its least travel, his least size
import { take, viewAt } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/index'
import { K } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/click.h'
import { cover, between } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/cover'
import { seen, sub, unit, add, mul, dot, len, type V3 } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/math'
const o = JSON.parse(process.argv[2] ?? '{}')
const k = take.frameOf('houseKick' as never), from = o.from ?? k + 4, to = o.to ?? k + 28
const crossed = (eye: V3, m: V3, R: number, N: number): number => {
  const c = cover(eye, m), f = unit(sub(m, eye)), r = unit([f[1], -f[0], 0]), up: V3 = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]]
  let rim = 0; for (let i = 0; i < N; i++) { const a = (i * 2 * Math.PI) / N; if (between(eye, add(m, add(mul(r, R * Math.cos(a)), mul(up, R * Math.sin(a)))), 0.5).length) rim++ }
  return Math.round((c.solid + c.wire) * 17) + rim
}
const run = (by: V3, power: number, say: boolean, over = 16): { x: number; x3: number; turn: number; went: number; size: number; near: number } => {
  ;(K as unknown as { clear: { by: V3; power: number } }).clear.by = by; (K as unknown as { clear: { by: V3; power: number } }).clear.power = power; (K as unknown as { clear: { over: number } }).clear.over = over
  let pe: V3 | null = null, pd: V3 | null = null, pf = 0, x = 0, x3 = 0, turn = 0, went = 9, size = 9, near = 0
  for (let n = from; n <= to; n++) {
    const v = viewAt(take, n)!, b = take.ballAt(n), m: V3 = [b.x, b.y, b.z + 0.5], s = seen(v, m), d = unit(sub(v.at, v.eye)), far = len(sub(m, v.eye))
    const c = crossed(v.eye, m, o.R ?? 0.5, o.N ?? 12); x += c; if (n <= from + 4 && (n - from) % 2 === 0) x3 += c
    const w = pe ? len(sub(v.eye, pe)) : 0, t = pd ? (Math.acos(Math.min(1, dot(d, pd))) * 180) / Math.PI : 0, cl = pe ? pf - far : 0
    if (pe) { turn = Math.max(turn, t); went = Math.min(went, w); near = Math.max(near, cl) }
    size = Math.min(size, s.ball)
    if (say) console.log(`${n}: crossed ${c} | size ${s.ball.toFixed(3)} at ${s.x.toFixed(2)},${s.y.toFixed(2)} | lens went ${w.toFixed(2)} turn ${t.toFixed(2)} nearer by ${cl.toFixed(2)} | down ${((-Math.asin(d[2]) * 180) / Math.PI).toFixed(1)} glass ${v.fov.toFixed(1)} | lens ${v.eye.map((q) => q.toFixed(2)).join(',')}`)
    pe = v.eye; pd = d; pf = far
  }
  return { x, x3, turn, went, size, near }
}
if (o.by) { const r = run(o.by, o.power ?? 2, true, o.over ?? 16); console.log(JSON.stringify(r)) }
else {
  const out: { s: string; r: ReturnType<typeof run> }[] = []
  for (const ov of o.ov ?? [12, 16, 20]) for (const p of o.pw ?? [1.5, 2]) for (const dz of o.dz ?? [0.6, 0.9, 1.2, 1.5, 1.8, 2.2]) for (const dx of o.dx ?? [-0.5, 0, 0.5, 0.75, 1, 1.25]) for (const dy of o.dy ?? [-1.5, -1, -0.5, 0, 0.5]) { const r = run([dx, dy, dz], p, false, ov); if (r.x === 0) out.push({ s: `shift ${dx} ${dy} ${dz} power ${p} over ${ov}`, r }) }
  console.log(out.sort((a, b) => a.r.turn - b.r.turn).slice(0, o.top ?? 25).map((q) => `turn ${q.r.turn.toFixed(2)} went ${q.r.went.toFixed(2)} size ${q.r.size.toFixed(3)} nearer ${q.r.near.toFixed(2)} | ${q.s}`).join('\n'))
}
throw new Error('DONE')
