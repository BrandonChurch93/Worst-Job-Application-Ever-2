import { test } from 'vitest'
import { take as t } from '../src/scenes/pinball/kit/lens/take'
import { lateViewAt, SHOULDER, DOORS_TOP, DOORWAY } from '../src/scenes/pinball/kit/lens/late'
import { seen } from '../src/scenes/pinball/kit/lens/math'
test('scan46', () => {
  const S = SHOULDER as any, keep = { ...S }
  for (const [up, far, fov] of [[20, 6, 45], [18, 6.5, 41], [16, 7, 37], [22, 5.5, 48], [20, 5.2, 50], [16, 8, 31], [14, 9, 27],[18,5.5,46]] as number[][]) {
    S.upFar = up; S.far = far; S.fov = fov
    for (const n of [538, 546, 552, 556]) {
      const v = lateViewAt(t, n) as any, q = t.ballAt(n) as any, he = seen(v, [q.x, q.y, q.z + 0.5] as any), top = seen(v, DOORS_TOP as any), door = seen(v, DOORWAY as any)
      const P = (x: number, y: number, z: number) => { const s = seen(v, [x, y, z] as any); return `${(s.x * 960).toFixed(0)},${(s.y * 540).toFixed(0)}${s.ahead ? '' : '!'}` }
      console.log('s46', up, far, fov, n, 'eye', v.eye.map((x: number) => x.toFixed(2)).join(' '), 'fov', v.fov.toFixed(1), '| he', (he.x * 960).toFixed(0), (he.y * 540).toFixed(0), he.ball.toFixed(3), '| top', (top.y * 540).toFixed(0), 'door', (door.x * 960).toFixed(0), (door.y * 540).toFixed(0), '| mouth', P(8.3, 48.1, -3), P(11.7, 48.1, -3), P(8.3, 48.8, -3), P(11.7, 48.8, -3), '| pivot', P(13.47, 46.7, -2.7), 'tip', P(10.75, 47.97, -2.7))
    }
  }
  Object.assign(S, keep)
})
