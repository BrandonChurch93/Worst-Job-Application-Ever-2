import { test } from 'vitest'
import { lateViewAt } from '../src/scenes/pinball/kit/lens/late'
import { seen } from '../src/scenes/pinball/kit/lens/math'
import { spanTake } from '../src/scenes/pinball/kit/s05-standin-take'
const LEGS: [string, number, number, number][] = [['1a', 7.109, 41.767, 0.678], ['1b', 7.684, 42.44, 0.678], ['2a', 8.531, 41.018, 1.585], ['2b', 8.805, 42.049, 1.585], ['3a', 10.035, 40.699, 2.424], ['3b', 10.132, 41.861, 2.424], ['4a', 11.594, 40.689, 3.218], ['4b', 11.501, 41.852, 3.218]]
test('scan59', () => {
  const win = { frameOf: (name: string) => spanTake.frameOf(name), ballAt: (n: number) => { const p = spanTake.ballAt(n); return { ...p, z: p.z - 0.5 } } } as any
  for (let n = 571; n <= 584; n += 0.5) {
    const v = lateViewAt(win, n) as any, q = win.ballAt(n), he = seen(v, [q.x, q.y, q.z + 0.5] as any)
    const hx = he.x * 960, hy = he.y * 540, r = he.ball * 540 / 2
    const dHe = Math.hypot(v.eye[0] - q.x, v.eye[1] - q.y, v.eye[2] - q.z - 0.5)
    const out: string[] = []
    let lensLeg = 9, which = ''
    for (const [tag, x, y, top] of LEGS) {
      let best = 99, w = 0, front = false
      for (let k = 0; k <= 40; k++) {
        const z = -3 + top * k / 40, s = seen(v, [x, y, z] as any)
        if (!s.ahead) continue
        const d = Math.hypot(s.x * 960 - hx, s.y * 540 - hy) / r
        if (d < best) { best = d; w = s.ball * 540 * 0.1 / r; front = Math.hypot(v.eye[0] - x, v.eye[1] - y, v.eye[2] - z) < dHe }
      }
      const dl = Math.hypot(v.eye[0] - x, v.eye[1] - y); if (v.eye[2] < -3 + top + 0.3 && dl < lensLeg) { lensLeg = dl; which = tag }
      if (best < 1.6) out.push(`${tag} ${best.toFixed(2)}r wide ${w.toFixed(2)}he ${front ? 'FRONT' : 'behind'}`)
    }
    console.log('s59', n, 'size', he.ball.toFixed(3), 'lens-leg', lensLeg.toFixed(2), which, '|', out.join(' ; '))
  }
})
