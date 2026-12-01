import type { Shape } from '../../stage/types'
import { BALL, PLUNGER } from '../../table/layout'
import { CHASE } from '../../table/show'

// The launch in the film. `turn`: while the ball waits on the plunger the lens is turned this many degrees to the left of the lane, toward the lit table, about the upright through the lens, and looks `dip` balls lower, so that the ball stays whole in the picture; both come back to the lane's own view as the ball runs up it. `kick`: the plunger's strike throws the look by this share of the picture's height, down the lane where it is under nothing; it swings back `swings` times and is at rest after `settle` seconds.
export const LAUNCH = { turn: 30, dip: 0.3, kick: -0.06, settle: 0.1, swings: 1 }

// The place the lens looks at when it is turned `share` of the launch's turn to the left: the same distance from the lens along the floor, lower by that share of the dip.
export function turned(eye: readonly number[], target: readonly number[], share: number): [number, number, number] {
  const a = (LAUNCH.turn * Math.PI * share) / 180
  const dx = target[0]! - eye[0]!
  const dy = target[1]! - eye[1]!
  return [eye[0]! + dx * Math.cos(a) - dy * Math.sin(a), eye[1]! + dx * Math.sin(a) + dy * Math.cos(a), target[2]! - LAUNCH.dip * BALL * share]
}

// How far the look is thrown `age` seconds after the plunger's strike, as a share of the picture's height.
export const launchKick = (age: number): number => (age < 0 || age >= LAUNCH.settle ? 0 : LAUNCH.kick * (1 - age / LAUNCH.settle) ** 2 * Math.cos((6.283185307179586 * LAUNCH.swings * age) / LAUNCH.settle))

// The chase's shape for the table's lights, `since` seconds after the plunger's strike: none before the first front leaves or after the last has gone out.
export function chaseShape(since: number): Shape | null {
  if (since < -CHASE.lead || since > CHASE.till + CHASE.reach / CHASE.speed) return null
  return { id: 'show.chase', part: 'table-lights', kind: 'box', x: PLUNGER[0] * BALL, y: PLUNGER[1] * BALL, w: 0, h: 0, z0: 0, z1: 0, tone: 'light', v: [since] }
}

// The apron at the launch in the film. `light`: the share of the room's light the apron's own paint keeps while the lens rides behind the ball, so that the pale slab in front of the lens stands no brighter than the lane beside it; 1 leaves it as the room lights it.
export const APRON = { light: 0 }

// The apron's share of light for the table's frame, for as long as the film is in the ride view.
export const apronShade = (): Shape => ({ id: 'show.apron', part: 'table-lights', kind: 'box', x: PLUNGER[0] * BALL, y: PLUNGER[1] * BALL, w: 0, h: 0, z0: 0, z1: 0, tone: 'light', v: [APRON.light] })
