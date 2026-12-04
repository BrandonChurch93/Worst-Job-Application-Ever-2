import { test } from 'vitest'
import { take as t } from '../src/scenes/pinball/kit/lens/take'
import { lateViewAt, DOORS_TOP, DOORWAY, DOORS } from '../src/scenes/pinball/kit/lens/late'
import { seen } from '../src/scenes/pinball/kit/lens/math'
test('scan52', () => {
  console.log('s52 DOORS', JSON.stringify(DOORS), DOORWAY, DOORS_TOP)
  for (let n = 542; n <= 550; n++) {
    const v = lateViewAt(t, n) as any, q = t.ballAt(n) as any, he = seen(v, [q.x, q.y, q.z + 0.5] as any), top = seen(v, DOORS_TOP as any), door = seen(v, DOORWAY as any)
    const P = (x: number, y: number, z: number) => { const s = seen(v, [x, y, z] as any); return `${(s.x * 960).toFixed(0)},${(s.y * 540).toFixed(0)}${s.ahead ? '' : '!'}` }
    console.log('s52', n, 'eye', v.eye.map((x: number) => x.toFixed(2)).join(' '), 'fov', v.fov.toFixed(1), '| he', (he.x * 960).toFixed(0), (he.y * 540).toFixed(0), he.ball.toFixed(3), 'world', q.x.toFixed(2), q.y.toFixed(2), q.z.toFixed(2), '| doortop', (top.y * 540).toFixed(0), 'door', (door.x * 960).toFixed(0), (door.y * 540).toFixed(0), 'doorball', (door.ball * 540).toFixed(0), '| mouth', P(8.3, 48.45, -3), P(11.7, 48.45, -3), '| display', P(12, 48.1, -3), P(15.2, 48.85, -3), '| pivot', P(13.47, 46.7, -3))
  }
})
