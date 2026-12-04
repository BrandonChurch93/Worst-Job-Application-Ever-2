import { take, viewAt } from '/home/user/workspace/wjae/src/scenes/pinball/kit/lens'
import { seen } from '/home/user/workspace/wjae/src/scenes/pinball/kit/lens/math'
import { across, rods, type V3 } from './geo'
const [a, b, st] = process.argv.slice(2).map(Number)
if (process.argv[5]) for (const r of rods) if (r.id.startsWith('leg') || r.id.startsWith('hoop')) console.log(r.id, r.pts[0]!.map((q) => q.toFixed(2)).join(','), r.pts[r.pts.length - 1]!.map((q) => q.toFixed(2)).join(','), r.r.toFixed(3))
for (let n = a!; n <= b!; n += st!) {
  const v = viewAt(take, n)!; const bl = take.ballAt(n); const c: V3 = [bl.x, bl.y, bl.z + 0.5]
  const h = seen(v, c); const x = across(v.eye as V3, c)
  console.log(`n ${n}: he ${(h.ball * 100).toFixed(0)}% at ${(h.x * 100).toFixed(0)},${(h.y * 100).toFixed(0)} ball ${c.map((q) => q.toFixed(2)).join(',')} clear ${x.clear.toFixed(2)} by ${x.by.join(' ')}`)
}
