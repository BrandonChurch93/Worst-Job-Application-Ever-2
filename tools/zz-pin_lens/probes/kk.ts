import { take, viewAt, shotAt } from '/home/user/workspace/wjae/src/scenes/pinball/kit/lens'
import { seen, type V3 } from '/home/user/workspace/wjae/src/scenes/pinball/kit/lens/math'
const [a, b, st] = process.argv.slice(2).map(Number)
let prev: V3 | null = null
for (let n = a!; n <= b!; n += st!) {
  const v = viewAt(take, n)!
  const bl = take.ballAt(n); const c: V3 = [bl.x, bl.y, bl.z + 0.5]
  const h = seen(v, c)
  const mv = prev ? Math.hypot(v.eye[0] - prev[0], v.eye[1] - prev[1], v.eye[2] - prev[2]) : 0
  console.log(`n ${n} ${shotAt(take, n)!.view}: he ${(h.ball * 100).toFixed(0)}% at ${(h.x * 100).toFixed(0)},${(h.y * 100).toFixed(0)} eye ${v.eye.map((q) => q.toFixed(2)).join(',')} fov ${v.fov.toFixed(0)} mv ${mv.toFixed(2)} ball ${c.map((q) => q.toFixed(2)).join(',')}`)
  prev = v.eye
}
