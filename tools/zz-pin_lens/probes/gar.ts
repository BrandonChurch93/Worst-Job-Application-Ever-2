import { take, viewAt } from '/home/user/workspace/wjae/src/scenes/pinball/kit/lens'
import { seen, type V3 } from '/home/user/workspace/wjae/src/scenes/pinball/kit/lens/math'
const [a, b, st] = process.argv.slice(2).map(Number)
let prev: V3 | null = null
for (let n = a!; n <= b!; n += st!) {
  const v = viewAt(take, n)!
  const bl = take.ballAt(n); const c: V3 = [bl.x, bl.y, bl.z + 0.5]
  const h = seen(v, c)
  // the garage: a round tower, centre (15.2, 43.2), half 1.525, floor -3 to top 1.3
  let g0 = 9, g1 = -9, near = 99
  for (let z = -3; z <= 1.31; z += 0.43) for (let i = 0; i < 36; i++) {
    const p: V3 = [15.2 + 1.525 * Math.cos(i / 36 * 2 * Math.PI), 43.2 + 1.525 * Math.sin(i / 36 * 2 * Math.PI), z]
    const s = seen(v, p)
    if (!s.ahead || s.y < 0 || s.y > 1) continue
    g0 = Math.min(g0, s.x); g1 = Math.max(g1, s.x)
    near = Math.min(near, Math.hypot(p[0] - v.eye[0], p[1] - v.eye[1], p[2] - v.eye[2]))
  }
  const gs = g1 > g0 ? Math.max(0, Math.min(1, g1) - Math.max(0, g0)) : 0
  // the right rail with the feed tube: its inner top edge (18.45, y, 0.6) and the lane wall's foot (18.45, y, -3)
  let w0 = 9
  for (let y = v.eye[1] + 2; y > v.eye[1] - 30; y -= 0.25) for (const z of [0.6, -1, -3]) {
    const s = seen(v, [18.45, y, z])
    if (s.ahead && s.y >= 0 && s.y <= 1 && s.x >= 0) w0 = Math.min(w0, s.x)
  }
  const ws = Math.max(0, 1 - Math.min(1, w0))
  const mv = prev ? Math.hypot(v.eye[0] - prev[0], v.eye[1] - prev[1], v.eye[2] - prev[2]) : 0
  console.log(`n ${n}: he ${(h.ball * 100).toFixed(0)}% at ${(h.x * 100).toFixed(0)},${(h.y * 100).toFixed(0)} eye ${v.eye.map((q) => q.toFixed(2)).join(',')} fov ${v.fov.toFixed(0)} mv ${mv.toFixed(2)} | garage ${(gs * 100).toFixed(0)}% of the width (${g1 > g0 ? (Math.max(0, g0) * 100).toFixed(0) + '-' + (Math.min(1, g1) * 100).toFixed(0) : '-'}) nearest ${near.toFixed(1)} | right wall from ${(Math.min(1, w0) * 100).toFixed(0)} (${(ws * 100).toFixed(0)}%)`)
  prev = v.eye
}
