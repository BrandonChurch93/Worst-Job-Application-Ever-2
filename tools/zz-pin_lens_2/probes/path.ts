import { take } from '/home/user/workspace/base/src/scenes/pinball/kit/lens/index'
import { TIER_Y, floorZ, table } from '/home/user/workspace/base/src/table/layout'
const G2 = floorZ(2), Y2 = TIER_Y[2]!
for (let n = 452; n <= 508; n++) { const b = take.ballAt(n); console.log(n, b.x.toFixed(2), (b.y - Y2).toFixed(2), (b.z - G2).toFixed(2)) }
