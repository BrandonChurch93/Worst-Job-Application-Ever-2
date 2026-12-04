import { it } from 'vitest'
import { PAGE } from '../src/arena/layout'
import { SLAM_AT, slamNet, slamTipped, slamFan, slamCracks, HOLES, wallAt, slamLay, skid, lyingSights } from '../src/arena/wounds/plan'
it('prints', () => {
  const foot = HOLES.findIndex((o) => o.kind === 'slam')
  const P = (x: number, y: number): string => `(${Math.round(x + PAGE.w / 2)},${Math.round(PAGE.h / 2 - y)})`
  const E = lyingSights().find((s) => s.e[2]! < 150)?.e ?? [0, 0, 0]
  console.log('NET SLAM_AT', P(SLAM_AT.x, SLAM_AT.y), SLAM_AT.frame, 'lay', JSON.stringify(slamLay()), 'skid', JSON.stringify(skid()), 'fan', JSON.stringify(slamFan()), 'eye', P(E[0]!, E[1]!), E[2])
  const net = slamNet()
  console.log('NET cracks', net.length, 'places', net.reduce((n, c) => n + c.pts.length, 0), 'widest', Math.max(...net.flatMap((c) => c.pts.map((p) => p.w))).toFixed(2), 'all slam cracks', slamCracks().length)
  for (const c of net) { const a = c.pts[0]!, b = c.pts[c.pts.length - 1]!; console.log(`NET line ${c.pts.length} places ${P(a.x, a.y)} to ${P(b.x, b.y)} opens ${wallAt(Math.hypot(a.x - SLAM_AT.x, a.y - SLAM_AT.y)).toFixed(1)} to ${wallAt(Math.hypot(b.x - SLAM_AT.x, b.y - SLAM_AT.y)).toFixed(1)} widths ${Math.min(...c.pts.map((p) => p.w)).toFixed(2)}-${Math.max(...c.pts.map((p) => p.w)).toFixed(2)}`) }
  for (const w of slamTipped(foot)) { const run = w.long * Math.cos(w.tip), cx = w.x - Math.cos(w.out) * run / 2, cy = w.y - Math.sin(w.out) * run / 2, d = Math.hypot(cx - E[0]!, cy - E[1]!); console.log(`NET plate seed ${w.seed} middle ${P(cx, cy)} long ${w.long.toFixed(0)} wide ${w.wide.toFixed(0)} thick ${w.thick.toFixed(1)} rise ${(Math.sin(w.tip) * w.long).toFixed(1)} from ${w.from!.toFixed(1)} from eye ${d.toFixed(0)} px = ${(675 / d * (Math.sin(w.tip) * w.long + w.thick / 2)).toFixed(0)} film px up at 960`) }
})
