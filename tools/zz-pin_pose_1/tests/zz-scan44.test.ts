import { test } from 'vitest'
import { take as t } from '../src/scenes/pinball/kit/lens/take'
import { lateViewAt, darkEye, holdEye } from '../src/scenes/pinball/kit/lens/late'
import { seatAt, eyeAt } from '../src/scenes/pinball/s04/hero'
import { unit, sub, dot } from '../src/scenes/pinball/kit/seat'
test('scan44', () => {
  for (let n = 508; n <= 530; n++) {
    const e = eyeAt({ n } as any)
    const { seat, glass } = seatAt(n, e)
    const to = unit(sub(e, glass.at))
    const f = dot(unit(seat.face), to), tp = dot(unit(seat.tip), to)
    console.log('s44', n, 'eye', e.map((x) => x.toFixed(0)).join(' '), 'glass', glass.at.map((x) => x.toFixed(0)).join(' '), 'face.eye', f.toFixed(2), 'tip.eye', tp.toFixed(2), 'tip', unit(seat.tip).map((x) => x.toFixed(2)).join(' '), 'face', unit(seat.face).map((x) => x.toFixed(2)).join(' '), 'to', to.map((x) => x.toFixed(2)).join(' '))
  }
})
