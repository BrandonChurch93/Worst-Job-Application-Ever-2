import { test } from 'vitest'
import { seen } from '../src/scenes/pinball/kit/lens/math'
import { lateViewAt, lateShotAt } from '../src/scenes/pinball/kit/lens/late'
import * as s4 from '../src/scenes/pinball/kit/standin-s04-take'
import { hqDoor } from '../src/scenes/pinball/kit/standin-s04'
test('scan', () => {
  const c = s4.frameOf('click3')
  console.log('s3 names', ['shot4.4','heRolls','flipperOn','lampsOut','click2','shot4.5','doorLit','click3','shot5.2','wireOn2','coilSmash'].map((k) => { try { return k + ' ' + s4.frameOf(k) } catch { return k + ' -' } }).join(', '))
  for (let n = c - 2; n <= c + 34; n++) {
    const v = lateViewAt(s4 as any, n); if (!v) { console.log('s3 n', n, 'no view'); continue }
    const b = s4.ballAt(n); const a = seen(v, [b.x, b.y, b.z + 0.5]); const d = seen(v, hqDoor as any)
    console.log(`s3 n ${n} (${n - c}) [${lateShotAt(s4 as any, n)!.view}] ball ${b.x.toFixed(1)},${b.y.toFixed(1)},${b.z.toFixed(1)} he ${a.x.toFixed(2)},${a.y.toFixed(2)} size ${a.ball.toFixed(3)} fov ${v.fov.toFixed(0)} door ${d.x.toFixed(2)},${d.y.toFixed(2)}`)
  }
})
