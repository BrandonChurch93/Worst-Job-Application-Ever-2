// lk2.ts: trial of the far ball's lay with places changed in memory only: {"key":"D9","set":{"4":[six figures]},"add":{"4":[six steps]},"from":,"to":}
// prints the lens's place and steps, how far the floor under his landing slides in the picture against his own step, the flipper's ends, his size
import { take, viewAt } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/index'
import { K } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/click.h'
import { flipperLine } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/cover'
import { seen, sub, unit, dot, len, type V3 } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/math'
const o = JSON.parse(process.argv[2] ?? '{}')
const lay = (K.far as unknown as Record<string, { at: number[]; places: number[][]; thru: number[] }>)[o.key ?? 'D9']!
for (const [i, p] of Object.entries(o.set ?? {})) lay.places[+i] = p as number[]
for (const [i, p] of Object.entries(o.add ?? {})) lay.places[+i] = lay.places[+i]!.map((x, k) => x + ((p as number[])[k] ?? 0))
if (o.at) lay.at = o.at
// {"aim":{"4":[frame, across, down]}}: the look of that place turned until he stands at that place of the picture on that frame
for (const [i, a] of Object.entries(o.aim ?? {})) {
  const [fr, ax, ay] = a as number[], P = lay.places[+i]!
  const he = (): { x: number; y: number } => { const v = viewAt(take, fr!)!, b = take.ballAt(fr!); return seen(v, [b.x, b.y, b.z + 0.5]) }
  for (let it = 0; it < 6; it++) {
    const h0 = he(); P[3]! += 0.5; const h1 = he(); P[3]! -= 0.5; P[4]! += 0.5; const h2 = he(); P[4]! -= 0.5
    const a11 = (h1.x - h0.x) / 0.5, a21 = (h1.y - h0.y) / 0.5, a12 = (h2.x - h0.x) / 0.5, a22 = (h2.y - h0.y) / 0.5, det = a11 * a22 - a12 * a21, ex = ax! - h0.x, ey = ay! - h0.y
    P[3]! += (ex * a22 - ey * a12) / det; P[4]! += (ey * a11 - ex * a21) / det
  }
  console.log('place', i, 'aimed:', P.map((x) => +x.toFixed(4)).join(', '))
}
const fl = flipperLine('street.flipper.right'), land = take.ballAt(take.frameOf('try3Land' as never)), fix: V3 = [land.x, land.y, land.z]
let pp: number[] | null = null, pf: { x: number; y: number } | null = null, ph: { x: number; y: number } | null = null, pd: V3 | null = null, worst = 0, sum = 0, tmax = 0, smin = 9, out = 0
for (let n = o.from ?? 380; n <= (o.to ?? 398); n++) {
  const v = viewAt(take, n)!, d = unit(sub(v.at, v.eye)), b = take.ballAt(n)
  const p = [v.eye[0], v.eye[1] - 37.75, v.eye[2] + 3, (Math.atan2(d[0], -d[1]) * 180) / Math.PI, (Math.asin(d[2]) * 180) / Math.PI, v.fov]
  const f = seen(v, fix), h = seen(v, [b.x, b.y, b.z + 0.5]), pv = seen(v, [fl.pivot[0], fl.pivot[1], land.z + 0.3] as V3), tp = seen(v, [fl.tip[0], fl.tip[1], land.z + 0.3] as V3)
  const fm = pf ? [(f.x - pf.x) * 960, (f.y - pf.y) * 540] : [0, 0], hm = ph ? [(h.x - ph.x) * 960, (h.y - ph.y) * 540] : [0, 0]
  const sl = Math.hypot(fm[0]!, fm[1]!), t = pd ? (Math.acos(Math.min(1, dot(d, pd))) * 180) / Math.PI : 0
  if (pp && n >= (o.a ?? 384) && n <= (o.b ?? 392)) { worst = Math.max(worst, sl); sum += sl }
  if (pp) tmax = Math.max(tmax, t); smin = Math.min(smin, h.ball)
  const inp = (q: { x: number; y: number }): boolean => q.x > 0.01 && q.x < 0.99 && q.y > 0.01 && q.y < 0.99
  const whole = inp(pv) && inp(tp); if (!whole && n >= take.frameOf('try3Land' as never) - 2 && n <= take.frameOf('click1' as never) + 2) out++
  if (!o.quiet) console.log(n, p.map((x) => x.toFixed(2)).join(' '), '| steps', pp ? p.slice(0, 3).map((x, k) => (x - pp![k]!).toFixed(2)).join(' ') : '-', `turn ${t.toFixed(2)} | floor at ${f.x.toFixed(2)},${f.y.toFixed(2)} slid ${sl.toFixed(0)} (${fm.map((x) => x.toFixed(0)).join(',')}) | he ${h.x.toFixed(2)},${h.y.toFixed(2)} went ${hm.map((x) => x.toFixed(0)).join(',')} size ${h.ball.toFixed(3)} | flipper ${whole ? 'whole' : 'CUT'} ${pv.x.toFixed(2)},${pv.y.toFixed(2)} ${tp.x.toFixed(2)},${tp.y.toFixed(2)}`)
  pp = p; pf = f; ph = h; pd = d
}
console.log(`floor's slide most ${worst.toFixed(0)} sum ${sum.toFixed(0)} | turn most ${tmax.toFixed(2)} | he least ${smin.toFixed(3)} | flipper cut on ${out} frames about the landing and the click`)
throw new Error('DONE')
