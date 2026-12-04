import { take, viewAt } from '/home/user/workspace/wjae/src/scenes/pinball/kit/lens'
import { seen } from '/home/user/workspace/wjae/src/scenes/pinball/kit/lens/math'
import { cover } from '/home/user/workspace/wjae/src/scenes/pinball/kit/lens/cover'
import { type V3 } from './geo'
import { over } from './map'
import { len } from './len'
const [a, b, st] = process.argv.slice(2).map(Number)
let prev: V3 | null = null
for (let n = a!; n <= b!; n += st!) {
  const v = viewAt(take, n)!; const bl = take.ballAt(n); const c: V3 = [bl.x, bl.y, bl.z + 0.5]
  const h = seen(v, c); const o = over(v.eye as V3, c); const k = cover(v.eye as V3, c)
  const e = v.eye as V3; const mv = prev ? Math.hypot(e[0] - prev[0], e[1] - prev[1], e[2] - prev[2]) : 0; prev = e
  const az = (Math.atan2(e[0] - c[0], e[1] - c[1]) * 180) / Math.PI
  console.log(`n ${n}: he ${(h.ball * 100).toFixed(0)}% at ${(h.x * 100).toFixed(0)},${(h.y * 100).toFixed(0)} eye ${e.map((q) => q.toFixed(2)).join(',')} mv ${mv.toFixed(2)} az ${az.toFixed(0)} SEEN ${Math.round(len(v.eye as V3, c) * 10)} clear ${o.clear.toFixed(2)} ${o.by.join(' ')} ${k.solid ? 'SOLID ' + k.solid.toFixed(2) : ''} ${k.wire ? 'wire ' + k.wire.toFixed(2) : ''} ${k.by.join(' ')}`)
}
