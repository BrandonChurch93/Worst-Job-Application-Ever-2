import { take, viewAt } from '/home/user/workspace/wjae/src/scenes/pinball/kit/lens'
import { seen, type V3 } from '/home/user/workspace/wjae/src/scenes/pinball/kit/lens/math'
const [a, b, st] = process.argv.slice(2).map(Number)
const P: Record<string, V3> = { hqTop: [10, 19.75, 3], hqFoot: [10, 19.75, -1], knob: [17.7, 50.45, -2.6] }
let prev: V3 | null = null, pd: number[] | null = null
for (let n = a!; n <= b!; n += st!) {
  const v = viewAt(take, n)!
  const bl = take.ballAt(n); const c: V3 = [bl.x, bl.y, bl.z + 0.5]
  const h = seen(v, c), t = seen(v, P.hqTop!), f = seen(v, P.hqFoot!), k = seen(v, P.knob!)
  const d = [v.at[0] - v.eye[0], v.at[1] - v.eye[1], v.at[2] - v.eye[2]]; const l = Math.hypot(...d); const dn = d.map((q) => q / l)
  const mv = prev ? Math.hypot(v.eye[0] - prev[0], v.eye[1] - prev[1], v.eye[2] - prev[2]) : 0
  const turn = pd ? Math.acos(Math.min(1, dn[0]! * pd[0]! + dn[1]! * pd[1]! + dn[2]! * pd[2]!)) * 180 / Math.PI : 0
  console.log(`n ${n}: he ${(h.ball * 100).toFixed(0)}% at ${(h.x * 100).toFixed(0)},${(h.y * 100).toFixed(0)} eye ${v.eye.map((q) => q.toFixed(2)).join(',')} mv ${mv.toFixed(2)} turn ${turn.toFixed(1)} down ${(Math.asin(-dn[2]!) * 180 / Math.PI).toFixed(0)} hq ${t.ahead ? (t.x * 100).toFixed(0) + ',' + (t.y * 100).toFixed(0) + '-' + (f.y * 100).toFixed(0) : 'behind'} knob ${k.ahead ? (k.x * 100).toFixed(0) + ',' + (k.y * 100).toFixed(0) : '-'}`)
  prev = v.eye; pd = dn
}
