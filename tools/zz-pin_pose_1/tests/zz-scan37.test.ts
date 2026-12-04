import { it } from 'vitest'
import { take } from '../src/scenes/pinball/kit/lens/take'
import { seen } from '../src/scenes/pinball/kit/lens/math'
import { DOORWAY, DOORS_TOP, shoulder, winRide, lateViewAt } from '../src/scenes/pinball/kit/lens/late'
import { railOf } from '../src/table/layout'
it('s37', () => {
  const click = take.frameOf('click3'), a = take.frameOf('s05')
  const held = shoulder(take, click + 2)
  const px = (s: any) => `${(s.x * 960).toFixed(0)},${(s.y * 540).toFixed(0)}`
  const pts = railOf('chute.office').points
  console.log('z37 rail', pts.map((q: any) => q.map((v: number) => v.toFixed(2)).join(' ')).join(' | '))
  for (let n = click - 4; n <= click + 22; n++) {
    const b = take.ballAt(n), p: [number, number, number] = [b.x, b.y, b.z + 0.5]
    const v = lateViewAt(take, n)!, s = seen(v, p), h = seen(held, p)
    const rs = pts.map((q: any) => seen(v, [q[0], q[1], q[2]]))
    const xs = rs.map((r: any) => r.x * 960), ys = rs.map((r: any) => r.y * 540)
    const d = seen(v, DOORWAY), dt = seen(v, DOORS_TOP)
    console.log('z37', n, 'he', b.x.toFixed(2), b.y.toFixed(2), b.z.toFixed(2), '| now', px(s), 'ball', s.ball.toFixed(3), 'eye', v.eye.map((x: number) => x.toFixed(2)).join(' '), 'fov', v.fov.toFixed(0), '| in held', px(h), h.ball.toFixed(3), '| ramp x', Math.min(...xs).toFixed(0), Math.max(...xs).toFixed(0), 'y', Math.min(...ys).toFixed(0), Math.max(...ys).toFixed(0), rs.every((r: any) => r.ahead), '| door', px(d), 'top', px(dt))
  }
})
