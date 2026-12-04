import { test } from 'vitest'
import { frameOf, ballAt } from '../src/scenes/pinball/kit/standin-s04-take'
import { lateShotAt } from '../src/scenes/pinball/kit/lens/late'
import { seen } from '../src/scenes/pinball/kit/lens/math'
import { at } from '../src/scenes/pinball/clock'
test('scan', () => {
  const take: any = { frameOf, ballAt }
  for (let n = frameOf('shot4.5'); n < at('s05'); n += n > 868 ? 1 : 4) { const sh = lateShotAt(take, n); if (!sh) { console.log('s9', n, 'none'); continue } const v = sh.lens(take, n); const p = ballAt(n); const he = seen(v, [p.x, p.y, p.z + 0.5]); const l = seen(v, [9.05, 19.75, -0.25]), r = seen(v, [10.95, 19.75, -0.25]), t = seen(v, [10, 19.75, 0.5])
    console.log(`s9 ${n} ${sh.view} ball ${p.x.toFixed(2)},${p.y.toFixed(2)} he ${he.x.toFixed(3)},${he.y.toFixed(3)} size ${he.ball.toFixed(3)} | door ${l.x.toFixed(3)}..${r.x.toFixed(3)} top ${t.y.toFixed(3)} ${(((r.x - l.x) * 16) / 9 / he.ball).toFixed(2)} of his width | eye ${v.eye.map((q: number) => q.toFixed(2)).join(',')}`) }
})
