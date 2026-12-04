// The hero cells of bars 17 to 41 (s3 to s6) are this one call each: his pose of the frame, handed to his body. Kept by the fight helper.
// His body is acting's (kit/hero.ts: heroShape, heroPlain, heroCrater; STATED by acting, 1:53 AM MT Dec 4). It is found by its place, not imported by
// name, so that this file builds before acting's kit is laid beside it: without that file the cells give his place (`spot`) and draw nothing.
import type { StandPose } from '../../../cursor/stand/rig'
import type { DrawList } from '../../../stage/types'
import type { At, Spot } from '../contract'
import { at, since } from '../clock'
import { heroAt, heroSpot } from './fight-hero-keys'
import { LENGTH } from './fight-moves'

interface State { limbs?: number; fist?: number; wear?: number; leftArmLow?: boolean; spent?: boolean }
interface Body {
  heroShape?: (pose: StandPose, state: State, out: DrawList) => void
  heroPlain?: (x: number, y: number, high: number, point: number, up: number) => StandPose
  heroCrater?: (frames: number, out: DrawList) => void
}
const BODY = Object.values(import.meta.glob<Body>('./hero.ts', { eager: true }))[0] ?? {}

/** The hero layer of a frame of bars 17 to 41. */
export function drawHero(a: At, out: DrawList): void {
  const s = heroAt(a.n)
  if (!s) return
  // The light of his power-up (from 23.2) and the crater under him from 23.3+ to the last frame: one call, acting's, on every frame (asked by acting,
  // 3:11 AM MT Dec 4; STATED by acting: it draws nothing before 23.2 and the crater only where the frames since 23.3+ are 0 or more).
  BODY.heroCrater?.(since(a.n, '23.3+'), out)
  if (!BODY.heroShape) return
  // His size is the kit's to set: the pose goes over without it.
  const { scale: _size, ...own } = s.pose
  const state: State = { limbs: s.limbs > 0 ? 1 : 0, fist: 1, wear: s.wear, leftArmLow: s.lowArm, spent: s.spent }
  if (!BODY.heroPlain || a.n >= at('23.1')) { BODY.heroShape(own as StandPose, state, out); return }
  // To 23.1 he lies as the plain arrow lies: the body's place and turn are acting's plain arrow; from 22.3 the arms on it are these keys'.
  // On his two tries to rise (17.3, 18.1) his plane tips up off the floor: the arrow's own fifth number, how far it stands up.
  const m = s.plain ?? { x: heroSpot(a.n)!.x, y: heroSpot(a.n)!.y, high: s.pose.ground, point: 90 + (s.pose.lean * 180) / Math.PI }
  const lain = BODY.heroPlain(m.x, m.y, m.high, m.point, s.plain?.up ?? 0)
  // The plain arrow's length is these keys' too, inside the approved figure's range (0.88 to 1.08; 1 wherever the keys say nothing).
  BODY.heroShape(s.plain ? { ...lain, stretch: Math.min(LENGTH.most, Math.max(LENGTH.least, lain.stretch * s.pose.stretch)) } : { ...lain, arms: s.pose.arms, each: s.pose.each, hands: s.pose.hands, grip: s.pose.grip, strain: s.pose.strain }, state, out)
}

/** Where he is in a frame of bars 17 to 41: the middle of his body on the page and how high it is over the floor. */
export const spotHero = (a: At): Spot | null => heroSpot(a.n)
