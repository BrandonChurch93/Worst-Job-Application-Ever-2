import { test } from 'vitest'
import * as s4 from '../src/scenes/pinball/kit/standin-s04-take'
import { lateShotAt } from '../src/scenes/pinball/kit/lens/late'
test('scan', () => {
  const take: any = { frameOf: s4.frameOf, ballAt: s4.ballAt }
  for (const k of ['shot4.1','shot4.2','shot4.3','shot4.4','shot4.5','coilOut','heRolls','flipperOn','click2']) console.log('s15', k, s4.frameOf(k))
  for (let n = 674; n <= 682; n += 0.5) { const s = lateShotAt(take, n)!; const v = s.lens(take, n); const b = s4.ballAt(n); console.log(`s15 ${n} ${s.view} eye ${v.eye.map((x: number) => x.toFixed(2)).join(',')} ball ${b.x.toFixed(2)},${b.y.toFixed(2)},${b.z.toFixed(2)}`) }
})
