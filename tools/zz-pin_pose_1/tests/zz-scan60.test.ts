import { test } from 'vitest'
import { seatAt, eyeAt } from '../src/scenes/pinball/s04/hero'
import { lens as lens4 } from '../src/scenes/pinball/s04/lens'
import { lens as lens5 } from '../src/scenes/pinball/s05/lens'
import { glassOf, held, ride } from '../src/scenes/pinball/kit/poses-2'
import { hero } from '../src/scenes/pinball/kit/s05-hero'
import { spanTake } from '../src/scenes/pinball/kit/s05-standin-take'
import { drawBack } from '../src/scenes/pinball/kit/poses-1'
import { unit, sub, cross, dot, mixSeat } from '../src/scenes/pinball/kit/seat'
const ang = (l: any, tip: any) => { const fwd = unit(sub(l.target, l.eye)), right = unit(cross(fwd, l.up ?? [0, 0, 1])), up = cross(right, fwd); return [(Math.atan2(dot(tip, right), dot(tip, up)) * 180 / Math.PI).toFixed(0), dot(tip, fwd).toFixed(2)] }
test('scan60', () => {
  for (let n = 554; n <= 570; n++) {
    const out: string[] = []
    const l4 = lens4({ n } as any) as any
    if (l4) { const { seat } = seatAt(n, l4.eye); out.push('s04 tip ' + ang(l4, seat.tip).join(' deg right of up, along sight ')) }
    const l5 = lens5({ n } as any) as any
    if (l5 && n >= 560) {
      const b = spanTake.ballAt(n), glass = glassOf({ ...b, z: b.z - 0.5 }), h = hero(n, spanTake) as any
      const rode = ride(n, glass, l5.eye, { path: (m: number) => { const q = spanTake.ballAt(m); return glassOf({ ...q, z: q.z - 0.5 }).at } })
      const w = glassOf({ x: h.aim[0], y: h.aim[1], z: h.aim[2] - 0.5, vx: 0, vy: 0, vz: 0 } as any).at
      const seat = h.want > 0 ? mixSeat(rode, held(n, glass, l5.eye, w), h.want) : rode
      const c = spanTake.frameOf('click3'), mend = drawBack({ n, aim: c, turn: 1, draw: c, click: c, glass, eye: l5.eye, point: w, after: seat })
      out.push(`MEND ${ang(l5, mend.tip).join(' along ')} aim ${h.aim.map((x: number) => x.toFixed(2)).join(' ')}`)
      out.push(`s05 want ${h.want.toFixed(2)} ride ${ang(l5, rode.tip).join(' along ')} seat ${ang(l5, seat.tip).join(' along ')}`)
    }
    console.log('s60', n, out.join(' || '))
  }
})
