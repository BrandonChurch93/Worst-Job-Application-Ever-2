// Sequence 5, SHOT 5.6, THE RIDE OUT: today's own outlet pipe, ridden inside (rulings T24, T27, T30 B; allowed by the lead, 2:38 AM MT Dec 4).
// THIS PART IS BUILT TO BE TAKEN BACK ALONE: it came in one commit of its own; with that commit taken back the sequence ends on `shot5.6`.
// The pipe's model is the old page's own and is not changed here: `drainWay` is where the old page draws the ball in it, a share of the way from the cap
// under the apron (0) to the middle of the outlet (1). He is at its mouth over the bowl on `out`, which is the old page's first frame (today's played 5334).
import { BALL, OUTLET } from '../../../table/layout'
import { drainWay } from '../../../table/real/frame/loader'
import { toWorld } from '../../../stage/camera'
import type { CameraPose } from '../../../stage/types'
import { FULL, type P3 } from './s05-shape'

// Named numbers of the ride.
export const R = {
  fps: 60,
  // His speed in the pipe, a share of 10 of 10: today's own at the mouth. MEASURED by the sheet critic on today's played 5334: the page goes under him at
  // 56 less 7 pixels a frame and his ball is 131 pixels wide at 960, which makes it 0.37 of a ball a frame, 6 of 10. He keeps it to the cut.
  speed: 0.6,
  // STAND-IN view (the lens is the lens builders'): the lens in the pipe ahead of him, looking back at him, this far ahead and this far over the pipe's middle.
  ahead: 2.3, up: 0.12, fov: 62
}
const STEPS = 200
const pipeAt = (u: number): P3 => {
  const p = drainWay(u)
  return [p.x / BALL, p.y / BALL, p.z / BALL]
}
let length = 0
for (let i = 1; i <= STEPS; i++) {
  const a = pipeAt((i - 1) / STEPS)
  const b = pipeAt(i / STEPS)
  length += Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2])
}
// The pipe's length in balls, and the share of it at which he is at the mouth: the outlet's cup begins half its width before its middle.
export const PIPE = { length, mouth: 1 - OUTLET.cup / 2 / length }
const STEP = (R.speed * FULL) / R.fps
// His way in one frame in the pipe, balls.
export const RIDE_STEP = STEP

// How many frames the ride lasts, and where he is `frames` after its first: at one even pace, at the mouth on the frame after its last.
export const RIDE_FRAMES = Math.floor((PIPE.mouth * PIPE.length) / STEP)
export const rideAt = (frames: number): P3 => pipeAt(PIPE.mouth - ((RIDE_FRAMES - frames) * STEP) / PIPE.length)

// STAND-IN view of the ride: from inside the pipe.
export function rideLens(at: P3, heading: P3): CameraPose {
  const world = (p: P3): [number, number, number] => toWorld(p[0] * BALL, p[1] * BALL, p[2] * BALL)
  return { eye: world([at[0] + heading[0] * R.ahead, at[1] + heading[1] * R.ahead, at[2] + heading[2] * R.ahead + R.up]), target: world(at), up: [0, 0, 1], fov: R.fov }
}
