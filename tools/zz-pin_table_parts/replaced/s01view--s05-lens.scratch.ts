// SCRATCH, UNREAD (order 715), imported by nothing: it would replace src/scenes/pinball/s05/lens.ts, whose md5 at the base wip/scene-pinball-2 6ce7219d is afa3d88bad0a2f25913e7aa19defbef0. From my first scratch view s01; this file's md5 before this line was laid over it: 477e5b4e8a85641c0ca1bf26aa40e9ba.
// SCRATCH (never pushed): a still view on HQ's front and the revolving door.
import { TIER_Y, floorZ } from '../../../table/layout'
import type { Lens } from '../contract'
import { poseOf } from '../kit/lens/math'
const Y0 = TIER_Y[0]!
const G0 = floorZ(0)
export const lens: Lens = () => poseOf({ eye: [11.6, Y0 + 11.6, G0 + 2.6], at: [9.8, Y0 + 5.6, G0 + 0.6], fov: 38 })
