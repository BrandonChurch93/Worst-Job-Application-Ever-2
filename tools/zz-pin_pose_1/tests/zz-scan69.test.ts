import { test } from 'vitest'
import { lateViewAt } from '../src/scenes/pinball/kit/lens/late'
import { seen } from '../src/scenes/pinball/kit/lens/math'
import { spanTake } from '../src/scenes/pinball/kit/s05-standin-take'
const LEGS: [string, number, number, number][] = [['2a', 8.531, 41.018, 1.585], ['2b', 8.805, 42.049, 1.585], ['3a', 10.035, 40.699, 2.424], ['3b', 10.132, 41.861, 2.424], ['4a', 11.594, 40.689, 3.218], ['4b', 11.501, 41.852, 3.218]]
test('scan69', () => {
  const win = { frameOf: (name: string) => spanTake.frameOf(name), ballAt: (n: number) => { const p = spanTake.ballAt(n); return { ...p, z: p.z - 0.5 } } } as any
  for (let n = 572; n <= 584; n += 1) {
    const v = lateViewAt(win, n) as any, q = win.ballAt(n), he = seen(v, [q.x, q.y, q.z + 0.5] as any)
    const dir = [v.at[0] - v.eye[0], v.at[1] - v.eye[1], v.at[2] - v.eye[2]], L = Math.hypot(dir[0], dir[1], dir[2])
    const yaw = Math.atan2(dir[0], -dir[1]) * 180 / Math.PI, pitch = Math.asin(dir[2] / L) * 180 / Math.PI
    const out: string[] = []
    for (const [tag, x, y, top] of LEGS) {
      const z = Math.min(-3 + top, Math.max(-3, v.eye[2])), s = seen(v, [x, y, z] as any)
      if (!s.ahead || s.x < -0.1 || s.x > 1.1) continue
      out.push(`${tag} x${(s.x * 960).toFixed(0)} w${(s.ball * 540 * 0.1).toFixed(0)}`)
    }
    console.log('s69', n, 'eye', v.eye.map((x: number) => x.toFixed(2)).join(' '), 'fov', v.fov.toFixed(0), 'yaw', yaw.toFixed(1), 'pitch', pitch.toFixed(1), 'he', (he.x * 960).toFixed(0), (he.y * 540).toFixed(0), 'wide', (he.ball * 540).toFixed(0), '|', out.join(' ; '))
  }
})
