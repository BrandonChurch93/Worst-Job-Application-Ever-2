import { test } from 'vitest'
import { lateViewAt } from '../src/scenes/pinball/kit/lens/late'
import { seen, aim } from '../src/scenes/pinball/kit/lens/math'
import { spanTake } from '../src/scenes/pinball/kit/s05-standin-take'
const LEGS: [string, number, number, number][] = [['1a', 7.109, 41.767, 0.678], ['1b', 7.684, 42.44, 0.678], ['2a', 8.531, 41.018, 1.585], ['2b', 8.805, 42.049, 1.585], ['3a', 10.035, 40.699, 2.424], ['3b', 10.132, 41.861, 2.424], ['4a', 11.594, 40.689, 3.218], ['4b', 11.501, 41.852, 3.218]]
test('scan63', () => {
  const win = { frameOf: (name: string) => spanTake.frameOf(name), ballAt: (n: number) => { const p = spanTake.ballAt(n); return { ...p, z: p.z - 0.5 } } } as any
  for (const B of [0, 1.5, 2.5, 3.5, -2.5]) for (const U of [0, 0.8]) {
    console.log('s63 === B', B, 'U', U)
    for (let n = 564; n <= 572; n++) {
      const v0 = lateViewAt(win, n) as any, q = win.ballAt(n), c = [q.x, q.y, q.z + 0.5] as any, s0 = seen(v0, c)
      const w = Math.sin(Math.PI * (n - 564) / 8) ** 2
      const eye = [v0.eye[0] + B * w, v0.eye[1], v0.eye[2] + U * w] as any
      const v = { eye, at: aim(eye, c, s0.x, s0.y, v0.fov), fov: v0.fov } as any
      const he = seen(v, c), r = he.ball * 540 / 2
      const foot = seen(v, [10, 38.65, -3] as any), top = seen(v, [10, 37.55, -2] as any)
      const mx = ((foot.x + top.x) / 2 - he.x) * 960 / r, my = ((foot.y + top.y) / 2 - he.y) * 540 / r, half = foot.ball * 540 * 0.28 / r
      const dHe = Math.hypot(eye[0] - c[0], eye[1] - c[1], eye[2] - c[2])
      const out: string[] = []
      for (const [tag, x, y, tp] of LEGS) {
        let best = 99, front = false, bestP = 99
        for (let k = 0; k <= 40; k++) {
          const z = -3 + tp * k / 40, s = seen(v, [x, y, z] as any)
          if (!s.ahead) continue
          const d = Math.hypot(s.x * 960 - he.x * 960, s.y * 540 - he.y * 540) / r
          if (d < best) { best = d; front = Math.hypot(eye[0] - x, eye[1] - y, eye[2] - z) < dHe }
          const dp = Math.abs(s.x * 960 - (foot.x + top.x) / 2 * 960) / r
          if (s.y < foot.y + 0.02 && s.y > top.y - 0.02 && dp < bestP) bestP = dp
        }
        if (best < 1.5) out.push(`${tag} ${best.toFixed(2)}r ${front ? 'FRONT' : 'behind'}`)
        if (bestP < half + 0.1) out.push(`${tag} ON PLATE`)
      }
      console.log('s63', n, 'size', he.ball.toFixed(3), 'plate mid', mx.toFixed(2), my.toFixed(2), 'r; half wide', half.toFixed(2), 'r; clear of rim', (Math.hypot(mx, my) - 1 - half).toFixed(2), '|', out.join(' ; '))
    }
  }
})
