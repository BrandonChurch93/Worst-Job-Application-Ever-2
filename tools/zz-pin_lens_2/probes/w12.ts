import { take } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/index'
import { kickToClick2 as H } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/click.h'
import { seen, sub, unit, dot, type V3, type View } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/math'
import { TIER_Y, floorZ } from '/home/user/workspace/green/src/table/layout'
const G2 = floorZ(2), Y2 = TIER_Y[2]!
let prev: View | null = null, mt = 0, least = 9
for (let n = 476; n <= 499.5; n += 0.5) { const v = H(take, n) as View, b = take.ballAt(n), s = seen(v, [b.x, b.y, b.z + 0.5]); const tu = prev ? Math.acos(Math.min(1, dot(unit(sub(v.at, v.eye)), unit(sub(prev.at, prev.eye))))) * 180 / Math.PI : 0; if (n > 478) mt = Math.max(mt, tu * 2); if (n >= 478) least = Math.min(least, s.ball); if (Number.isInteger(n) && (n < 481 || n % 5 === 3 || n === 490 || n === 495 || n === 499)) console.log(n, 'he', s.ball.toFixed(3), 'at', s.x.toFixed(3), s.y.toFixed(3), 'eye', v.eye.map((x, i) => (x - [0, Y2, G2][i]!).toFixed(2)).join(','), 'fov', v.fov.toFixed(1)); prev = v }
console.log('turn most a frame (from half frames)', mt.toFixed(2), 'least', least.toFixed(3))
