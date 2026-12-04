import { test } from 'vitest'
import { take as standing } from '../src/scenes/pinball/kit/lens/take'
import { shoulder, DOORWAY, SHOULDER, lateShotAt } from '../src/scenes/pinball/kit/lens/late'
import { seen } from '../src/scenes/pinball/kit/lens/math'
test('scan', () => {
  const t = standing
  const names = ['shot4.5', 'doorLit', 'windUp', 'click3', 's05', 'rampOn', 'rampThrow']
  console.log(names.map((x) => x + ' ' + (() => { try { return t.frameOf(x) } catch { return '-' } })()).join(', '))
  const c3 = t.frameOf('click3')
  for (let n = t.frameOf("shot4.5"); n <= c3 + 8; n += 2) {
    const v = shoulder(t, n)
    const q = t.ballAt(n); const b = [q.x, q.y, q.z]
    const h = seen(v, [b[0], b[1], b[2] + 0.5] as any)
    const d = seen(v, DOORWAY)
    console.log(n, lateShotAt(t, n)?.view, 'he', (h.x * 960).toFixed(0), (h.y * 540).toFixed(0), 'ball', (h.ball * 540).toFixed(0), 'door', (d.x * 960).toFixed(0), (d.y * 540).toFixed(0))
  }
})
