import { test } from 'vitest'
import { take as t } from '../src/scenes/pinball/kit/lens/take'
import { lateViewAt, DOORS_TOP, DOORWAY, streetFlipper } from '../src/scenes/pinball/kit/lens/late'
import { seen } from '../src/scenes/pinball/kit/lens/math'
test('scan54', () => {
  const pv = streetFlipper()
  for (let n = 542; n <= 550; n++) {
    const v = lateViewAt(t, n) as any, q = t.ballAt(n) as any, he = seen(v, [q.x, q.y, q.z + 0.5] as any), top = seen(v, DOORS_TOP as any), door = seen(v, DOORWAY as any)
    let mx = -9, my = -9; for (let k = 0; k < 24; k++) { const b = (k * Math.PI) / 12, s = seen(v, [pv[0] + 0.4 * Math.cos(b), pv[1] + 0.4 * Math.sin(b), pv[2] + 0.12] as any); mx = Math.max(mx, s.x); my = Math.max(my, s.y) }
    const P = (x: number, y: number, z: number) => { const s = seen(v, [x, y, z] as any); return `${s.x.toFixed(2)},${s.y.toFixed(2)}` }
    console.log('s54', n, 'eye', v.eye.map((x: number) => x.toFixed(2)).join(' '), 'fov', v.fov.toFixed(1), '| he', he.x.toFixed(3), he.y.toFixed(3), he.ball.toFixed(3), '| doortop', top.y.toFixed(3), 'door', door.x.toFixed(3), '| pivot end right', mx.toFixed(3), 'bottom', my.toFixed(3), '| display', P(12, 48.1, -3), P(15.2, 48.1, -3))
  }
})
