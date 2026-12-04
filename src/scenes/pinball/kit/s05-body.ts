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
  const paying = m.paying
  const level = [m.lamps.corporate, m.lamps.office, m.lamps.street].map((v) => (paying ? 0.35 + 0.65 * strobe : v))
  const lit = table.inserts.map((i) => level[i.tier]! > 0.5)
  const website = DUSK + (1 - DUSK) * 0.5 * ((level[0]! + level[1]! + level[2]!) / 3)
  return [...fixedShapes(), ...movingShapes(still, lit, true, level, 0, n < f(EV.doorsIn), website)]
}

// The glass ball on the ball's place. The take's z is the ball's middle.
export const ballShape = (b: BallAt): Shape => ({ id: 'ball.clear', part: 'clear-ball', kind: 'ball', x: px(b.x - 0.5), y: px(b.y - 0.5), w: BALL, h: BALL, z0: px(b.z - 0.5), z1: px(b.z + 0.5), tone: 'glass', v: [1, LONG, 0, 0, 0, LONG] })

const world = (p: P3): [number, number, number] => toWorld(px(p[0]), px(p[1]), px(p[2]))
const mix = (a: P3, b: P3, u: number): P3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]
const plus = (a: P3, b: P3): P3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
type W3 = [number, number, number]
const unit = (a: W3): W3 => {
  const l = Math.hypot(a[0], a[1], a[2]) || 1
  return [a[0] / l, a[1] / l, a[2] / l]
}
const cross = (a: W3, b: W3): W3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const ASPECT = 16 / 9
const UP: W3 = [0, 0, 1]
// A lens at `eye` (balls) that sees the place `p` (balls) at the share `sx` across and `sy` down the frame.
function seeing(eye: P3, p: P3, sx: number, sy: number, fov: number): CameraPose {
  const e = world(eye)
  const q = world(p)
  const to = unit([q[0] - e[0], q[1] - e[1], q[2] - e[2]])
  const right = unit(cross(to, UP))
  const up = cross(right, to)
  const tan = Math.tan((fov * Math.PI) / 360)
  const a = (sx - 0.5) * 2 * tan * ASPECT
  const b = (0.5 - sy) * 2 * tan
  const look = unit([to[0] - a * right[0] - b * up[0], to[1] - a * right[1] - b * up[1], to[2] - a * right[2] - b * up[2]])
  return { eye: e, target: [e[0] + look[0] * BALL, e[1] + look[1] * BALL, e[2] + look[2] * BALL], up: UP, fov }
}

// STAND-IN views (the lens is the lens builders' file, s05/lens.ts): one view a shot, so the span can be looked at before theirs are there. In balls and shares of the frame.
// V: named numbers of these stand-ins.
// `rail` (5.1): behind and over him on the wire, so the wire's posts pass him.
// `flight` (5.2, one view, one move, on the left of his path; rulings T22 b, T28, T29 point 3): the lens flies with him, behind and to the left, and closes on him;
//   he crosses the frame from `from` to `to` and is never under an eighth of its height, and the boards pass under him.
// `dive` (5.4, until the one door view of shot 1.3 is called here; ruling T29 points 1 and 2): a still lens on his own line, `lead` frames behind him at the cut and
//   lifted over it, so he is in the first frame and goes up the screen to the door, his fire streaming back at the lens. The door stands at `door` of the frame.
// `hq` (5.5; rulings 3, point 16 d): HQ's front fills more than a third of the frame's height; the lens presses in the whole time.
export const V = {
  rail: { back: 5, up: 2, ahead: 4, fov: 50 },
  flight: { left: 4, back: 6.5, up: 3.6, close: 0.4, from: [0.84, 0.7] as [number, number], to: [0.36, 0.56] as [number, number], fov: 46 },
  dive: { lead: 12, left: 0.4, up: 1.4, door: [0.5, 0.36] as [number, number], fov: 46 },
  hq: { eye: [2.4, 13, 3.4] as P3, at: [0, 3.4, 3.2] as P3, press: 0.2, fov: 40 }
}
const Y0 = TIER_Y[0]!
export function standInLens(n: number, take: Take): CameraPose {
  const f = (name: string): number => take.frameOf(name)
  const b = take.ballAt(n)
  const at: P3 = [b.x, b.y, b.z]
  const s = Math.hypot(b.vx, b.vy, b.vz) || 1
  const h: P3 = [b.vx / s, b.vy / s, b.vz / s]
  const pose = (eye: P3, target: P3, fov: number): CameraPose => ({ eye: world(eye), target: world(target), up: UP, fov })
  if (n < f(EV.cutSide)) return pose([at[0] - h[0] * V.rail.back, at[1] - h[1] * V.rail.back, at[2] - h[2] * V.rail.back + V.rail.up], [at[0] + h[0] * V.rail.ahead, at[1] + h[1] * V.rail.ahead, at[2] + h[2] * V.rail.ahead], V.rail.fov)
  if (n < f(EV.cutLow)) {
    const u = smooth(clamp01((n - f(EV.cutSide)) / (f(EV.cutLow) - f(EV.cutSide))))
    const k = 1 - V.flight.close * u
    return seeing(plus(at, [-V.flight.left * k, V.flight.back * k, V.flight.up * k]), at, V.flight.from[0] + (V.flight.to[0] - V.flight.from[0]) * u, V.flight.from[1] + (V.flight.to[1] - V.flight.from[1]) * u, V.flight.fov)
  }
  if (n < f(EV.cutWide)) {
    const was = take.ballAt(f(EV.cutLow) - V.dive.lead)
    return seeing([was.x - V.dive.left, was.y, was.z + V.dive.up], DOOR, V.dive.door[0], V.dive.door[1], V.dive.fov)
  }
  const k = 1 - V.hq.press * clamp01((n - f(EV.cutWide)) / (f(EV.cutRide) - f(EV.cutWide)))
  const to: P3 = [MID + V.hq.at[0], Y0 + V.hq.at[1], floorZ(0) + V.hq.at[2]]
  return pose(mix(to, [MID + V.hq.eye[0], Y0 + V.hq.eye[1], floorZ(0) + V.hq.eye[2]], k), to, V.hq.fov)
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
