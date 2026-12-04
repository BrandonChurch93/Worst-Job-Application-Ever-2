import { take, viewAt } from '/home/user/workspace/wjae/src/scenes/pinball/kit/lens'
import { seen } from '/home/user/workspace/wjae/src/scenes/pinball/kit/lens/math'
import { TIER_Y } from '/home/user/workspace/wjae/src/table/layout'
const Y2 = (TIER_Y as number[])[2]!
for (const n of [470, 471, 472, 473, 480]) {
  const v = viewAt(take, n)!
  const p = take.ballAt(n)
  const C = [p.x, p.y, p.z + 0.5]
  const yf = Y2 + 3.77
  const dy = yf - C[1]!
  const zc = Math.abs(dy) < 0.5 ? C[2]! + Math.sqrt(0.25 - dy * dy) : NaN
  const P = [C[0]!, yf, zc] as [number, number, number]
  const E = v.eye
  const d = [P[0] - E[0], P[1] - E[1], P[2] - E[2]]
  const ce = [C[0]! - E[0], C[1]! - E[1], C[2]! - E[2]]
  const t = (ce[0]! * d[0]! + ce[1]! * d[1]! + ce[2]! * d[2]!) / (d[0]! ** 2 + d[1]! ** 2 + d[2]! ** 2)
  const q = [E[0] + t * d[0]! - C[0]!, E[1] + t * d[1]! - C[1]!, E[2] + t * d[2]! - C[2]!]
  const miss = Math.hypot(q[0]!, q[1]!, q[2]!)
  const s = seen(v, C as [number, number, number]), sp = seen(v, P)
  const az = (Math.atan2(E[0] - C[0]!, E[1] - C[1]!) * 180) / Math.PI
  const el = (Math.atan2(E[2] - C[2]!, Math.hypot(E[0] - C[0]!, E[1] - C[1]!)) * 180) / Math.PI
  console.log(n, 'he', C.map((x) => x.toFixed(2)).join(','), 'eye', E.map((x) => x.toFixed(2)).join(','), 'from the front', az.toFixed(1), 'above', el.toFixed(1), 'touch z', zc.toFixed(2), 'sight line passes his middle at', miss.toFixed(3), 'balls (0.5 is his rim)', 'he', s.x.toFixed(3), s.y.toFixed(3), s.ball.toFixed(3), 'touch', sp.x.toFixed(3), sp.y.toFixed(3))
}
