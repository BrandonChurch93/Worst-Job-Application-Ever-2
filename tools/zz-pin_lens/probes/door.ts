import { take, viewAt } from '/home/user/workspace/wjae/src/scenes/pinball/kit/lens'
import { seen } from '/home/user/workspace/wjae/src/scenes/pinball/kit/lens/math'
import { TIER_Y, floorZ } from '/home/user/workspace/wjae/src/table/layout'
const P = [9.5, (TIER_Y as number[])[0]! + 6.1]
const F = floorZ(0)
const B = 48
const post = 14.5 / B, postTop = F + 121 / B, r0 = 16.5 / B, r1 = 66 / B, w0 = F + 9 / B, w1 = F + 117 / B
const [a, b] = process.argv.slice(2).map(Number)
let nPost = 0, nWing = 0, either = 0
const rows: string[] = []
for (let n = a!; n <= b!; n++) {
  const v = viewAt(take, n)!
  const p = take.ballAt(n)
  const c = [p.x, p.y, p.z + 0.5]
  const e = v.eye
  const th = Math.atan2(c[1]! - P[1]!, c[0]! - P[0]!)
  const rad = Math.hypot(c[0]! - P[0]!, c[1]! - P[1]!)
  // march from him to the lens
  let hitP = false, hitW = false
  for (let i = 1; i <= 400; i++) {
    const t = i / 400
    const q = [c[0]! + (e[0] - c[0]!) * t, c[1]! + (e[1] - c[1]!) * t, c[2]! + (e[2] - c[2]!) * t]
    const dx = q[0]! - P[0]!, dy = q[1]! - P[1]!
    const r = Math.hypot(dx, dy)
    if (r < post && q[2]! < postTop) hitP = true
    if (i > 1) {
      const t0 = (i - 1) / 400
      const q0 = [c[0]! + (e[0] - c[0]!) * t0, c[1]! + (e[1] - c[1]!) * t0]
      for (let k = 0; k < 4; k++) {
        const w = th + Math.PI / 4 + (k * Math.PI) / 2
        const s0 = -(q0[0]! - P[0]!) * Math.sin(w) + (q0[1]! - P[1]!) * Math.cos(w)
        const s1 = -dx * Math.sin(w) + dy * Math.cos(w)
        const along = dx * Math.cos(w) + dy * Math.sin(w)
        if (s0 * s1 <= 0 && along > r0 && along < r1 && q[2]! > w0 && q[2]! < w1) hitW = true
      }
    }
  }
  if (hitP) nPost++
  if (hitW) nWing++
  if (hitP || hitW) either++
  const el = (Math.atan2(e[2] - c[2]!, Math.hypot(e[0] - c[0]!, e[1] - c[1]!)) * 180) / Math.PI
  const s = seen(v, c as [number, number, number])
  rows.push(`${n}${hitP ? 'P' : ''}${hitW ? 'W' : ''} r${rad.toFixed(2)} el${el.toFixed(0)} he${Math.round(s.x * 100)}/${Math.round(s.y * 100)} ${Math.round(s.ball * 100)}%`)
}
console.log(rows.join(' | '))
console.log(`frames ${a} to ${b}: post over his middle ${nPost}, a wing over his middle ${nWing}, either ${either}`)
