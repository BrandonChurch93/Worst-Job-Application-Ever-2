import { test } from 'vitest'
import { take as t } from '../src/scenes/pinball/kit/lens/take'
import { lateViewAt, DOORS_TOP } from '../src/scenes/pinball/kit/lens/late'
import { seen } from '../src/scenes/pinball/kit/lens/math'
test('scan43', () => {
  for (let n = 538; n <= 576; n++) {
    const v = lateViewAt(t, n) as any, q = t.ballAt(n) as any, he = seen(v, [q.x, q.y, q.z + 0.5] as any), top = seen(v, DOORS_TOP as any)
    const P = (x: number, y: number, z: number) => { const s = seen(v, [x, y, z] as any); return `${(s.x * 960).toFixed(0)},${(s.y * 540).toFixed(0)}${s.ahead ? '' : '!'}` }
    console.log('s43', n, 'eye', v.eye.map((x: number) => x.toFixed(2)).join(' '), 'fov', v.fov.toFixed(1), '| he', (he.x * 960).toFixed(0), (he.y * 540).toFixed(0), he.ball.toFixed(3), '| top', (top.y * 540).toFixed(0), '| mouth', P(8.3, 48.1, -3), P(11.7, 48.1, -3), P(8.3, 48.8, -3), P(11.7, 48.8, -3), '| ramp', P(10, 38.65, -3), P(10, 37.55, -2))
  }
})
