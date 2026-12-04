import { take } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/index'
import { kickToClick2 as plain } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/click.h'
import { TIER_Y, floorZ } from '/home/user/workspace/green/src/table/layout'
const G2 = floorZ(2), Y2 = TIER_Y[2]!
for (const n of [436, 438, 440, 441, 442, 444]) { const v = plain(take, n) as any; console.log('today', n, 'lens', (v.eye[0]).toFixed(2), (v.eye[1] - Y2).toFixed(2), (v.eye[2] - G2).toFixed(2)) }
