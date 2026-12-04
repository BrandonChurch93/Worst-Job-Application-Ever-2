import { take } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/index'
import { kickToClick2 as U } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/click.h'
import { seen, sub, len, unit, type V3, type View } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/math'
import { TIER_Y, floorZ } from '/home/user/workspace/green/src/table/layout'
const G2 = floorZ(2), Y2 = TIER_Y[2]!
const B = (n: number): V3 => { const b = take.ballAt(n); return [b.x, b.y, b.z + 0.5] }
for (let n = 472; n <= 484; n += 1) { const v = U(take, n) as View, s = seen(v, B(n)), s0 = seen(U(take, n - 1) as View, B(n - 1)); const d = unit(sub(v.at, v.eye)); console.log(`${n} way U: he ${s.ball.toFixed(3)} at ${s.x.toFixed(3)},${s.y.toFixed(3)} way ${((s.x - s0.x) * 100).toFixed(1)},${((s.y - s0.y) * 100 * 9 / 16).toFixed(1)} | eye ${v.eye.map((x, i) => (x - [0, Y2, G2][i]!).toFixed(2)).join(',')} lens pace ${len(sub(v.eye, (U(take, n - 1) as View).eye)).toFixed(3)} look yaw ${(Math.atan2(d[0], -d[1]) * 180 / Math.PI).toFixed(1)} fov ${v.fov.toFixed(1)}`) }
