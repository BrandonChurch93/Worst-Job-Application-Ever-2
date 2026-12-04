import { take } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/index'
import { kickToClick2 as H } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/click.h'
import * as C from '/home/user/workspace/green/src/scenes/pinball/kit/lens/cover'
import { seen, sub, len, type V3, type View } from '/home/user/workspace/green/src/scenes/pinball/kit/lens/math'
import { TIER_Y, floorZ, table } from '/home/user/workspace/green/src/table/layout'
const G2 = floorZ(2), Y2 = TIER_Y[2]!
console.log(Object.keys(C).join(' '))
for (const f of table.flippers.filter((q: any) => q.tier === 2)) console.log(JSON.stringify(f).slice(0, 300))
for (let n = 428; n <= 457; n++) { const b = take.ballAt(n); const v = H(take, n) as View; const s = seen(v, [b.x, b.y, b.z + 0.5]); console.log(n, 'he', b.x.toFixed(2), (b.y - Y2).toFixed(2), (b.z - G2).toFixed(2), 'size', s.ball.toFixed(3), 'pic', s.x.toFixed(2), s.y.toFixed(2), 'eye', v.eye.map((x, i) => (x - [0, Y2, G2][i]!).toFixed(2)).join(','), 'fov', v.fov.toFixed(1), 'd', len(sub([b.x, b.y, b.z + 0.5], v.eye)).toFixed(2)) }
