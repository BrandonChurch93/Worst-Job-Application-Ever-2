// SCRATCH, UNREAD (order 715), imported by nothing: it would replace src/scenes/pinball/s04/lens.ts, whose md5 at the base wip/scene-pinball-2 6ce7219d is 3a659d0409ba4af01d84ea577e837991. From my first scratch view s01; this file's md5 before this line was laid over it: 6421d20e800f5cb45bd01bc932d87e75.
// SCRATCH (never pushed): two still views, on the firehouse's front and on the right Street flipper.
import { TIER_Y, floorZ, table } from '../../../table/layout'
import type { Lens } from '../contract'
import { at, has } from '../clock'
import { poseOf } from '../kit/lens/math'
const Y2 = TIER_Y[2]!
const G2 = floorZ(2)
const f = table.flippers[5]!
export const lens: Lens = (a) => {
  const house = has('houseKick') && a.n < at('houseKick') + 200 || (has('houseDoors') && Math.abs(a.n - at('houseDoors')) < 100)
  return house ? poseOf({ eye: [6.6, Y2 + 8.6, G2 + 1.7], at: [5.05, Y2 + 4.1, G2 + 0.45], fov: 34 }) : poseOf({ eye: [f.pivot[0] - 2.6, f.pivot[1] + 4.2, G2 + 2.4], at: [f.pivot[0] - 1.0, f.pivot[1] + 0.4, G2 + 0.2], fov: 34 })
}
