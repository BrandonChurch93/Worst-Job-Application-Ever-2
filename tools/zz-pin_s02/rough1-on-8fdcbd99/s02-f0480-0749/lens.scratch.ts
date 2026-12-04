// SCRATCH, UNREAD (pin_s02). Would replace no file: there is no src/scenes/pinball/s02-f0480-0749/lens.ts at wip/pin_s02-2 3d98bde5. My first rough stand-in of sequence 2 on the old clock (n 480 to 749), drawn in a side worktree on the scene base 8fdcbd99 before the take and the kits existed; dead.
// STAND-IN LENS of sequence 2 (pin_s02's, until pin_lens's file is here): the four views of the choreography and lens notes 1, rough.
import { toWorld } from '../../../stage/camera'
import type { CameraPose } from '../../../stage/types'
import { BALL, MID, TIER_Y, floorZ } from '../../../table/layout'
import type { Lens } from '../contract'
import { ballAt } from '../take'
import { frame, since } from './machine'

const px = (v: number): number => v * BALL
const look = (eye: number[], at: number[], fov: number): CameraPose => ({ eye: toWorld(px(eye[0]!), px(eye[1]!), px(eye[2]!)), target: toWorld(px(at[0]!), px(at[1]!), px(at[2]!)), up: [0, 0, 1], fov })
const mix = (a: number[], b: number[], u: number): number[] => a.map((v, i) => v + (b[i]! - v) * u)
const ease = (u: number): number => { const c = Math.min(1, Math.max(0, u)); return c * c * (3 - 2 * c) }
const Y1 = TIER_Y[1]!, Y2 = TIER_Y[2]!, F1 = floorZ(1), F2 = floorZ(2)
const FOV = 30
// Low among the cups, from the flippers' side: the eye and what it looks at, across, down the page, up.
const LOW = { eye: [MID + 0.6, Y1 + 10.4, F1 + 2.0], at: [MID, Y1 + 4.2, F1 + 0.5] }
const STORM = { eye: [MID + 0.4, Y1 + 8.6, F1 + 1.7], at: [MID - 0.1, Y1 + 4.4, F1 + 0.5] }
const ENDS = { eye: [MID - 0.3, Y1 + 13.2, F1 + 1.6], at: [MID, Y1 + 6.5, F1 + 0.4] }
const EDGE = { eye: [MID + 3.2, Y1 + 9.5, F1 + 3.2], lead: 0.6 }
const HOUSE = { eye: [5.05, Y2 + 9.4, F2 + 1.3], at: [5.05, Y2 + 3.9, F2 + 0.6] }
// How long the one shot takes to close in as the first lightning strikes, in seconds.
const CLOSE = 0.6

export const lens: Lens = ({ n }) => {
  const b = ballAt(n), ball = [b.x, b.y, b.z + 0.5]
  if (n >= frame('cutFirehouse')) return look(HOUSE.eye, mix(HOUSE.at, ball, 0.3), FOV)
  if (n >= frame('edge')) return look(mix(EDGE.eye, [ball[0]! + 2.2, ball[1]! - 3.2, ball[2]! + 3.4], 0.75), [ball[0]!, ball[1]! + EDGE.lead, ball[2]!], FOV + 6)
  if (n >= frame('cutDemoted')) return look(ENDS.eye, mix(ENDS.at, ball, 0.35), FOV)
  const u = ease(since('stormStart', n) / CLOSE)
  return look(mix(LOW.eye, STORM.eye, u), mix(mix(LOW.at, STORM.at, u), ball, 0.35), FOV - 6 * u)
}
