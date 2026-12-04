import { test } from 'vitest'
import { at } from '../src/scenes/pinball/clock'
import { take } from '../src/scenes/pinball/kit/lens'
import { ballAt as pathBall } from '../src/scenes/pinball/kit/path'
import { ballAt } from '../src/scenes/pinball/kit/standin-s04-take'
import * as t3 from '../src/scenes/pinball/s03/table'
import * as t4 from '../src/scenes/pinball/s04/table'
test('s8', () => {
  console.log('s8 t3 ballAt', typeof (t3 as any).ballAt, 't4 ballAt', typeof (t4 as any).ballAt, Object.keys(t4))
  for (let n = at('s04') - 4; n < at('s04') + 8; n++) {
    const b = ballAt(n), p = pathBall(n), k = take.ballAt(n)
    console.log('s8', n, 'standin', b.x.toFixed(2), b.y.toFixed(2), b.z.toFixed(2), b.st, '| path', p.x.toFixed(2), p.y.toFixed(2), p.z.toFixed(2), p.st, '| kit', k.x.toFixed(2), k.y.toFixed(2), k.z.toFixed(2), k.st)
  }
})
