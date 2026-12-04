import { take } from '/home/user/workspace/base/src/scenes/pinball/kit/lens/index'
import { kickToClick2, K } from '/home/user/workspace/base/src/scenes/pinball/kit/lens/click'
import { sub, unit, type View } from '/home/user/workspace/base/src/scenes/pinball/kit/lens/math'
import { TIER_Y, floorZ } from '/home/user/workspace/base/src/table/layout'
const G2 = floorZ(2), Y2 = TIER_Y[2]!
for (let n = 472; n <= 490; n++) { const v = kickToClick2(take, n) as View, d = unit(sub(v.at, v.eye)); console.log(n, 'eye', (v.eye[0]).toFixed(2), (v.eye[1] - Y2).toFixed(2), (v.eye[2] - G2).toFixed(2), 'look heading', (Math.atan2(d[1], d[0]) * 180 / Math.PI).toFixed(1), 'pitch', (Math.asin(d[2]) * 180 / Math.PI).toFixed(1), 'fov', v.fov.toFixed(1)) }
console.log(JSON.stringify(K.go))
