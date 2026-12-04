import { take, viewAt } from '/home/user/workspace/wjae/src/scenes/pinball/kit/lens'
import { seen, type V3 } from '/home/user/workspace/wjae/src/scenes/pinball/kit/lens/math'
import { TIER_Y, floorZ } from '/home/user/workspace/wjae/src/table/layout'
const Y2 = (TIER_Y as number[])[2]!
const TOP = 4.4
const H: V3[] = ([[6.9, 4.9, 0], [7.6, 4.2, 0.175], [9.0, 3.7, 0.386], [10.6, 3.5, 0.596], [12.2, 3.6, 0.789], [13.4, 3.95, 0.93], [14.1, 4.45, 0.991], [14.45, 5.0, 1]] as V3[]).map((p) => [p[0], Y2 + p[1], floorZ(2) + p[2] * TOP])
const pts: V3[] = []
for (let i = 0; i + 1 < H.length; i++) {
  const a = H[i]!, b = H[i + 1]!
  const L = Math.hypot(b[0] - a[0], b[1] - a[1])
  const px = -(b[1] - a[1]) / L, py = (b[0] - a[0]) / L
  for (let t = 0; t < 1; t += 0.04) for (const [o, up] of [[-0.5, 0.15], [-0.17, 0.15], [0.17, 0.15], [0.5, 0.15], [-0.55, 0.65], [0.55, 0.65]]) pts.push([a[0] + (b[0] - a[0]) * t + px * o!, a[1] + (b[1] - a[1]) * t + py * o!, a[2] + (b[2] - a[2]) * t + up!])
}
const [A, B] = process.argv.slice(2).map(Number)
let out = ''
for (let n = A!; n <= B!; n++) {
  const v = viewAt(take, n)!
  const p = take.ballAt(n)
  const c: V3 = [p.x, p.y, p.z + 0.5]
  const s = seen(v, c)
  let inside = 0, near = 9, front = 0
  for (const q of pts) {
    const w = seen(v, q)
    if (!w.ahead) continue
    const d = Math.hypot((w.x - s.x) * 16 / 9, w.y - s.y) / (s.ball / 2)
    if (d < 1) { inside++; if (w.ball > s.ball) front++ }
    near = Math.min(near, d)
  }
  out += `${n}: ${inside}/${front} (${near.toFixed(2)}) | `
}
console.log(out)
