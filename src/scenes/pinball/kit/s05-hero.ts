// Sequence 5, THE COMET: what the arrow does at each frame. A plain function of n; it keeps nothing.
// He is sealed in the glass ball and only turns: no act here changes his size or his shape. He makes no sound.
import { floorZ, holdOf } from '../../../table/layout'
import { EV, between, smooth, type P3, type Take } from './s05-shape'

// The acts of the pose kit this sequence calls, by the numbers of the pose brief: 6, point first along his heading; 1, his tip turned to a place the caller gives.
export type Act = 'pointFirst' | 'want'
export interface HeroAt {
  // Whether he is drawn at all: on every frame of the span, inside HQ's tower as well (ruling T93 a).
  seen: boolean
  // From the cut to the white page on, today's own frames are played (ruling R3): no pose is called.
  today: boolean
  act: Act
  // The share of act 1 over act 6, 0 to 1, and the place his tip is turned to.
  want: number
  aim: P3
  // His heading, a unit vector, for act 6.
  heading: P3
}

// HQ's doors: what he points at over the top of the flight (shot 5.3). He never turns to the beach.
const doors = holdOf('corporate.doors').c
export const DOOR: P3 = [doors[0], doors[1], floorZ(0) + 0.5]

export function hero(n: number, take: Take): HeroAt {
  const b = take.ballAt(n)
  const s = Math.hypot(b.vx, b.vy, b.vz) || 1
  const heading: P3 = [b.vx / s, b.vy / s, b.vz / s]
  const today = n >= take.frameOf(EV.cutPage)
  // He is drawn on every frame, in the tower too: his glass and his arrow at his place behind HQ's front (ruling T93 a; T76 a's line is struck).
  const seen = true
  // Over the top of the arc his heading levels off and would let his tip drift; there his tip is held on the door. It comes on over the first frames of the shot and is given back to his heading as the dive brings the two together.
  const on = smooth(between(n, take.frameOf(EV.cutSide), take.frameOf(EV.top)))
  const off = smooth(between(n, take.frameOf(EV.corporate), take.frameOf(EV.cutLow)))
  const want = n < take.frameOf(EV.cutSide) || n >= take.frameOf(EV.cutLow) ? 0 : on * (1 - off)
  return { seen, today, act: want > 0.5 ? 'want' : 'pointFirst', want, aim: DOOR, heading }
}
