import { test } from 'vitest'
import { take as t } from '../src/scenes/pinball/kit/lens/take'
import { darkFlipper, DARK } from '../src/scenes/pinball/kit/lens/late'
import { seen } from '../src/scenes/pinball/kit/lens/math'
import { steelAt } from '../src/scenes/pinball/kit/standin-s04-take'
test('scan51', () => {
  for (const rest of [6, 5, 4]) {
    ;(DARK as any).rest = rest
    for (let n = 510; n <= 522; n++) {
      const v = darkFlipper(t, n), q = t.ballAt(n) as any, he = seen(v, [q.x, q.y, q.z + 0.5] as any), s = steelAt(1, n)
      let sb = 'steel none'
      if (s) { const st = seen(v, [s.x, s.y, s.z + 0.5] as any); sb = `steel x ${(st.x * 960).toFixed(0)} y ${(st.y * 540).toFixed(0)} rad ${((st.ball * 540) / 2).toFixed(0)} right edge ${(st.x * 960 + (st.ball * 540) / 2).toFixed(0)}` }
      console.log('s51 rest', rest, n, 'he', (he.x * 960).toFixed(0), (he.y * 540).toFixed(0), he.ball.toFixed(3), '|', sb)
    }
  }
})
