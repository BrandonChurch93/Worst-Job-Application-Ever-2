// SCRATCH, UNREAD (pin_s02). Would replace no file: there is no src/scenes/pinball/s02-f0480-0749/hero.ts at wip/pin_s02-2 3d98bde5. My first rough stand-in of sequence 2 on the old clock (n 480 to 749), drawn in a side worktree on the scene base 8fdcbd99 before the take and the kits existed; dead.
// Sequence 2 of the pinball scene, THE GRIND (pin_s02): the hero. Which pose at which frame. The ball's place is the take's; I never move it.
// STAND-IN POSES until the poses kit of pin_pose_1 and pin_pose_2 is here: the names of the acts below are the choreography's; what they draw is a placeholder.
import { restPose, type CursorPose } from '../../../cursor/body'
import { berth } from '../../../pages/step3/director-arrow'
import { toWorld } from '../../../stage/camera'
import { BALL } from '../../../table/layout'
import type { Cursor, Draw, Where } from '../contract'
import { ballAt, timeAt } from '../take'
import { lens } from './lens'
import { chance, since } from './machine'

const px = (v: number): number => v * BALL
// How he sits in the glass: how far the face turns to the lens, how far back he lies, how hard a throw presses him to the wall.
const SEAT = { turn: 0.9, back: 5, press: 20, wall: 0.6, lens: 0.8 }
// The acts of this span (choreography's numbers): 5 thrown flat, 6 pinned to the glass, 4 the held point, 8 spent and smoking.
type Act = 'thrown' | 'pinned' | 'point' | 'spent'
export const actAt = (n: number): Act => (since('edge', n) >= 0 ? 'spent' : since('tripleKick', n) >= 0 && since('flipperPass', n) < 0 ? 'point' : since('stormStart', n) >= 0 ? 'pinned' : 'thrown')

export const spot: Where = ({ n }) => {
  const b = ballAt(n)
  return { x: px(b.x), y: px(b.y), z: px(b.z) + BALL / 2 }
}

export const draw: Draw = ({ n }, out) => {
  const b = ballAt(n)
  // The glass: v = [whole, the seconds since a blow (9: none), ...] as the old sheet of the clear ball gives it.
  out.push({ id: 'ball.clear', part: 'clear-ball', kind: 'ball', x: px(b.x - 0.5), y: px(b.y - 0.5), w: BALL, h: BALL, z0: px(b.z), z1: px(b.z) + BALL, tone: 'glass', v: [1, 9, 0, 0, 0, 9] })
}

export const cursor: Cursor = (at) => {
  const { n } = at
  const b = ballAt(n), act = actAt(n), view = lens(at)
  const speed = Math.hypot(b.vx, b.vy) || 1
  // The wall he is thrown against: opposite to the way he flies.
  const wall = act === 'thrown' || act === 'pinned' ? [-b.vx / speed, b.vy / speed] : null
  const tumble = act === 'thrown' ? timeAt(n) * 9 + chance(Math.floor(n / 6), 3) : act === 'pinned' ? 0.5 * Math.sin(timeAt(n) * 40) : act === 'point' ? Math.atan2(b.vx, -b.vy) * 0 : 0.9
  const pose: Partial<CursorPose> = act === 'spent' ? { acting: 'scared', lean: tumble } : act === 'point' ? { acting: 'nervous', lean: 0 } : { acting: 'scared', reaction: 'recoil', reactionAt: 0.5, lean: tumble }
  const c = restPose(px(b.x), px(b.y), { z: px(b.z), inBall: true, taken: true, ...pose })
  const w = toWorld(px(b.x), px(b.y), px(b.z) + BALL / 2)
  const eye = view?.eye ?? [w[0], w[1], w[2] + 1000]
  const d = Math.hypot(eye[0] - w[0], eye[1] - w[1], eye[2] - w[2]) || 1
  const e = [(eye[0] - w[0]) / d, (eye[1] - w[1]) / d, (eye[2] - w[2]) / d]
  const f = wall ? [e[0]! * SEAT.lens - wall[0]! * SEAT.wall, e[1]! * SEAT.lens - wall[1]! * SEAT.wall, Math.max(0.2, e[2]!) * SEAT.lens] : [e[0]! * SEAT.turn, e[1]! * SEAT.turn, 1 - SEAT.turn + e[2]! * SEAT.turn]
  const len = Math.hypot(f[0]!, f[1]!, f[2]!) || 1
  for (let i = 0; i < 3; i++) f[i] = f[i]! / len
  c.squash = Math.min(1, c.feel.stretch + (wall ? 0.1 : 0))
  c.lean = pose.lean ?? c.feel.lean
  const room = berth(c, c.lean, c.spin, c.squash, f, wall ? SEAT.press : SEAT.back, 0)
  return { ...c, x: c.x + room.x, y: c.y - room.y, z: c.z + room.z, face: { x: f[0]!, y: f[1]!, z: f[2]!, back: room.back } }
}
