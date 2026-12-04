import type { Stand } from './figure'
import { POSES, at, type StandPose } from './rig'

export interface HeroState {
  pose: StandPose
  fist: 0 | 1
  edge: number
}

export const heroPose = (s: HeroState): StandPose => ({ ...s.pose, fist: s.fist, edge: s.edge })

export function driveHero(stand: Stand, s: HeroState, time: number, shade?: number, fall?: [number, number] | null): void {
  stand.apply(heroPose(s), time, shade, fall)
}

export const plainArrow = (x: number, y: number, ground = 0, turn = 0): HeroState => ({ pose: { ...at(POSES.lying, x, y, ground), lean: turn }, fist: 0, edge: 0 })
