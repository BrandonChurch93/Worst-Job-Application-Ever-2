import { TIER_Y, floorZ } from '/home/user/workspace/green/src/table/layout'
import { take } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/index'
const Y2 = TIER_Y[2]!, o: Record<number, number[]> = {}
for (let n = 426; n <= 456; n++) { const b = take.ballAt(n); o[n] = [b.x, b.y - Y2, b.z - floorZ(2) + 0.5] }
console.log(JSON.stringify(o))
