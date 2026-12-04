import { test } from 'vitest'
import { take as t } from '../src/scenes/pinball/kit/lens/take'
import { lateViewAt, DARK, streetFlipper } from '../src/scenes/pinball/kit/lens/late'
import { seen } from '../src/scenes/pinball/kit/lens/math'
import { seatAt, eyeAt } from '../src/scenes/pinball/s04/hero'
import { unit, sub, dot } from '../src/scenes/pinball/kit/seat'
test('scan45', () => {
  const D = DARK as any, piv = streetFlipper()
  for (const [lift, rest, before] of [[0, 6, 6]] as number[][]) { D.off = [1.2, 4.0, 4.0]
    D.lift = lift; D.rest = rest; D.before = before
    let was: any = null
    for (let n = 512; n <= 532; n++) {
      const v = lateViewAt(t, n) as any, q = t.ballAt(n) as any, he = seen(v, [q.x, q.y, q.z + 0.5] as any)
      const e = eyeAt({ n } as any), { seat, glass } = seatAt(n, e), to = unit(sub(e, glass.at))
      const pv = seen(v, [piv[0], piv[1], piv[2] + 0.3] as any)
      console.log('s45', lift, rest, before, n, 'eye', v.eye.map((x: number) => x.toFixed(2)).join(' '), 'fov', v.fov.toFixed(1), '| he', (he.x * 960).toFixed(0), (he.y * 540).toFixed(0), he.ball.toFixed(3), '| face', dot(unit(seat.face), to).toFixed(2), 'tip', dot(unit(seat.tip), to).toFixed(2), '| pivot', (pv.x * 960).toFixed(0), (pv.y * 540).toFixed(0), 'step', was ? Math.hypot((pv.x - was.x) * 960, (pv.y - was.y) * 540).toFixed(0) : '-')
      was = pv
    }
  }
  D.lift = 0; D.rest = 6; D.before = 6
})
