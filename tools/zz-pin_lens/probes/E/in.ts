import { take } from '/home/user/workspace/wjae/src/scenes/pinball/kit/lens'
import { rods, type V3 } from './geo'
const [a, b] = process.argv.slice(2).map(Number)
for (let n = a!; n <= b!; n++) {
  const bl = take.ballAt(n); const c: V3 = [bl.x, bl.y, bl.z + 0.5]
  const hits: string[] = []
  for (const rod of rods) {
    let best = 9; let at: V3 = [0, 0, 0]
    for (let i = 1; i < rod.pts.length; i++) {
      const p = rod.pts[i - 1]!, q = rod.pts[i]!
      for (let j = 0; j <= 20; j++) { const t = j / 20; const x: V3 = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t]; const d = Math.hypot(x[0] - c[0], x[1] - c[1], x[2] - c[2]); if (d < best) { best = d; at = x } }
    }
    if (best - rod.r < 0.5) hits.push(`${rod.id} ${(best - rod.r).toFixed(2)} from his middle (at ${at.map((q) => (q - 0).toFixed(2)).join(',')}; rel ${[at[0] - c[0], at[1] - c[1], at[2] - c[2]].map((q) => q.toFixed(2)).join(',')})`)
  }
  console.log(`n ${n} ball ${c.map((q) => q.toFixed(2)).join(',')}: ${hits.join(' | ') || 'none inside his glass'}`)
}
