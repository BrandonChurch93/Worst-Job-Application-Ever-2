import { table, TIER_Y, floorZ } from '/home/user/workspace/green/src/table/layout'
import { take } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/index'
const Y2 = TIER_Y[2]!
for (const s of (table as any).segs ?? []) if (s.tier === 2 && /top/.test(s.id)) console.log(JSON.stringify(s))
console.log(Object.keys(table))
for (let n = 437; n <= 441; n += 0.25) { const b = take.ballAt(n); console.log(n, b.x.toFixed(3), (b.y - Y2).toFixed(3), (b.z - floorZ(2)).toFixed(3)) }
