import { test } from 'vitest'
import { take as t } from '../src/scenes/pinball/kit/lens/take'
import { lateViewAt } from '../src/scenes/pinball/kit/lens/late'
import { seen } from '../src/scenes/pinball/kit/lens/math'
test('scan49', () => {
  let was = 0
  for (let n = 566; n <= 660; n++) {
    const v = lateViewAt(t, n) as any, q = t.ballAt(n) as any, he = seen(v, [q.x, q.y, q.z + 0.5] as any)
    console.log('s49', n, 'eye', v.eye.map((x: number) => x.toFixed(2)).join(' '), 'fov', v.fov.toFixed(1), '| he', he.x.toFixed(3), he.y.toFixed(3), 'size', he.ball.toFixed(3), 'w', (he.ball * 540 / 960).toFixed(3), 'ratio2', was ? (he.ball / was).toFixed(2) : '-', 'ramp', ((seen(v,[10,38.65,-3] as any).y)*540).toFixed(0), ((seen(v,[10,37.55,-2] as any).y)*540).toFixed(0), 'world', q.x.toFixed(2), q.y.toFixed(2), q.z.toFixed(2))
    if (n % 2 === 0) was = he.ball
  }
})
