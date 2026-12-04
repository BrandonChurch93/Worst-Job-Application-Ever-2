// Sequence 5, THE COMET: the old table's body, called for one frame from this sequence's states. It edits nothing of the old table: it asks the old
// table's own drawing (src/table/draw.ts) with a still machine made of plain numbers, so the picture is a plain function of the frame.
// STAND-IN parts are marked: a view of each shot until the lens builder's views are in s05/lens.ts, and his pose until the pose kit's acts are called.
import { restPose, type CursorPose } from '../../../cursor/body'
import type { Machine } from '../../../table/physics'
import { fixedShapes, movingShapes } from '../../../table/draw'
import { BALL, FLIP, MID, TH, TIER_Y, floorZ, table } from '../../../table/layout'
import { toWorld } from '../../../stage/camera'
import type { CameraPose, Shape } from '../../../stage/types'
import { config } from '../../../config'
import { EV, clamp01, smooth, type BallAt, type P3, type Take } from './s05-shape'
import { DOOR } from './s05-hero'
import type { HeroAt } from './s05-hero'
import type { MachineAt } from './s05-machine'

const px = (v: number): number => v * BALL
const FPS = 60
// Seconds the old table counts as "long ago".
const LONG = 9
// How bright the page's own light is in the blackout and with every bank lit: the old page's dusk level, and full.
const DUSK = config.table.pageDuskLevel

// The table for one frame: the fixed shapes and the moving ones, the lamps and the doors as this sequence's states give them. The ball is not here (ball.ts).
export function tableShapes(n: number, take: Take, m: MachineAt): Shape[] {
  const f = (name: string): number => take.frameOf(name)
  const ago = (name: string): number => (n >= f(name) ? Math.min(LONG, (n - f(name)) / FPS) : LONG)
  const since: Record<string, number> = {
    'flash.0': ago(EV.corporate), 'flash.1': ago(EV.office), 'flash.2': ago(EV.smash),
    'spinner:corporate.revolving': ago(EV.blow), 'doors-open:corporate.doors': ago(EV.doorsIn)
  }
  const still = {
    balls: [],
    on: { 'corporate.doors': n >= f(EV.doorsIn) },
    down: table.targets.map(() => false),
    gate: [true, true, true],
    mom: false, live: false, taken: -1,
    since: (key: string): number => since[key] ?? LONG,
    flipperAngle: (): number => FLIP.rest
  } as unknown as Machine
  const strobe = m.strobe
  const paying = m.reels > 0
  const level = [m.lamps.corporate, m.lamps.office, m.lamps.street].map((v) => (paying ? 0.35 + 0.65 * strobe : v))
  const lit = table.inserts.map((i) => level[i.tier]! > 0.5)
  const website = DUSK + (1 - DUSK) * 0.5 * ((level[0]! + level[1]! + level[2]!) / 3)
  return [...fixedShapes(), ...movingShapes(still, lit, true, level, 0, n < f(EV.doorsIn), website)]
}

// The glass ball on the ball's place. The take's z is the ball's middle.
export const ballShape = (b: BallAt): Shape => ({ id: 'ball.clear', part: 'clear-ball', kind: 'ball', x: px(b.x - 0.5), y: px(b.y - 0.5), w: BALL, h: BALL, z0: px(b.z - 0.5), z1: px(b.z + 0.5), tone: 'glass', v: [1, LONG, 0, 0, 0, LONG] })

const world = (p: P3): [number, number, number] => toWorld(px(p[0]), px(p[1]), px(p[2]))
const mix = (a: P3, b: P3, u: number): P3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]
const pose = (eye: P3, target: P3, fov: number): CameraPose => ({ eye: world(eye), target: world(target), up: [0, 0, 1], fov })

// STAND-IN views (the lens is the lens builder's file, s05/lens.ts): one view a shot, so the span can be looked at before his are there. In balls.
// V: named numbers of these stand-ins. `rail`: behind and over him on the wire. `flight`: one view, one move, on the left of his path (rulings 2, T22 b):
// it opens wide and closes on him as he falls on the door. `low`: at the carpet's foot. `wide`: the whole table from over its foot. `ride`: behind him in the tube.
export const V = {
  rail: { back: 5, up: 2, ahead: 4, fov: 50 },
  flight: { left: 6, back: 9, up: 6, close: 0.5, ahead: 0.35, fov: 46 },
  low: { eye: [0.9, 10.4, 0.7] as P3, at: [0, 5.2, 1.1] as P3, fov: 38 },
  wide: { eye: [-3, TH * 3 + 12, 17] as P3, at: [0, TH * 1.1, 0] as P3, fov: 42 },
  ride: { back: 2.2, up: 0.5, ahead: 2.5, fov: 60 }
}
const Y0 = TIER_Y[0]!
export function standInLens(n: number, take: Take): CameraPose {
  const f = (name: string): number => take.frameOf(name)
  const b = take.ballAt(n)
  const at: P3 = [b.x, b.y, b.z]
  const s = Math.hypot(b.vx, b.vy, b.vz) || 1
  const h: P3 = [b.vx / s, b.vy / s, b.vz / s]
  const behind = (v: { back: number; up: number; ahead: number; fov: number }): CameraPose =>
    pose([at[0] - h[0] * v.back, at[1] - h[1] * v.back, at[2] - h[2] * v.back + v.up], [at[0] + h[0] * v.ahead, at[1] + h[1] * v.ahead, at[2] + h[2] * v.ahead], v.fov)
  if (n < f(EV.cutSide)) return behind(V.rail)
  if (n < f(EV.cutLow)) {
    const u = smooth(clamp01((n - f(EV.cutSide)) / (f(EV.cutLow) - f(EV.cutSide))))
    const k = 1 - V.flight.close * u
    const eye: P3 = [at[0] - V.flight.left * k, at[1] + V.flight.back * k, Math.max(at[2], floorZ(0)) + V.flight.up * k]
    return pose(eye, mix(at, DOOR, V.flight.ahead), V.flight.fov)
  }
  if (n < f(EV.cutWide)) return pose([MID + V.low.eye[0], Y0 + V.low.eye[1], floorZ(0) + V.low.eye[2]], [MID + V.low.at[0], Y0 + V.low.at[1], floorZ(0) + V.low.at[2]], V.low.fov)
  if (n < f(EV.cutRide)) return pose([MID + V.wide.eye[0], Y0 + V.wide.eye[1], V.wide.eye[2]], [MID + V.wide.at[0], Y0 + V.wide.at[1], V.wide.at[2]], V.wide.fov)
  return behind(V.ride)
}

// STAND-IN pose (the acts are the pose builders'): the plain arrow sealed in the ball, his tip along his heading or held on the door, his face to the lens.
// It sets no size: the approved look is not stretched, squashed or scaled.
export function standInPose(n: number, take: Take, h: HeroAt, view: CameraPose): CursorPose | null {
  if (!h.seen || h.today) return null
  const b = take.ballAt(n)
  const aim: P3 = [h.aim[0] - b.x, h.aim[1] - b.y, h.aim[2] - b.z]
  const d = Math.hypot(aim[0], aim[1], aim[2]) || 1
  const tip: P3 = [h.heading[0] * (1 - h.want) + (aim[0] / d) * h.want, h.heading[1] * (1 - h.want) + (aim[1] / d) * h.want, h.heading[2] * (1 - h.want) + (aim[2] / d) * h.want]
  const c = toWorld(px(b.x), px(b.y), px(b.z))
  const e = [view.eye[0] - c[0], view.eye[1] - c[1], view.eye[2] - c[2]]
  const l = Math.hypot(e[0]!, e[1]!, e[2]!) || 1
  return restPose(px(b.x), px(b.y), { z: px(b.z - 0.5), inBall: true, taken: true, centred: true, lean: Math.atan2(tip[0], -tip[1]), face: { x: e[0]! / l, y: e[1]! / l, z: Math.max(0.2, e[2]! / l), back: 0 } })
}
