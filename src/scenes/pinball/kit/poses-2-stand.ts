import type { CursorPose } from '../../../cursor/body'
import { config } from '../../../config'
import { toWorld } from '../../../stage/camera'
import type { CameraPose, DrawList } from '../../../stage/types'
import { fixedShapes, movingShapes } from '../../../table/draw'
import { BALL, floorZ, MID, table, TIER_Y } from '../../../table/layout'
import { Machine } from '../../../table/physics'
import { want, type Mark } from './poses-2'
import { seatPose, type Glass, type Seat, type V3 } from './seat'

// A TEST STAND for the arrow's acts (pin_pose_2's): one act on a still ball of the old table, at three sizes of the ball in the frame, for a sheet of frames.
// It is no cell and no part of the scene: nothing of the scene calls it. A builder who wants a sheet calls `stand(i)` from scratch cells that are not committed.
// Its frames are its own count (0 on the catch), stand-ins for what the caller will read from the take.
// The scratch cells, each one line beside its import, laid in s01 for the draw and taken out again before any commit:
//   table.ts: export const draw: Draw = (at, out) => { for (const s of stand(at.n).list) out.push(s) }
//   hero.ts:  export const cursor: Cursor = (at) => stand(at.n).cursor
//   lens.ts:  export const lens: Lens = (at) => stand(at.n).lens
// then: node tools/scene-frames.mjs --scene pinball --from 0 --to 11 --step 1 --out DIR

const px = (balls: number): number => balls * BALL
// The ball of the old table, shut, dry, at rest.
const ball = (at: V3): DrawList[number] => ({ id: 'ball.clear', part: 'clear-ball', kind: 'ball', x: at[0] + 960 - BALL / 2, y: 540 - at[1] - BALL / 2, w: BALL, h: BALL, z0: at[2] - BALL / 2, z1: at[2] + BALL / 2, tone: 'glass', v: [1, 9, 0, 0, 0, 9] })
// The old table as it stands lit, with no ball of its own.
let stage: DrawList | null = null
const tableShapes = (): DrawList => (stage ??= [...fixedShapes(), ...movingShapes(new Machine(), table.inserts.map(() => true), true, [true, true, true], 0, false, config.table.pageDuskLevel)])

// The middle of a ball that lies on the floor of tier `k` at `u`, `v` balls of that tier.
const lies = (k: number, u: number, v: number, lift = 0): V3 => toWorld(px(u), px(TIER_Y[k]! + v), px(floorZ(k) + lift) + BALL / 2)
// A lens that sees the ball `share` of the frame's height tall, from down the table and above: the table's top is up the screen.
const FROM: V3 = [0.18, -0.76, 0.624]
const fovDeg = config.cameras.home.fovDeg
const lensOn = (at: V3, share: number, rise = 0): CameraPose => {
  const far = BALL / share / (2 * Math.tan((fovDeg * Math.PI) / 360))
  const to: V3 = [at[0], at[1] + rise * far, at[2]]
  return { eye: [to[0] + FROM[0] * far, to[1] + FROM[1] * far, to[2] + FROM[2] * far], target: [to[0], to[1], to[2]], up: [0, 0, 1], fov: fovDeg, focus: far, aperture: 15 }
}

export const SIZES = [1 / 10, 1 / 5, 1 / 3] as const
export interface StandFrame { list: DrawList; cursor: CursorPose; lens: CameraPose; seat: Seat; glass: Glass; label: string }

// ACT 1 ON A STILL BALL. He lies caught low on the Street; his tip rises up the table over three banks of lamps and comes to rest on HQ's gold.
const HOME = lies(2, MID - 2.2, 7.6)
const hq = table.models.find((m) => m.id === 'corporate.hq')!
export const WANT_MARKS: Mark[] = [
  { from: 0, at: lies(2, MID, 1.0), over: 24 },
  { from: 24, at: lies(1, MID, 5.5), over: 24 },
  { from: 48, at: lies(0, MID, 8.0), over: 24 },
  { from: 120, at: toWorld(px(hq.box[0] + hq.box[2] / 2), px(hq.box[1] + hq.box[3]), px(floorZ(0) + 1.2)), over: 18 }
]
// Twelve frames: the three sizes, and at each the same four moments of the act.
export const WANT_MOMENTS = [0, 30, 72, 150] as const
export function stand(i: number): StandFrame {
  const k = Math.max(0, Math.min(11, Math.floor(i)))
  const share = SIZES[Math.floor(k / 4)]!
  const n = WANT_MOMENTS[k % 4]!
  const glass: Glass = { at: HOME, v: [0, 0, 0] }
  const lens = lensOn(HOME, share, 0.12)
  // Before the catch he lies as the ball left him: tip down the table and aside.
  const rest = want(-1, glass, lens.eye as V3, [{ from: -1, at: lies(2, MID + 5, 11) }], { alive: 0 })
  const seat = want(n, glass, lens.eye as V3, WANT_MARKS, { rest })
  return { list: [...tableShapes(), ball(HOME)], cursor: seatPose(seat, glass), lens, seat, glass, label: `act 1, ball ${Math.round(share * 540)} pixels of 540, stand frame ${n}` }
}
