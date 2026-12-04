import { take } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/index'
import * as t3 from '/home/user/workspace/green/src/scenes/pinball/s03/table'
import * as t4 from '/home/user/workspace/green/src/scenes/pinball/s04/table'
import { kickToClick2 } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/click'
import { seen, type View } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/math'
const b3 = (t3 as any).ballAt, b4 = (t4 as any).ballAt
console.log('s03 ballAt', typeof b3, 's04 ballAt', typeof b4)
for (const n of [416, 430, 439, 452, 455, 456, 457, 458, 460, 464, 465, 466, 470, 478, 484, 488, 490, 494, 498]) {
  const a = take.ballAt(n); const f = n < 465 ? b3 : b4; const b = f ? f(n) : a
  const tk = { frameOf: take.frameOf, ballAt: f ?? take.ballAt }
  const v = kickToClick2(tk as any, n) as View
  const s = seen(v, [a.x, a.y, a.z + 0.5]), s2 = seen(v, [b.x, b.y, b.z + 0.5])
  console.log(n, 'take', a.x.toFixed(2), a.y.toFixed(2), a.z.toFixed(2), '| cell', b.x.toFixed(2), b.y.toFixed(2), b.z.toFixed(2), '| in the cell view: take ball', s.x.toFixed(2), s.y.toFixed(2), s.ball.toFixed(3), 'cell ball', s2.x.toFixed(2), s2.y.toFixed(2), s2.ball.toFixed(3), 'eye', v.eye.map((x) => x.toFixed(2)).join(','))
}
