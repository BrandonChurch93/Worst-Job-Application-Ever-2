import { take } from '/home/user/workspace/base/src/scenes/pinball/kit/lens/index'
import { cover } from '/home/user/workspace/base/src/scenes/pinball/kit/lens/cover'
import { type V3 } from '/home/user/workspace/base/src/scenes/pinball/kit/lens/math'
import { TIER_Y, floorZ } from '/home/user/workspace/base/src/table/layout'
const G2 = floorZ(2), Y2 = TIER_Y[2]!
const o = JSON.parse(process.argv[2])
for (const x of o.x) for (const v of o.v) for (const z of o.z) {
  let s = ''
  for (let n = o.from; n <= o.to; n++) { const b = take.ballAt(n); const c = cover([x, Y2 + v, G2 + z], [b.x, b.y, b.z + 0.5]); const w = Math.round(c.wire * 17), so = Math.round(c.solid * 17); s += so > 3 ? 'S' : w === 0 ? (so ? 's' : '.') : w > 9 ? '#' : String(w) }
  console.log(`${x} ${v} ${z}  ${s}`)
}
