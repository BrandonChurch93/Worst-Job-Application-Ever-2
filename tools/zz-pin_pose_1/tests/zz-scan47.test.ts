import { test } from 'vitest'
import { take as t } from '../src/scenes/pinball/kit/lens/take'
import { lateViewAt, DARK, streetFlipper } from '../src/scenes/pinball/kit/lens/late'
import { seen } from '../src/scenes/pinball/kit/lens/math'
test('scan47', () => {
  const D = DARK as any, piv = streetFlipper()
  for (const [soft, before] of [[0, 6], [1, 6], [0, 4], [1, 4], [0.5, 4], [0, 3]] as number[][]) {
    D.soft = soft; D.before = before
    let was = NaN, out = `s47 soft ${soft} before ${before}: slope steps`, eyes = ' | eye steps', ex = NaN, hes = ' | he'
    for (let n = 515; n <= 532; n++) {
      const v = lateViewAt(t, n) as any
      const a = seen(v, [piv[0], piv[1], piv[2] + 0.3] as any), b = seen(v, [10.75, 47.97, piv[2] + 0.3] as any)
      const ang = (Math.atan2((b.y - a.y) * 540, (b.x - a.x) * 960) * 180) / Math.PI
      if (Number.isFinite(was)) { let d = ang - was; if (d > 180) d -= 360; if (d < -180) d += 360; out += ' ' + d.toFixed(1); eyes += ' ' + (v.eye[0] - ex).toFixed(2) }
      was = ang; ex = v.eye[0]
      const q = t.ballAt(n) as any, he = seen(v, [q.x, q.y, q.z + 0.5] as any); hes += ` ${(he.x * 960).toFixed(0)},${(he.y * 540).toFixed(0)}`
    }
    console.log(out + eyes + hes)
  }
  delete D.soft; D.before = 6
})
