import { test } from 'vitest'
import { take as t } from '../src/scenes/pinball/kit/lens/take'
import { lateViewAt } from '../src/scenes/pinball/kit/lens/late'
import { seen } from '../src/scenes/pinball/kit/lens/math'
import { steelAt } from '../src/scenes/pinball/kit/standin-s04-take'
test('scan41', () => {
  let was: any = null
  for (let n = 500; n <= 537; n++) {
    const v = lateViewAt(t, n) as any, q = t.ballAt(n) as any, he = seen(v, [q.x, q.y, q.z + 0.5] as any), s = steelAt(1, n)
    const st = s ? seen(v, [s.x, s.y, s.z + 0.5] as any) : null
    const d = (a: number[], b: number[]) => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!)
    const turn = was ? (Math.acos(Math.min(1, ((v.at[0] - v.eye[0]) * (was.at[0] - was.eye[0]) + (v.at[1] - v.eye[1]) * (was.at[1] - was.eye[1]) + (v.at[2] - v.eye[2]) * (was.at[2] - was.eye[2])) / (d(v.at, v.eye) * d(was.at, was.eye)))) * 180) / Math.PI : 0
    console.log('s41', n, 'eye', v.eye.map((x: number) => x.toFixed(2)).join(' '), 'fov', v.fov.toFixed(2), 'moved', was ? d(v.eye, was.eye).toFixed(2) : '-', 'turn', turn.toFixed(2), '| he', (he.x * 960).toFixed(0), (he.y * 540).toFixed(0), he.ball.toFixed(3), '| steel', st ? `${(st.x * 960).toFixed(0)} ${(st.y * 540).toFixed(0)} ${st.ball.toFixed(3)}` : '-')
    was = v
  }
})
