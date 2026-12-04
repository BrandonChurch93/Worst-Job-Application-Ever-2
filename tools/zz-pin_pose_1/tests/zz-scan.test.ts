import { test } from 'vitest'
import { seen } from '../src/scenes/pinball/kit/lens/math'
import { lateViewAt, PIVOT } from '../src/scenes/pinball/kit/lens/late'
import * as s4 from '../src/scenes/pinball/kit/standin-s04-take'
import { seatAt } from '../src/scenes/pinball/s04/hero'
import { hqDoor } from '../src/scenes/pinball/kit/standin-s04'
import { BALL } from '../src/table/layout'
const world = (p: readonly number[]) => [p[0]! * BALL - 960, 540 - p[1]! * BALL, p[2]! * BALL] as [number, number, number]
const back = (w: readonly number[]) => [(w[0]! + 960) / BALL, (540 - w[1]!) / BALL, w[2]! / BALL] as [number, number, number]
test('scan', () => {
  for (const name of ['click2', 'click3']) {
    const c = s4.frameOf(name)
    for (let n = c - 30; n <= c + 4; n += (n >= c - 14 ? 1 : 4)) {
      const v = lateViewAt(s4 as any, n)!
      const { seat, glass } = seatAt(n, world(v.eye))
      const a = seen(v, back(glass.at)), t = seen(v, back([glass.at[0] + seat.tip[0] * 30, glass.at[1] + seat.tip[1] * 30, glass.at[2] + seat.tip[2] * 30]))
      const d = seen(v, hqDoor as any), pv = seen(v, [PIVOT[0], PIVOT[1], back(glass.at)[2]])
      const ang = (p: { x: number; y: number }) => (Math.atan2((p.x - a.x) * 960, -(p.y - a.y) * 540) * 180) / Math.PI
      const e = world(v.eye), g = glass.at, le = Math.hypot(e[0] - g[0], e[1] - g[1], e[2] - g[2])
      const shown = Math.abs((seat.face[0] * (e[0] - g[0]) + seat.face[1] * (e[1] - g[1]) + seat.face[2] * (e[2] - g[2])) / le)
      const tipOff = (Math.acos(Math.abs((seat.tip[0] * (e[0] - g[0]) + seat.tip[1] * (e[1] - g[1]) + seat.tip[2] * (e[2] - g[2])) / le)) * 180) / Math.PI
      console.log(`ln ${name} n ${n} (${n - c}) he ${a.x.toFixed(2)},${a.y.toFixed(2)} size ${a.ball.toFixed(2)} tip ${ang(t).toFixed(0)} deg right of up | door ${d.x.toFixed(2)},${d.y.toFixed(2)} | pivot ${pv.x.toFixed(2)},${pv.y.toFixed(2)} | shown ${shown.toFixed(2)} lens off his point ${tipOff.toFixed(0)}`)
    }
  }
})
