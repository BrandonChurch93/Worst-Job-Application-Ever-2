import { take, viewAt } from '/home/user/workspace/wjae/src/scenes/pinball/kit/lens'
import { seen, type V3 } from '/home/user/workspace/wjae/src/scenes/pinball/kit/lens/math'
import { TIER_Y, floorZ } from '/home/user/workspace/wjae/src/table/layout'
const Y = (TIER_Y as number[])[2]!
const cap = 0.727 * 32
for (const n of [473, 477, 482, 490, 498, 501]) {
  const v = viewAt(take, n)
  for (const ballPx of [160]) {
    const h = cap / ballPx / 2
    const a: V3 = [4.5, Y + 3.61 - h * 0.866, floorZ(2) + 2.12 + h * 0.5]
    const b: V3 = [4.5, Y + 3.61 + h * 0.866, floorZ(2) + 2.12 - h * 0.5]
    const p = seen(v, a), q = seen(v, b), l = seen(v, [3.53, Y + 3.61, floorZ(2) + 2.12]), r = seen(v, [5.47, Y + 3.61, floorZ(2) + 2.12])
    console.log(n, 'capitals', ((q.y - p.y) * 1080).toFixed(1), 'px; board from', (l.x * 1920).toFixed(0), 'to', (r.x * 1920).toFixed(0), 'at', (p.y * 1080).toFixed(0), 'down; ball there', (p.ball * 1080).toFixed(0))
  }
}
