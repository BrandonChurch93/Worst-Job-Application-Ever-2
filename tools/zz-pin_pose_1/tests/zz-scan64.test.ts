import { test } from 'vitest'
import { take as t } from '../src/scenes/pinball/kit/lens/take'
import { lateViewAt } from '../src/scenes/pinball/kit/lens/late'
import { seen } from '../src/scenes/pinball/kit/lens/math'
import { steelAt } from '../src/scenes/pinball/kit/standin-s04-take'
test('scan64', () => {
  for (let n = 500; n <= 520; n++) {
    const v = lateViewAt(t, n) as any, q = t.ballAt(n) as any, he = seen(v, [q.x, q.y, q.z + 0.5] as any), s = steelAt(1, n)
    const st = s ? seen(v, [s.x, s.y, s.z + 0.5] as any) : null
    console.log('s64', n, 'he', he.ball.toFixed(4), 'steel', st ? st.ball.toFixed(4) + ' ratio ' + (st.ball / he.ball).toFixed(3) : 'none')
  }
})
