import { test } from 'vitest'
import { take as t } from '../src/scenes/pinball/kit/lens/take'
import { lateViewAt, lateShotAt, DOORWAY } from '../src/scenes/pinball/kit/lens/late'
import { seen } from '../src/scenes/pinball/kit/lens/math'
test('scan', () => {
  for (let n = 600; n <= 720; n += 1) {
    const v = lateViewAt(t, n)!
    const q = t.ballAt(n)
    const h = seen(v, [q.x, q.y, q.z + 0.5] as any)
    console.log('s27', n, lateShotAt(t, n)?.view, 'at', q.x.toFixed(2), q.y.toFixed(2), q.z.toFixed(2), q.st, 'he', (h.x * 960).toFixed(0), (h.y * 540).toFixed(0), 'ball', (h.ball * 540).toFixed(0), 'eye', v.eye.map((x) => x.toFixed(1)).join(' '), 'fov', v.fov.toFixed(1))
  }
})
