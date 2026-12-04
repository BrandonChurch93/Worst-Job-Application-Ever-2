import { take } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/index'
import * as V from '/home/user/workspace/green/src/scenes/pinball/kit/lens/views.h'
import { kickToClick2 as P } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/click.p'
import { kickToClick2 as H, K } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/click.h'
import { seen, sub, len, unit, dot, type V3, type View } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/math'
import { TIER_Y, floorZ } from '/home/user/workspace/green/src/table/layout'
const G2 = floorZ(2), Y2 = TIER_Y[2]!
const B = (n: number): V3 => { const b = take.ballAt(n); return [b.x, b.y, b.z + 0.5] }
const f = (x: number, d = 3) => x.toFixed(d)
const ang = (a: View, b: View) => Math.acos(Math.max(-1, Math.min(1, dot(unit(sub(a.at, a.eye)), unit(sub(b.at, b.eye)))))) * 180 / Math.PI
const A = +(process.env.HA ?? 408), Z = +(process.env.HZ ?? 432), which = process.env.HW ?? 'H'
const kick = take.frameOf('houseKick')
if (process.env.HK) Object.assign((K as any).press, JSON.parse(process.env.HK))
const view = (n: number): View => n < kick ? V.firehouse(take, n) : which === 'P' ? P(take, n) : H(take, n)
console.log('names', ['houseSlam', 'houseOut', 'houseKick', 'slingHazard', 'wallTop'].map((q) => q + ' ' + take.frameOf(q as never)).join(', '))
let prev: View | null = null, ps = 0
for (let n = A; n <= Z; n += +(process.env.HS ?? 1)) {
  const v = view(n), b = B(n), s = seen(v, b)
  // whole: his ball's rim inside the picture (a ball's radius each way)
  const r = s.ball / 2, rx = r * 9 / 16
  const whole = s.x - rx >= 0 && s.x + rx <= 1 && s.y - r >= 0 && s.y + r <= 1
  console.log(n, n < kick ? '07' : '09', 'he', f(b[0], 2), f(b[1] - Y2, 2), f(b[2] - G2, 2), '| size', f(s.ball), 'step', prev ? f(s.ball - ps) : '  -  ', 'pic', f(s.x), f(s.y), whole ? 'whole' : 'CUT', '| eye', v.eye.map((x, i) => f(x - [0, Y2, G2][i]!, 2)).join(','), 'fov', f(v.fov, 1), 'd', f(len(sub(b, v.eye)), 2), '| tr', prev ? f(len(sub(v.eye, prev.eye))) : '-', 'turn', prev ? f(ang(prev, v), 2) : '-')
  prev = v; ps = s.ball
}
